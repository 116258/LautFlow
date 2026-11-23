// api.test.js - pengujian otomatis REST API LautFlow memakai test runner bawaan Node.js.
// Jalankan: npm test
// Nomor UTS-xx sama dengan ID pada docs/testing.md.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from './index.js';
import { seedDemo } from './seed.js';

// Menyalakan server pada port acak dan menyiapkan fungsi pemanggil API.
async function startApp({ dbPath = ':memory:', seed = false } = {}) {
  const { server, db } = createApp({ dbPath });
  if (seed) seedDemo(db);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, url, body) => {
    const res = await fetch(base + url, {
      method,
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: res.status, data: await res.json().catch(() => null) };
  };
  let stopped = false; // aman dipanggil lebih dari sekali
  const stop = () =>
    new Promise((r) => {
      if (stopped) return r();
      stopped = true;
      server.closeAllConnections?.();
      server.close(() => {
        db.close();
        r();
      });
    });
  return { call, stop, base };
}

const validShip = (over = {}) => ({
  name: 'KM. Uji Coba', code: 'UJ-99', type: 'Kapal Ikan', capacity: 25, status: 'Aktif', year_built: 2020, notes: '', ...over,
});

test('UTS-01 Dashboard menampilkan ringkasan yang cocok dengan data transaksi', async () => {
  const app = await startApp({ seed: true });
  try {
    const { status, data } = await app.call('GET', '/api/summary');
    assert.equal(status, 200);
    assert.equal(data.ship_count, 4);
    assert.equal(data.trip_count, 16);
    // Hitung ulang secara independen dari daftar transaksi mentah.
    const tx = (await app.call('GET', '/api/transactions')).data.items;
    const inc = tx.filter((t) => t.type === 'Pemasukan').reduce((s, t) => s + t.amount, 0);
    const exp = tx.filter((t) => t.type === 'Pengeluaran').reduce((s, t) => s + t.amount, 0);
    assert.equal(data.income, inc);
    assert.equal(data.expense, exp);
    assert.equal(data.net, inc - exp);
    // Jumlah per kapal harus sama dengan total armada.
    assert.equal(data.by_ship.reduce((s, x) => s + x.income, 0), data.income);
    assert.equal(data.by_ship.reduce((s, x) => s + x.expense, 0), data.expense);
    assert.ok(data.recent_trips.length > 0 && data.recent_transactions.length > 0);
  } finally {
    await app.stop();
  }
});

test('UTS-02..04 Tambah, edit, dan hapus kapal (hapus tidak mengganggu kapal lain)', async () => {
  const app = await startApp({ seed: true });
  try {
    // UTS-02 tambah
    const created = await app.call('POST', '/api/ships', validShip());
    assert.equal(created.status, 201);
    assert.equal(created.data.code, 'UJ-99');
    const id = created.data.id;
    const list = (await app.call('GET', '/api/ships')).data;
    assert.equal(list.length, 5);
    assert.ok(list.some((s) => s.id === id));

    // UTS-03 edit
    const edited = await app.call('PUT', `/api/ships/${id}`, validShip({ name: 'KM. Uji Baru', status: 'Perawatan', capacity: 30 }));
    assert.equal(edited.status, 200);
    assert.equal(edited.data.name, 'KM. Uji Baru');
    assert.equal(edited.data.status, 'Perawatan');
    assert.equal(edited.data.capacity, 30);
    assert.equal((await app.call('GET', `/api/ships/${id}`)).data.name, 'KM. Uji Baru');

    // UTS-04 hapus: tambahkan data ke kapal ini, lalu pastikan ikut terhapus tanpa menyentuh kapal lain.
    await app.call('POST', '/api/trips', { ship_id: id, destination: 'Uji', departure_date: '2026-11-01', return_date: null, status: 'Direncanakan' });
    await app.call('POST', '/api/transactions', { ship_id: id, type: 'Pengeluaran', category: 'BBM', amount: 1000, date: '2026-11-01' });
    const before = (await app.call('GET', '/api/summary')).data;
    const del = await app.call('DELETE', `/api/ships/${id}`);
    assert.equal(del.status, 200);
    assert.equal((await app.call('GET', `/api/ships/${id}`)).status, 404);
    const after = (await app.call('GET', '/api/summary')).data;
    assert.equal(after.ship_count, 4);
    assert.equal(after.trip_count, before.trip_count - 1);
    assert.equal(after.expense, before.expense - 1000);
    assert.equal(after.income, before.income);
  } finally {
    await app.stop();
  }
});

