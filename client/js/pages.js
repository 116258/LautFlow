// pages.js - isi tiap halaman. Setiap fungsi mengambil data dari API lalu menggambar ke elemen #view.
// Setelah tambah/ubah/hapus, halaman digambar ulang dari data terbaru (tanpa reload browser).

import { api, qs } from './api.js';
import { monthlyChart, fleetBars } from './charts.js';
import { shipForm, tripForm, txForm } from './forms.js';
import { chip, confirmDialog, esc, fmtDate, icon, rp, rpShort, toast } from './ui.js';

// ---------- Potongan HTML yang dipakai ulang ----------
const pageHead = (title, sub, actions = '') => `
  <header class="page-head">
    <div><h1>${esc(title)}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div>
    <div class="head-actions">${actions}</div>
  </header>`;

const btn = (act, label, ic, cls = 'primary', extra = '') =>
  `<button type="button" class="btn ${cls}" data-act="${act}" ${extra}>${icon(ic)}<span>${esc(label)}</span></button>`;

const rowBtns = (kind, id, name) => `
  <div class="row-actions">
    <button type="button" class="icon-btn" data-act="edit-${kind}" data-id="${id}" aria-label="Ubah ${esc(name)}" title="Ubah">${icon('edit')}</button>
    <button type="button" class="icon-btn danger" data-act="del-${kind}" data-id="${id}" aria-label="Hapus ${esc(name)}" title="Hapus">${icon('trash')}</button>
  </div>`;

const empty = (title, text, action = '') =>
  `<div class="empty"><h3>${esc(title)}</h3><p>${esc(text)}</p>${action}</div>`;

const netClass = (n) => (n < 0 ? 'neg' : 'pos');

