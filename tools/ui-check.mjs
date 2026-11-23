// ui-check.mjs - pemeriksaan antarmuka otomatis di browser sungguhan (opsional).
//
// Berbeda dengan `npm test` (yang menguji API tanpa dependensi), skrip ini membuka aplikasi di
// Chrome lewat Playwright, mengklik halaman, mengisi form, dan mengambil screenshot ke folder screenshots/.
//
// Prasyarat: Playwright dan Google Chrome terpasang.   npm i -D playwright   (di luar proyek ini)
// Pakai:     node tools/ui-check.mjs
// Variabel:  CHROME_PATH (lokasi chrome.exe jika perlu), SHOT_DIR (folder screenshot)

import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { createApp } from '../server/index.js';
import { seedDemo } from '../server/seed.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOT_DIR = process.env.SHOT_DIR || path.join(root, 'screenshots');
fs.mkdirSync(SHOT_DIR, { recursive: true });

// Server uji memakai database sementara, bukan database Anda.
const dbDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lautflow-ui-'));
const { server, db } = createApp({ dbPath: path.join(dbDir, 'ui.db') });
seedDemo(db);
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok });
  console.log(`${ok ? 'LULUS ' : 'GAGAL '} ${name}${detail ? ' - ' + detail : ''}`);
};

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  channel: process.env.CHROME_PATH ? undefined : 'chrome',
  args: ['--no-sandbox'],
});
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, locale: 'id-ID' });
const page = await ctx.newPage();

// Hitung permintaan fetch yang masih berjalan, supaya uji menunggu layar selesai diperbarui.
await page.addInitScript(() => {
  window.__inflight = 0;
  const orig = window.fetch.bind(window);
  window.fetch = (...a) => {
    window.__inflight++;
    return orig(...a).finally(() => window.__inflight--);
  };
});
const settle = async () => {
  await page.waitForTimeout(60); // beri kesempatan refresh() memulai permintaan
  await page.waitForFunction(() => window.__inflight === 0, null, { timeout: 8000 });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); // tunggu render
};

const consoleErrors = [];
// Status 409 sengaja dipicu uji "kode kapal duplikat", jadi tidak dihitung sebagai galat.
page.on('console', (m) => m.type() === 'error' && !/status of 409/.test(m.text()) && consoleErrors.push(m.text()));
page.on('pageerror', (e) => consoleErrors.push('pageerror: ' + e.message));
page.on('requestfailed', (r) => consoleErrors.push('requestfailed: ' + r.url()));

const shot = (name, opts = {}) => page.screenshot({ path: path.join(SHOT_DIR, name), ...opts });
const go = async (hash, waitFor) => {
  await page.goto(`${BASE}/#${hash}`);
  await page.reload(); // pastikan render dari nol
  await page.waitForSelector(waitFor, { timeout: 8000 });
};
const toastText = async () => (await page.locator('.toast').last().textContent({ timeout: 4000 })) || '';
const noOverflow = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