test('UTS-05 Detail kapal hanya berisi perjalanan dan transaksi kapal itu sendiri', async () => {
  const app = await startApp({ seed: true });
  try {
    const { status, data } = await app.call('GET', '/api/ships/1');
    assert.equal(status, 200);
    assert.equal(data.name, 'KM. Dewi Samudra');
    assert.equal(data.trips.length, 5);
    assert.equal(data.trip_count, 5);
    assert.ok(data.trips.every((t) => t.ship_id === 1));
    assert.ok(data.transactions.every((t) => t.ship_id === 1));
    const inc = data.transactions.filter((t) => t.type === 'Pemasukan').reduce((s, t) => s + t.amount, 0);
    const exp = data.transactions.filter((t) => t.type === 'Pengeluaran').reduce((s, t) => s + t.amount, 0);
    assert.equal(data.income, inc);
    assert.equal(data.expense, exp);
    assert.equal(data.net, inc - exp);
  } finally {
    await app.stop();
  }
});

test('UTS-06..08 Tambah, edit, dan hapus perjalanan', async () => {
  const app = await startApp({ seed: true });
  try {
    const trip = { ship_id: 2, destination: 'Laut Sulawesi', departure_date: '2026-12-05', return_date: '2026-12-14', status: 'Direncanakan', notes: 'uji' };
    const created = await app.call('POST', '/api/trips', trip);
    assert.equal(created.status, 201);
    assert.equal(created.data.ship_id, 2);
    assert.equal(created.data.ship_name, 'KM. ATM Bersama');
    const id = created.data.id;

    const shipTrips = (await app.call('GET', '/api/trips?ship_id=2')).data;
    assert.ok(shipTrips.some((t) => t.id === id));
    assert.ok(shipTrips.every((t) => t.ship_id === 2));

    const edited = await app.call('PUT', `/api/trips/${id}`, { ...trip, destination: 'Laut Maluku', status: 'Berlangsung' });
    assert.equal(edited.status, 200);
    assert.equal(edited.data.destination, 'Laut Maluku');
    assert.equal(edited.data.status, 'Berlangsung');

    // Memindahkan perjalanan ke kapal lain ditolak (menjaga konsistensi data).
    const moved = await app.call('PUT', `/api/trips/${id}`, { ...trip, ship_id: 3 });
    assert.equal(moved.status, 400);
    assert.ok(moved.data.details.ship_id);

    const del = await app.call('DELETE', `/api/trips/${id}`);
    assert.equal(del.status, 200);
    assert.equal((await app.call('GET', `/api/trips/${id}`)).status, 404);
  } finally {
    await app.stop();
  }
});