function shipSelect(ships, value, { all = 'Seluruh armada', attr = 'data-filter="ship"', label = 'Kapal' } = {}) {
  return `
    <label class="filter">
      <span>${esc(label)}</span>
      <select ${attr}>
        <option value="">${esc(all)}</option>
        ${ships.map((s) => `<option value="${s.id}" ${String(value) === String(s.id) ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
      </select>
    </label>`;
}

// Menjalankan aksi yang mungkin gagal; pesan kesalahan tampil sebagai toast.
async function run(fn, refresh) {
  try {
    const r = await fn();
    if (r !== false) await refresh();
  } catch (err) {
    toast(err.message, 'err');
  }
}

async function confirmDelete(kind, id, name, message, endpoint, refresh) {
  const ok = await confirmDialog({ title: `Hapus ${kind} ini?`, message: `${name}. ${message}`, confirmLabel: 'Hapus' });
  if (!ok) return;
  await run(async () => {
    await api('DELETE', `${endpoint}/${id}`);
    toast(`${kind[0].toUpperCase()}${kind.slice(1)} terhapus.`);
  }, refresh);
}

// ---------- Tabel ----------
function tripsTable(trips, { showShip = true } = {}) {
  if (!trips.length) return '';
  return `
  <table class="tbl">
    <thead><tr>
      ${showShip ? '<th>Kapal</th>' : ''}<th>Tujuan</th><th>Berangkat</th><th>Kembali</th><th>Status</th><th class="act-col"><span class="sr">Aksi</span></th>
    </tr></thead>
    <tbody>
      ${trips
        .map(
          (t) => `<tr>
        ${showShip ? `<td data-label="Kapal"><a class="link" href="#/kapal/${t.ship_id}">${esc(t.ship_name)}</a></td>` : ''}
        <td data-label="Tujuan"><strong>${esc(t.destination)}</strong>${t.notes && t.notes !== 'Data demo' ? `<div class="cell-sub">${esc(t.notes)}</div>` : ''}</td>
        <td data-label="Berangkat">${fmtDate(t.departure_date)}</td>
        <td data-label="Kembali">${fmtDate(t.return_date)}</td>
        <td data-label="Status">${chip(t.status)}</td>
        <td class="act-col">${rowBtns('trip', t.id, `perjalanan ${t.destination}`)}</td>
      </tr>`
        )
        .join('')}
    </tbody>
  </table>`;
}

function txTable(items, { showShip = true } = {}) {
  if (!items.length) return '';
  return `
  <table class="tbl">
    <thead><tr>
      <th>Tanggal</th>${showShip ? '<th>Kapal</th>' : ''}<th>Kategori</th><th>Perjalanan</th><th class="num-col">Nominal</th><th class="act-col"><span class="sr">Aksi</span></th>
    </tr></thead>
    <tbody>
      ${items
        .map((x) => {
          const inc = x.type === 'Pemasukan';
          return `<tr>
        <td data-label="Tanggal">${fmtDate(x.date)}</td>
        ${showShip ? `<td data-label="Kapal"><a class="link" href="#/kapal/${x.ship_id}">${esc(x.ship_name)}</a></td>` : ''}
        <td data-label="Kategori"><strong>${esc(x.category)}</strong>${x.description ? `<div class="cell-sub">${esc(x.description)}</div>` : ''}</td>
        <td data-label="Perjalanan">${x.trip_destination ? esc(x.trip_destination) : '<span class="muted">-</span>'}</td>
        <td data-label="Nominal" class="num-col"><span class="num ${inc ? 'pos' : 'neg'}">${inc ? '+' : '−'}${rp(x.amount)}</span></td>
        <td class="act-col">${rowBtns('tx', x.id, `transaksi ${x.category}`)}</td>
      </tr>`;
        })
        .join('')}
    </tbody>
  </table>`;
}

// ======================================================================
// DASHBOARD
// ======================================================================
export async function dashboard({ view, meta, state, refresh }) {
  let sum;
  try {
    sum = await api('GET', '/api/summary' + qs({ ship_id: state.dashShip }));
  } catch (err) {
    if (err.status !== 404) throw err;
    state.dashShip = ''; // kapal yang difilter sudah dihapus
    sum = await api('GET', '/api/summary');
  }
  const ships = sum.by_ship;
  const selected = ships.find((s) => String(s.id) === String(state.dashShip));
  const scope = selected ? selected.name : 'Seluruh armada';

  if (!ships.length) {
    view.innerHTML =
      pageHead('Dashboard', 'Ringkasan usaha kapal Anda.') +
      empty('Belum ada kapal', 'Tambahkan kapal pertama untuk mulai mencatat perjalanan dan keuangan.', btn('add-ship', 'Tambah kapal', 'plus'));
    view.onclick = (e) => e.target.closest('[data-act="add-ship"]') && run(() => shipForm(meta), refresh);
    return;
  }

  const item = (label, value, full, cls = '') =>
    `<div class="ledger-item ${cls}"><span class="lbl">${label}</span><strong class="val" title="${esc(full)}">${value}</strong></div>`;

  view.innerHTML = `
    ${pageHead('Dashboard', `Ringkasan untuk <strong>${esc(scope)}</strong>.`, shipSelect(ships, state.dashShip, { label: 'Tampilkan' }))}

    <section class="ledger" aria-label="Ringkasan angka utama">
      ${item('Kapal', sum.ship_count, `${sum.ship_count} kapal`)}
      ${item('Perjalanan', sum.trip_count, `${sum.trip_count} perjalanan`)}
      ${item('Pemasukan', rpShort(sum.income), rp(sum.income), 'in')}
      ${item('Pengeluaran', rpShort(sum.expense), rp(sum.expense), 'out')}
      <div class="ledger-net ${netClass(sum.net)}">
        <span class="lbl">${sum.net < 0 ? 'Rugi bersih' : 'Laba bersih'}</span>
        <strong class="val" title="${esc(rp(sum.net))}">${sum.net < 0 ? '−' : ''}${rpShort(Math.abs(sum.net))}</strong>
        <small>Pemasukan dikurangi pengeluaran</small>
      </div>
    </section>

    <div class="grid-2">
      <section class="panel" aria-labelledby="h-month">
        <h2 id="h-month">Pemasukan dan pengeluaran per bulan</h2>
        <div class="legend"><span class="lg lg-in">Pemasukan</span><span class="lg lg-out">Pengeluaran</span></div>
        ${sum.monthly.length ? monthlyChart(sum.monthly) : empty('Belum ada transaksi', 'Catat pemasukan atau pengeluaran untuk melihat grafik.')}
      </section>

      <section class="panel" aria-labelledby="h-fleet">
        <h2 id="h-fleet">Perbandingan armada</h2>
        <div class="legend"><span class="lg lg-in">Pemasukan</span><span class="lg lg-out">Pengeluaran</span></div>
        <ul class="fleet">${fleetBars(ships, selected && selected.id)}</ul>
      </section>
    </div>

    <div class="grid-2">
      <section class="panel" aria-labelledby="h-trips">
        <div class="panel-head"><h2 id="h-trips">Perjalanan terbaru</h2><a class="link" href="#/perjalanan">Semua perjalanan</a></div>
        ${
          sum.recent_trips.length
            ? `<ul class="feed">${sum.recent_trips
                .map(
                  (t) => `<li>
              <div><strong>${esc(t.destination)}</strong><span class="cell-sub">${esc(t.ship_name)} &middot; ${fmtDate(t.departure_date)}</span></div>
              ${chip(t.status)}</li>`
                )
                .join('')}</ul>`
            : empty('Belum ada perjalanan', 'Tambahkan perjalanan dari halaman Perjalanan.')
        }
      </section>

      <section class="panel" aria-labelledby="h-tx">
        <div class="panel-head"><h2 id="h-tx">Transaksi terbaru</h2><a class="link" href="#/transaksi">Semua transaksi</a></div>
        ${
          sum.recent_transactions.length
            ? `<ul class="feed">${sum.recent_transactions
                .map((x) => {
                  const inc = x.type === 'Pemasukan';
                  return `<li>
              <div><strong>${esc(x.category)}</strong><span class="cell-sub">${esc(x.ship_name)} &middot; ${fmtDate(x.date)}</span></div>
              <span class="num ${inc ? 'pos' : 'neg'}">${inc ? '+' : '−'}${rpShort(x.amount)}</span></li>`;
                })
                .join('')}</ul>`
            : empty('Belum ada transaksi', 'Tambahkan transaksi dari halaman Transaksi.')
        }
      </section>
    </div>`;

  view.onchange = (e) => {
    if (e.target.matches('[data-filter="ship"]')) {
      state.dashShip = e.target.value;
      refresh();
    }
  };
  view.onclick = null;
}

// ======================================================================
// DAFTAR KAPAL
// ======================================================================
export async function shipsPage({ view, meta, refresh }) {
  const ships = await api('GET', '/api/ships');
  view.innerHTML =
    pageHead('Kapal', `${ships.length} kapal dalam satu akun juragan.`, btn('add-ship', 'Tambah kapal', 'plus')) +
    (ships.length
      ? `<section class="panel flush">
      <table class="tbl">
        <thead><tr><th>Kapal</th><th>Jenis</th><th class="num-col">Kapasitas</th><th>Status</th><th class="num-col">Perjalanan</th><th class="num-col">Hasil bersih</th><th class="act-col"><span class="sr">Aksi</span></th></tr></thead>
        <tbody>
        ${ships
          .map(
            (s) => `<tr>
          <td data-label="Kapal"><a class="link strong" href="#/kapal/${s.id}">${esc(s.name)}</a><div class="cell-sub">${esc(s.code)}${s.year_built ? ` &middot; ${s.year_built}` : ''}</div></td>
          <td data-label="Jenis">${esc(s.type)}</td>
          <td data-label="Kapasitas" class="num-col">${new Intl.NumberFormat('id-ID').format(s.capacity)} ton</td>
          <td data-label="Status">${chip(s.status)}</td>
          <td data-label="Perjalanan" class="num-col">${s.trip_count}</td>
          <td data-label="Hasil bersih" class="num-col"><span class="num ${netClass(s.net)}" title="${esc(rp(s.net))}">${s.net === 0 ? 'Rp 0' : (s.net < 0 ? '−' : '+') + rpShort(Math.abs(s.net))}</span></td>
          <td class="act-col">${rowBtns('ship', s.id, s.name)}</td>
        </tr>`
          )
          .join('')}
        </tbody>
      </table></section>`
      : empty('Belum ada kapal', 'Tambahkan kapal pertama Anda.', btn('add-ship', 'Tambah kapal', 'plus')));

  view.onchange = null;
  view.onclick = (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const ship = ships.find((s) => s.id === Number(b.dataset.id));
    if (b.dataset.act === 'add-ship') run(() => shipForm(meta), refresh);
    if (b.dataset.act === 'edit-ship') run(() => shipForm(meta, ship), refresh);
    if (b.dataset.act === 'del-ship')
      confirmDelete('kapal', ship.id, ship.name, `Seluruh perjalanan (${ship.trip_count}) dan transaksi milik kapal ini ikut terhapus. Tindakan ini tidak dapat dibatalkan.`, '/api/ships', refresh);
  };
}

// ======================================================================
// DETAIL KAPAL
// ======================================================================
export async function shipDetail({ view, meta, id, refresh, navigate }) {
  let ship;
  try {
    ship = await api('GET', `/api/ships/${id}`);
  } catch (err) {
    if (err.status !== 404) throw err;
    view.innerHTML = `<a class="back" href="#/kapal">${icon('back')}<span>Semua kapal</span></a>` +
      empty('Kapal tidak ditemukan', 'Kapal ini mungkin sudah dihapus.', '<a class="btn primary" href="#/kapal">Kembali ke daftar kapal</a>');
    view.onclick = null;
    return;
  }
  const ships = await api('GET', '/api/ships');

  const stat = (label, value, full, cls = '') =>
    `<div class="ledger-item ${cls}"><span class="lbl">${label}</span><strong class="val" title="${esc(full)}">${value}</strong></div>`;

  view.innerHTML = `
    <a class="back" href="#/kapal">${icon('back')}<span>Semua kapal</span></a>
    <header class="page-head">
      <div>
        <h1>${esc(ship.name)}</h1>
        <p class="sub row"><span class="code">${esc(ship.code)}</span> ${chip(ship.status)}</p>
      </div>
      <div class="head-actions">
        ${btn('edit-ship', 'Ubah kapal', 'edit', 'ghost')}
        ${btn('del-ship', 'Hapus kapal', 'trash', 'ghost danger-text')}
      </div>
    </header>

    <section class="ledger detail" aria-label="Ringkasan keuangan kapal">
      ${stat('Perjalanan', ship.trip_count, `${ship.trip_count} perjalanan`)}
      ${stat('Pemasukan', rpShort(ship.income), rp(ship.income), 'in')}
      ${stat('Pengeluaran', rpShort(ship.expense), rp(ship.expense), 'out')}
      <div class="ledger-net ${netClass(ship.net)}">
        <span class="lbl">${ship.net < 0 ? 'Rugi bersih' : 'Laba bersih'}</span>
        <strong class="val" title="${esc(rp(ship.net))}">${ship.net < 0 ? '−' : ''}${rpShort(Math.abs(ship.net))}</strong>
        <small>Pemasukan dikurangi pengeluaran</small>
      </div>
    </section>

    <section class="panel" aria-labelledby="h-info">
      <h2 id="h-info">Informasi kapal</h2>
      <dl class="facts">
        <div><dt>Jenis</dt><dd>${esc(ship.type)}</dd></div>
        <div><dt>Kapasitas</dt><dd>${new Intl.NumberFormat('id-ID').format(ship.capacity)} ton</dd></div>
        <div><dt>Tahun pembuatan</dt><dd>${ship.year_built || '-'}</dd></div>
        <div class="wide"><dt>Catatan</dt><dd>${ship.notes ? esc(ship.notes) : '<span class="muted">Tidak ada catatan.</span>'}</dd></div>
      </dl>
    </section>

    <section class="panel flush" aria-labelledby="h-trips">
      <div class="panel-head pad"><h2 id="h-trips">Riwayat perjalanan</h2>${btn('add-trip', 'Tambah perjalanan', 'plus', 'ghost')}</div>
      ${ship.trips.length ? tripsTable(ship.trips.map((t) => ({ ...t, ship_name: ship.name })), { showShip: false }) : empty('Belum ada perjalanan', 'Catat perjalanan pertama kapal ini.')}
    </section>

    <section class="panel flush" aria-labelledby="h-tx">
      <div class="panel-head pad"><h2 id="h-tx">Riwayat transaksi</h2>${btn('add-tx', 'Tambah transaksi', 'plus', 'ghost')}</div>
      ${ship.transactions.length ? txTable(ship.transactions, { showShip: false }) : empty('Belum ada transaksi', 'Catat pemasukan atau pengeluaran kapal ini.')}
    </section>`;

  view.onchange = null;
  view.onclick = (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const bid = Number(b.dataset.id);
    switch (b.dataset.act) {
      case 'edit-ship': return run(() => shipForm(meta, ship), refresh);
      case 'del-ship':
        return confirmDialog({
          title: 'Hapus kapal ini?',
          message: `${ship.name}. Seluruh perjalanan (${ship.trip_count}) dan transaksi milik kapal ini ikut terhapus. Tindakan ini tidak dapat dibatalkan.`,
        }).then((ok) => ok && run(async () => { await api('DELETE', `/api/ships/${ship.id}`); toast('Kapal terhapus.'); navigate('#/kapal'); return false; }, refresh));
      case 'add-trip': return run(() => tripForm(meta, ships, null, ship.id), refresh);
      case 'edit-trip': return run(() => tripForm(meta, ships, ship.trips.find((t) => t.id === bid)), refresh);
      case 'del-trip': {
        const t = ship.trips.find((x) => x.id === bid);
        return confirmDelete('perjalanan', bid, t.destination, 'Transaksi yang terkait tetap tersimpan.', '/api/trips', refresh);
      }
      case 'add-tx': return run(() => txForm(meta, ships, null, ship.id), refresh);
      case 'edit-tx': return run(() => txForm(meta, ships, ship.transactions.find((x) => x.id === bid)), refresh);
      case 'del-tx': {
        const x = ship.transactions.find((y) => y.id === bid);
        return confirmDelete('transaksi', bid, `${x.category} ${rp(x.amount)}`, 'Angka keuangan kapal akan dihitung ulang.', '/api/transactions', refresh);
      }
    }
  };
}

// ======================================================================
// PERJALANAN
// ======================================================================
export async function tripsPage({ view, meta, state, refresh }) {
  const f = state.tripFilter;
  const [ships, trips] = await Promise.all([api('GET', '/api/ships'), api('GET', '/api/trips' + qs({ ship_id: f.ship, status: f.status }))]);

  view.innerHTML =
    pageHead('Perjalanan', `${trips.length} perjalanan${f.ship || f.status ? ' sesuai filter' : ''}.`, ships.length ? btn('add-trip', 'Tambah perjalanan', 'plus') : '') +
    `<div class="filters">
      ${shipSelect(ships, f.ship, { all: 'Semua kapal' })}
      <label class="filter"><span>Status</span>
        <select data-filter="status"><option value="">Semua status</option>
          ${meta.trip_statuses.map((s) => `<option ${f.status === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}
        </select></label>
    </div>
    <section class="panel flush">${
      trips.length
        ? tripsTable(trips)
        : empty(
            f.ship || f.status ? 'Tidak ada perjalanan yang cocok' : 'Belum ada perjalanan',
            f.ship || f.status ? 'Ubah filter untuk melihat perjalanan lain.' : 'Tambahkan perjalanan pertama.',
            !(f.ship || f.status) && ships.length ? btn('add-trip', 'Tambah perjalanan', 'plus') : ''
          )
    }</section>`;

  view.onchange = (e) => {
    if (e.target.matches('[data-filter="ship"]')) f.ship = e.target.value;
    else if (e.target.matches('[data-filter="status"]')) f.status = e.target.value;
    else return;
    refresh();
  };
  view.onclick = (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const t = trips.find((x) => x.id === Number(b.dataset.id));
    if (b.dataset.act === 'add-trip') run(() => tripForm(meta, ships, null, f.ship || undefined), refresh);
    if (b.dataset.act === 'edit-trip') run(() => tripForm(meta, ships, t), refresh);
    if (b.dataset.act === 'del-trip') confirmDelete('perjalanan', t.id, `${t.destination} (${t.ship_name})`, 'Transaksi yang terkait tetap tersimpan.', '/api/trips', refresh);
  };
}

// ======================================================================
// TRANSAKSI
// ======================================================================
export async function transactionsPage({ view, meta, state, refresh }) {
  const f = state.txFilter;
  const [ships, data] = await Promise.all([
    api('GET', '/api/ships'),
    api('GET', '/api/transactions' + qs({ ship_id: f.ship, type: f.type, from: f.from, to: f.to })),
  ]);
  const { items, totals } = data;
  const filtered = !!(f.ship || f.type || f.from || f.to);

  view.innerHTML =
    pageHead('Transaksi', `${items.length} transaksi${filtered ? ' sesuai filter' : ''}.`, ships.length ? btn('add-tx', 'Tambah transaksi', 'plus') : '') +
    `<div class="filters">
      ${shipSelect(ships, f.ship, { all: 'Semua kapal' })}
      <label class="filter"><span>Jenis</span>
        <select data-filter="type"><option value="">Semua jenis</option>
          ${meta.tx_types.map((s) => `<option ${f.type === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}
        </select></label>
      <label class="filter"><span>Dari tanggal</span><input type="date" data-filter="from" value="${esc(f.from)}" /></label>
      <label class="filter"><span>Sampai tanggal</span><input type="date" data-filter="to" value="${esc(f.to)}" /></label>
      ${filtered ? '<button type="button" class="link-btn" data-act="clear">Hapus filter</button>' : ''}
    </div>
    <section class="ledger compact" aria-label="Ringkasan transaksi yang ditampilkan">
      <div class="ledger-item in"><span class="lbl">Pemasukan</span><strong class="val" title="${esc(rp(totals.income))}">${rp(totals.income)}</strong></div>
      <div class="ledger-item out"><span class="lbl">Pengeluaran</span><strong class="val" title="${esc(rp(totals.expense))}">${rp(totals.expense)}</strong></div>
      <div class="ledger-item ${netClass(totals.net)}"><span class="lbl">Saldo</span><strong class="val">${totals.net < 0 ? '−' : ''}${rp(Math.abs(totals.net))}</strong></div>
    </section>
    <section class="panel flush">${
      items.length
        ? txTable(items)
        : empty(
            filtered ? 'Tidak ada transaksi yang cocok' : 'Belum ada transaksi',
            filtered ? 'Ubah atau hapus filter untuk melihat transaksi lain.' : 'Catat pemasukan atau pengeluaran pertama.',
            !filtered && ships.length ? btn('add-tx', 'Tambah transaksi', 'plus') : ''
          )
    }</section>`;

  view.onchange = (e) => {
    const k = e.target.dataset && e.target.dataset.filter;
    if (!k) return;
    f[k === 'ship' ? 'ship' : k] = e.target.value;
    refresh();
  };
  view.onclick = (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    if (b.dataset.act === 'clear') {
      Object.assign(f, { ship: '', type: '', from: '', to: '' });
      return refresh();
    }
    const x = items.find((y) => y.id === Number(b.dataset.id));
    if (b.dataset.act === 'add-tx') run(() => txForm(meta, ships, null, f.ship || undefined), refresh);
    if (b.dataset.act === 'edit-tx') run(() => txForm(meta, ships, x), refresh);
    if (b.dataset.act === 'del-tx') confirmDelete('transaksi', x.id, `${x.category} ${rp(x.amount)} (${x.ship_name})`, 'Angka keuangan akan dihitung ulang.', '/api/transactions', refresh);
  };
}