try {
  // ---------- Dashboard ----------
  await go('/', '.ledger');
  await page.waitForSelector('.chart rect');
  check('Dashboard: grafik bulanan dan 4 baris armada tampil', (await page.locator('.fleet-row').count()) === 4 && (await page.locator('svg.chart').count()) === 1);
  const api = await (await fetch(`${BASE}/api/summary`)).json();
  const netText = await page.locator('.ledger-net .val').textContent();
  check('Dashboard: laba bersih di layar sama dengan hitungan API', netText.includes('517') && api.net === 517_000_000, `layar="${netText.trim()}"`);
  await page.waitForTimeout(900); // tunggu animasi grafik selesai
  await shot('01-dashboard.png', { fullPage: true });

  await page.selectOption('[data-filter="ship"]', { label: 'KM. Mina Jaya' });
  await page.waitForFunction(() => document.querySelector('.page-head .sub strong')?.textContent === 'KM. Mina Jaya');
  const filtered = await (await fetch(`${BASE}/api/summary?ship_id=4`)).json();
  const lossLabel = await page.locator('.ledger-net .lbl').textContent();
  check('Filter kapal: ringkasan berubah ke kapal terpilih', (await page.locator('.ledger-item .val').first().textContent()).trim() === '1');
  check('Filter kapal: kapal merugi ditampilkan sebagai rugi', filtered.net < 0 && /Rugi/.test(lossLabel), `net=${filtered.net}`);
  await page.waitForTimeout(900);
  await shot('02-dashboard-filter-kapal.png', { fullPage: true });

  // ---------- Daftar kapal + form ----------
  await go('/kapal', 'table.tbl');
  await shot('03-daftar-kapal.png', { fullPage: true });
  await page.click('.head-actions [data-act="add-ship"]');
  await page.waitForSelector('dialog.modal[open]');
  await page.click('dialog [type="submit"]'); // kirim kosong -> validasi klien
  const errs = await page.locator('dialog .field-msg:not(:empty)').count();
  check('Validasi klien: form kosong menampilkan pesan per kolom', errs >= 3, `${errs} pesan`);
  await shot('04-form-tambah-kapal-validasi.png');

  await page.fill('#f-name', 'KM. Samudra Baru');
  await page.fill('#f-code', 'sb-05');
  await page.fill('#f-capacity', '40');
  await page.fill('#f-year_built', '2021');
  await page.click('dialog [type="submit"]');
  await page.waitForSelector('dialog.modal', { state: 'detached' });
  await settle();
  // Daftar digambar ulang setelah dialog tertutup, jadi tunggu barisnya muncul (tanpa reload halaman).
  const shipAppeared = await page.locator('tbody tr', { hasText: 'KM. Samudra Baru' }).first().waitFor({ timeout: 4000 }).then(() => true, () => false);
  check('Tambah kapal: kapal muncul di daftar tanpa reload', shipAppeared && (await page.locator('tbody tr', { hasText: 'KM. Samudra Baru' }).count()) === 1 && (await page.locator('tbody tr', { hasText: 'SB-05' }).count()) === 1);
  check('Tambah kapal: toast konfirmasi tampil', /tersimpan/i.test(await toastText()));

  // Kode duplikat -> galat dari server tampil pada kolom kode
  await page.click('.head-actions [data-act="add-ship"]');
  await page.fill('#f-name', 'KM. Kembar');
  await page.fill('#f-code', 'DS-01');
  await page.fill('#f-capacity', '10');
  await page.click('dialog [type="submit"]');
  await page.waitForSelector('dialog [data-field="code"].invalid');
  check('Validasi server: kode kapal duplikat ditolak dengan pesan di kolom kode', /sudah dipakai/i.test(await page.locator('[data-field="code"] .field-msg').textContent()));
  await page.click('dialog [data-close] >> nth=1');
  await page.waitForSelector('dialog.modal', { state: 'detached' });
  await settle();

  // Ubah kapal
  const row = page.locator('tbody tr', { hasText: 'KM. Samudra Baru' });
  await row.locator('[data-act="edit-ship"]').click();
  await page.waitForSelector('dialog.modal[open]');
  await page.selectOption('#f-status', 'Perawatan');
  await page.fill('#f-name', 'KM. Samudra Utama');
  await page.click('dialog [type="submit"]');
  await page.waitForSelector('dialog.modal', { state: 'detached' });
  await settle();
  const edited = page.locator('tbody tr', { hasText: 'KM. Samudra Utama' });
  check('Ubah kapal: nama dan status berubah di daftar', (await edited.count()) === 1 && /Perawatan/.test(await edited.textContent()));

  // Hapus kapal (dengan konfirmasi)
  await edited.locator('[data-act="del-ship"]').click();
  await page.waitForSelector('dialog.modal-sm[open]');
  await shot('05-konfirmasi-hapus-kapal.png');
  await page.click('dialog [data-v="1"]');
  await page.waitForSelector('dialog.modal-sm', { state: 'detached' });
  await settle();
  check('Hapus kapal: kapal hilang dari daftar setelah konfirmasi', (await page.locator('tbody tr', { hasText: 'Samudra Utama' }).count()) === 0 && (await page.locator('tbody tr').count()) === 4);

  // ---------- Detail kapal ----------
  await go('/kapal/1', '.ledger');
  const detail = await (await fetch(`${BASE}/api/ships/1`)).json();
  check('Detail kapal: judul dan jumlah perjalanan sesuai data kapal itu', (await page.locator('h1').textContent()) === 'KM. Dewi Samudra' && (await page.locator('#h-trips ~ *, section[aria-labelledby="h-trips"] tbody tr').count()) >= detail.trips.length);
  check('Detail kapal: semua baris transaksi milik kapal ini (tanpa kolom kapal lain)', (await page.locator('section[aria-labelledby="h-tx"] tbody tr').count()) === detail.transactions.length);
  await shot('06-detail-kapal.png', { fullPage: true });

  // Tambah transaksi dari detail kapal: ringkasan harus ikut berubah
  const beforeIncome = (await (await fetch(`${BASE}/api/ships/1`)).json()).income;
  await page.click('[data-act="add-tx"]');
  await page.waitForSelector('dialog.modal[open]');
  await page.selectOption('#f-type', 'Pemasukan');
  const cats = await page.locator('#f-category option').allTextContents();
  check('Form transaksi: kategori menyesuaikan jenis (pemasukan)', cats.includes('Hasil penjualan ikan') && !cats.includes('BBM'));
  await page.selectOption('#f-category', 'Pemasukan lain');
  await page.fill('#f-amount', '2500000');
  const hint = await page.locator('#f-amount-hint').textContent();
  check('Form transaksi: nominal diformat rupiah saat diketik', /Rp 2\.500\.000/.test(hint), hint);
  await page.fill('#f-description', 'Uji UI');
  await shot('07-form-tambah-transaksi.png');
  await page.click('dialog [type="submit"]');
  await page.waitForSelector('dialog.modal', { state: 'detached' });
  await settle();
  const afterIncome = (await (await fetch(`${BASE}/api/ships/1`)).json()).income;
  check('Tambah transaksi: pemasukan kapal bertambah tepat 2.500.000', afterIncome - beforeIncome === 2_500_000);
  const txRow = page.locator('section[aria-labelledby="h-tx"] tbody tr', { hasText: 'Uji UI' });
  await txRow.first().waitFor({ timeout: 4000 }).catch(() => {});
  check('Tambah transaksi: baris baru tampil di riwayat', (await txRow.count()) === 1);

  // Tambah perjalanan dari detail kapal
  await page.click('[data-act="add-trip"]');
  await page.waitForSelector('dialog.modal[open]');
  await page.fill('#f-destination', 'Perairan Uji');
  await page.fill('#f-departure_date', '2026-12-10');
  await page.fill('#f-return_date', '2026-12-01'); // sebelum tanggal berangkat -> harus ditolak klien
  await page.click('dialog [type="submit"]');
  check('Validasi klien: tanggal kembali sebelum berangkat ditolak', /tidak boleh sebelum/i.test(await page.locator('[data-field="return_date"] .field-msg').textContent()));
  await shot('08-form-perjalanan-validasi.png');
  await page.fill('#f-return_date', '2026-12-18');
  await page.click('dialog [type="submit"]');
  await page.waitForSelector('dialog.modal', { state: 'detached' });
  await settle();
  const tripRow = page.locator('section[aria-labelledby="h-trips"] tbody tr', { hasText: 'Perairan Uji' });
  await tripRow.first().waitFor({ timeout: 4000 }).catch(() => {});
  check('Tambah perjalanan: tampil di riwayat perjalanan kapal', (await tripRow.count()) === 1);

  // ---------- Perjalanan & Transaksi ----------
  await go('/perjalanan', 'table.tbl');
  await shot('09-perjalanan.png', { fullPage: true });
  await page.selectOption('[data-filter="status"]', 'Berlangsung');
  await page.waitForFunction(() => [...document.querySelectorAll('tbody tr')].every((r) => /Berlangsung/.test(r.textContent)));
  check('Perjalanan: filter status hanya menampilkan perjalanan "Berlangsung"', (await page.locator('tbody tr').count()) >= 1);

  await go('/transaksi', 'table.tbl');
  await page.selectOption('[data-filter="ship"]', { label: 'KM. Bintang Laut' });
  await page.selectOption('[data-filter="type"]', 'Pengeluaran');
  await page.waitForFunction(() => document.querySelectorAll('tbody tr').length > 0 && [...document.querySelectorAll('tbody tr')].every((r) => /Bintang Laut/.test(r.textContent)));
  const filt = await (await fetch(`${BASE}/api/transactions?ship_id=3&type=Pengeluaran`)).json();
  const expShown = await page.locator('.ledger.compact .ledger-item.out .val').textContent();
  const nf = new Intl.NumberFormat('id-ID').format(filt.totals.expense);
  check('Transaksi: ringkasan pengeluaran sama dengan total baris yang difilter', expShown.includes(nf) && filt.totals.income === 0, `layar="${expShown.trim()}"`);
  await shot('10-transaksi-filter.png', { fullPage: true });

  // Hapus transaksi
  await page.locator('tbody tr').first().locator('[data-act="del-tx"]').click();
  await page.waitForSelector('dialog.modal-sm[open]');
  await page.click('dialog [data-v="1"]');
  await page.waitForSelector('dialog.modal-sm', { state: 'detached' });
  await settle();
  const afterDel = await (await fetch(`${BASE}/api/transactions?ship_id=3&type=Pengeluaran`)).json();
  check('Hapus transaksi: total pengeluaran filter berkurang', afterDel.totals.expense < filt.totals.expense && afterDel.items.length === filt.items.length - 1);

  // ---------- Responsif ----------
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [name, hash, sel] of [['dashboard', '/', '.ledger'], ['kapal', '/kapal', 'table.tbl'], ['detail', '/kapal/2', '.ledger'], ['perjalanan', '/perjalanan', 'table.tbl'], ['transaksi', '/transaksi', 'table.tbl']]) {
    await go(hash, sel);
    await page.waitForTimeout(800);
    check(`Responsif 390px: halaman ${name} tanpa scroll horizontal`, await noOverflow());
    if (['dashboard', 'kapal', 'transaksi'].includes(name)) await shot(`11-mobile-${name}.png`, { fullPage: true });
  }
  await page.setViewportSize({ width: 768, height: 1024 });
  await go('/', '.ledger');
  await page.waitForTimeout(800);
  check('Responsif 768px: dashboard tanpa scroll horizontal', await noOverflow());
  await shot('12-tablet-dashboard.png', { fullPage: true });

  check('Tidak ada galat konsol / permintaan gagal selama pengujian', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));
} catch (err) {
  check('Skrip pengujian berjalan sampai akhir', false, err.message.split('\n')[0]);
  await shot('error-state.png', { fullPage: true }).catch(() => {});
} finally {
  await browser.close();
  server.closeAllConnections?.();
  await new Promise((r) => server.close(r));
  db.close();
  fs.rmSync(dbDir, { recursive: true, force: true });
}

const failed = results.filter((r) => !r.ok).length;
console.log(`\nRingkasan: ${results.length - failed} lulus, ${failed} gagal dari ${results.length} pemeriksaan.`);
process.exit(failed ? 1 : 0);