test('UTS-09..12 Tambah pemasukan, pengeluaran, edit, dan hapus transaksi', async () => {
  const app = await startApp({ seed: true });
  try {
    const incomeBody = { ship_id: 1, type: 'Pemasukan', category: 'Hasil penjualan ikan', amount: 5_000_000, date: '2026-11-20', description: 'Penjualan tambahan' };
    const inc = await app.call('POST', '/api/transactions', incomeBody);
    assert.equal(inc.status, 201);
    assert.equal(inc.data.type, 'Pemasukan');
    assert.equal(inc.data.amount, 5_000_000);

    const expBody = { ship_id: 1, type: 'Pengeluaran', category: 'BBM', amount: 2_000_000, date: '2026-11-20', description: 'Solar' };
    const exp = await app.call('POST', '/api/transactions', expBody);
    assert.equal(exp.status, 201);
    assert.equal(exp.data.type, 'Pengeluaran');

    // UTS-11 edit: nominal berubah dan ringkasan ikut berubah.
    const before = (await app.call('GET', '/api/summary?ship_id=1')).data;
    const edited = await app.call('PUT', `/api/transactions/${exp.data.id}`, { ...expBody, amount: 3_000_000 });
    assert.equal(edited.status, 200);
    assert.equal(edited.data.amount, 3_000_000);
    const afterEdit = (await app.call('GET', '/api/summary?ship_id=1')).data;
    assert.equal(afterEdit.expense, before.expense + 1_000_000);

    // UTS-12 hapus
    const del = await app.call('DELETE', `/api/transactions/${exp.data.id}`);
    assert.equal(del.status, 200);
    assert.equal((await app.call('GET', `/api/transactions/${exp.data.id}`)).status, 404);
    const afterDel = (await app.call('GET', '/api/summary?ship_id=1')).data;
    assert.equal(afterDel.expense, before.expense - 2_000_000);
  } finally {
    await app.stop();
  }
});

test('UTS-13 Filter kapal pada ringkasan dan daftar transaksi', async () => {
  const app = await startApp({ seed: true });
  try {
    const all = (await app.call('GET', '/api/summary')).data;
    const s3 = (await app.call('GET', '/api/summary?ship_id=3')).data;
    assert.equal(s3.ship_count, 1);
    assert.equal(s3.trip_count, 5);
    const fromFleet = all.by_ship.find((s) => s.id === 3);
    assert.equal(s3.income, fromFleet.income);
    assert.equal(s3.expense, fromFleet.expense);
    assert.ok(s3.recent_trips.every((t) => t.ship_id === 3));
    assert.ok(s3.recent_transactions.every((t) => t.ship_id === 3));

    const tx = (await app.call('GET', '/api/transactions?ship_id=3')).data;
    assert.ok(tx.items.length > 0 && tx.items.every((t) => t.ship_id === 3));
    assert.equal(tx.totals.income, s3.income);

    const onlyIncome = (await app.call('GET', '/api/transactions?ship_id=3&type=Pemasukan')).data;
    assert.ok(onlyIncome.items.every((t) => t.type === 'Pemasukan'));
    assert.equal(onlyIncome.totals.expense, 0);

    const ranged = (await app.call('GET', '/api/transactions?from=2026-09-01&to=2026-09-30')).data;
    assert.ok(ranged.items.length > 0 && ranged.items.every((t) => t.date >= '2026-09-01' && t.date <= '2026-09-30'));

    assert.equal((await app.call('GET', '/api/summary?ship_id=999')).status, 404);
  } finally {
    await app.stop();
  }
});

test('UTS-14..16 Total pemasukan, pengeluaran, dan saldo sesuai hitungan manual', async () => {
  const app = await startApp(); // database kosong: angka mudah dihitung tangan
  try {
    const a = (await app.call('POST', '/api/ships', validShip({ code: 'A-1', name: 'Kapal A' }))).data;
    const b = (await app.call('POST', '/api/ships', validShip({ code: 'B-1', name: 'Kapal B' }))).data;
    const tx = (ship_id, type, category, amount) => ({ ship_id, type, category, amount, date: '2026-11-10', description: '' });
    // Kapal A: masuk 1.000.000 + 500.000; keluar 250.000 + 150.000
    await app.call('POST', '/api/transactions', tx(a.id, 'Pemasukan', 'Hasil penjualan ikan', 1_000_000));
    await app.call('POST', '/api/transactions', tx(a.id, 'Pemasukan', 'Pemasukan lain', 500_000));
    await app.call('POST', '/api/transactions', tx(a.id, 'Pengeluaran', 'BBM', 250_000));
    await app.call('POST', '/api/transactions', tx(a.id, 'Pengeluaran', 'Es', 150_000));
    // Kapal B: keluar 700.000 saja (rugi)
    await app.call('POST', '/api/transactions', tx(b.id, 'Pengeluaran', 'Perawatan', 700_000));

    const sa = (await app.call('GET', `/api/summary?ship_id=${a.id}`)).data;
    assert.equal(sa.income, 1_500_000);   // UTS-14
    assert.equal(sa.expense, 400_000);    // UTS-15
    assert.equal(sa.net, 1_100_000);      // UTS-16
    const sb = (await app.call('GET', `/api/summary?ship_id=${b.id}`)).data;
    assert.equal(sb.income, 0);
    assert.equal(sb.expense, 700_000);
    assert.equal(sb.net, -700_000);       // rugi tampil negatif
    const fleet = (await app.call('GET', '/api/summary')).data;
    assert.equal(fleet.income, 1_500_000);
    assert.equal(fleet.expense, 1_100_000);
    assert.equal(fleet.net, 400_000);
  } finally {
    await app.stop();
  }
});

test('UTS-17 Validasi sisi server menolak data yang salah', async () => {
  const app = await startApp({ seed: true });
  try {
    // Kapal
    let r = await app.call('POST', '/api/ships', validShip({ name: '' }));
    assert.equal(r.status, 400); assert.ok(r.data.details.name);
    r = await app.call('POST', '/api/ships', validShip({ code: 'x y!' }));
    assert.equal(r.status, 400); assert.ok(r.data.details.code);
    r = await app.call('POST', '/api/ships', validShip({ capacity: -5 }));
    assert.equal(r.status, 400); assert.ok(r.data.details.capacity);
    r = await app.call('POST', '/api/ships', validShip({ capacity: 'abc' }));
    assert.equal(r.status, 400); assert.ok(r.data.details.capacity);
    r = await app.call('POST', '/api/ships', validShip({ type: 'Pesawat' }));
    assert.equal(r.status, 400); assert.ok(r.data.details.type);
    r = await app.call('POST', '/api/ships', validShip({ year_built: 1800 }));
    assert.equal(r.status, 400); assert.ok(r.data.details.year_built);
    // Kode kapal harus unik (tidak peka huruf besar/kecil karena dinormalkan jadi huruf besar)
    r = await app.call('POST', '/api/ships', validShip({ code: 'ds-01' }));
    assert.equal(r.status, 409); assert.ok(r.data.details.code);

    // Perjalanan
    const trip = { ship_id: 1, destination: 'X', departure_date: '2026-11-10', return_date: null, status: 'Direncanakan' };
    r = await app.call('POST', '/api/trips', { ...trip, destination: '' });
    assert.equal(r.status, 400); assert.ok(r.data.details.destination);
    r = await app.call('POST', '/api/trips', { ...trip, departure_date: '2026-13-40' });
    assert.equal(r.status, 400); assert.ok(r.data.details.departure_date);
    r = await app.call('POST', '/api/trips', { ...trip, return_date: '2026-11-01' });
    assert.equal(r.status, 400); assert.ok(r.data.details.return_date);
    r = await app.call('POST', '/api/trips', { ...trip, status: 'Hilang' });
    assert.equal(r.status, 400); assert.ok(r.data.details.status);
    r = await app.call('POST', '/api/trips', { ...trip, ship_id: 999 });
    assert.equal(r.status, 400); assert.ok(r.data.details.ship_id);

    // Transaksi
    const tx = { ship_id: 1, type: 'Pengeluaran', category: 'BBM', amount: 1000, date: '2026-11-10' };
    r = await app.call('POST', '/api/transactions', { ...tx, amount: 0 });
    assert.equal(r.status, 400); assert.ok(r.data.details.amount);
    r = await app.call('POST', '/api/transactions', { ...tx, amount: 1500.5 });
    assert.equal(r.status, 400); assert.ok(r.data.details.amount);
    r = await app.call('POST', '/api/transactions', { ...tx, category: 'Hasil penjualan ikan' }); // kategori pemasukan pada pengeluaran
    assert.equal(r.status, 400); assert.ok(r.data.details.category);
    r = await app.call('POST', '/api/transactions', { ...tx, date: 'kemarin' });
    assert.equal(r.status, 400); assert.ok(r.data.details.date);
    r = await app.call('POST', '/api/transactions', { ...tx, type: 'Hadiah' });
    assert.equal(r.status, 400); assert.ok(r.data.details.type);

    // Relasi: perjalanan milik kapal 2 tidak boleh dipakai transaksi kapal 1.
    const tripOfShip2 = (await app.call('GET', '/api/trips?ship_id=2')).data[0];
    r = await app.call('POST', '/api/transactions', { ...tx, ship_id: 1, trip_id: tripOfShip2.id });
    assert.equal(r.status, 400); assert.ok(r.data.details.trip_id);
    r = await app.call('POST', '/api/transactions', { ...tx, ship_id: 2, trip_id: tripOfShip2.id });
    assert.equal(r.status, 201);

    // Error umum
    assert.equal((await app.call('GET', '/api/ships/9999')).status, 404);
    assert.equal((await app.call('GET', '/api/tidak-ada')).status, 404);
    assert.equal((await app.call('DELETE', '/api/ships')).status, 405);
    assert.equal((await app.call('GET', '/api/transactions?ship_id=abc')).status, 400);
    const bad = await fetch(app.base + '/api/ships', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{rusak' });
    assert.equal(bad.status, 400);
  } finally {
    await app.stop();
  }
});

test('UTS-18 Data tetap ada setelah server dimatikan dan dinyalakan ulang', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lautflow-'));
  const file = path.join(dir, 'persist.db');
  let app;
  try {
    app = await startApp({ dbPath: file });
    const ship = (await app.call('POST', '/api/ships', validShip({ code: 'PS-01', name: 'Kapal Persisten' }))).data;
    await app.call('POST', '/api/trips', { ship_id: ship.id, destination: 'Tes', departure_date: '2026-11-01', return_date: null, status: 'Berlangsung' });
    await app.call('POST', '/api/transactions', { ship_id: ship.id, type: 'Pemasukan', category: 'Pemasukan lain', amount: 123_456, date: '2026-11-02' });
    await app.stop();

    app = await startApp({ dbPath: file }); // server baru membuka berkas database yang sama
    const again = (await app.call('GET', `/api/ships/${ship.id}`)).data;
    assert.equal(again.name, 'Kapal Persisten');
    assert.equal(again.trips.length, 1);
    assert.equal(again.transactions.length, 1);
    assert.equal(again.income, 123_456);
  } finally {
    await app?.stop();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Tambahan: reset data demo, penghapusan perjalanan menjaga transaksi, dan keamanan berkas statis', async () => {
  const app = await startApp({ seed: true });
  try {
    // Hapus perjalanan: transaksi tetap ada, hanya tautannya yang dikosongkan.
    const withTx = (await app.call('GET', '/api/transactions?ship_id=1')).data.items.find((t) => t.trip_id);
    const countBefore = (await app.call('GET', '/api/transactions?ship_id=1')).data.items.length;
    await app.call('DELETE', `/api/trips/${withTx.trip_id}`);
    const after = (await app.call('GET', '/api/transactions?ship_id=1')).data.items;
    assert.equal(after.length, countBefore);
    assert.equal(after.find((t) => t.id === withTx.id).trip_id, null);

    // Reset demo mengembalikan data awal.
    await app.call('DELETE', '/api/ships/1');
    assert.equal((await app.call('GET', '/api/ships')).data.length, 3);
    assert.equal((await app.call('POST', '/api/demo/reset')).status, 200);
    assert.equal((await app.call('GET', '/api/ships')).data.length, 4);
    assert.equal((await app.call('GET', '/api/summary')).data.trip_count, 16);

    // Tidak boleh membaca berkas di luar folder client.
    const res = await fetch(app.base + '/..%2Fserver%2Fdb.js');
    assert.ok(res.status === 403 || res.status === 404);
    const body = await res.text();
    assert.ok(!body.includes('DatabaseSync'));
  } finally {
    await app.stop();
  }
});
