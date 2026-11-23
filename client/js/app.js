// app.js - titik masuk frontend: navigasi (router berbasis hash) dan kerangka halaman.

import { api } from './api.js';
import { dashboard, shipsPage, shipDetail, tripsPage, transactionsPage } from './pages.js';
import { confirmDialog, esc, icon, toast } from './ui.js';

const view = document.getElementById('view');
const nav = document.getElementById('nav');

// Menu utama. `match` menentukan menu mana yang aktif untuk sebuah alamat.
const NAV = [
  { href: '#/', label: 'Dashboard', icon: 'dashboard', match: (p) => p === '/' },
  { href: '#/kapal', label: 'Kapal', icon: 'ship', match: (p) => p.startsWith('/kapal') },
  { href: '#/perjalanan', label: 'Perjalanan', icon: 'trip', match: (p) => p.startsWith('/perjalanan') },
  { href: '#/transaksi', label: 'Transaksi', icon: 'wallet', match: (p) => p.startsWith('/transaksi') },
];

nav.innerHTML = NAV.map((n) => `<li><a href="${n.href}" data-nav>${icon(n.icon)}<span>${n.label}</span></a></li>`).join('');

// Filter disimpan di sini agar tidak hilang saat halaman digambar ulang.
const state = {
  dashShip: '',
  tripFilter: { ship: '', status: '' },
  txFilter: { ship: '', type: '', from: '', to: '' },
};

let meta = null;
let renderToken = 0; // mencegah hasil permintaan lama menimpa halaman yang lebih baru

function currentPath() {
  const h = location.hash.replace(/^#/, '') || '/';
  return h.split('?')[0];
}

function navigate(hash) {
  location.hash = hash;
}

async function render({ moveFocus = false } = {}) {
  const token = ++renderToken;
  const path = currentPath();
  nav.querySelectorAll('[data-nav]').forEach((a, i) => {
    if (NAV[i].match(path)) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  try {
    if (!meta) meta = await api('GET', '/api/meta');
    const refresh = () => render();
    const ctx = { view, meta, state, refresh, navigate };
    let m;
    if (path === '/') await dashboard(ctx);
    else if (path === '/kapal') await shipsPage(ctx);
    else if ((m = path.match(/^\/kapal\/(\d+)$/))) await shipDetail({ ...ctx, id: Number(m[1]) });
    else if (path === '/perjalanan') await tripsPage(ctx);
    else if (path === '/transaksi') await transactionsPage(ctx);
    else {
      view.innerHTML = `<div class="empty"><h3>Halaman tidak ditemukan</h3><p>Alamat yang Anda buka tidak tersedia.</p><a class="btn primary" href="#/">Ke dashboard</a></div>`;
      view.onclick = view.onchange = null;
    }
    if (token !== renderToken) return;
    document.title = `${titleFor(path)} - LautFlow`;
    if (moveFocus) view.focus({ preventScroll: true });
  } catch (err) {
    if (token !== renderToken) return;
    view.innerHTML = `
      <div class="empty error">
        <h3>Data tidak dapat dimuat</h3>
        <p>${esc(err.message)}</p>
        <button type="button" class="btn primary" id="retry">Coba lagi</button>
      </div>`;
    view.onclick = (e) => e.target.closest('#retry') && render();
    view.onchange = null;
  }
}

function titleFor(path) {
  if (path === '/') return 'Dashboard';
  if (path.startsWith('/kapal')) return 'Kapal';
  if (path.startsWith('/perjalanan')) return 'Perjalanan';
  if (path.startsWith('/transaksi')) return 'Transaksi';
  return 'Halaman tidak ditemukan';
}

window.addEventListener('hashchange', () => {
  window.scrollTo(0, 0);
  render({ moveFocus: true });
});

document.getElementById('reset-demo').addEventListener('click', async () => {
  const ok = await confirmDialog({
    title: 'Muat ulang data demo?',
    message: 'Semua kapal, perjalanan, dan transaksi saat ini akan diganti dengan data demo awal.',
    confirmLabel: 'Muat ulang',
    danger: true,
  });
  if (!ok) return;
  try {
    await api('POST', '/api/demo/reset');
    state.dashShip = '';
    Object.assign(state.tripFilter, { ship: '', status: '' });
    Object.assign(state.txFilter, { ship: '', type: '', from: '', to: '' });
    toast('Data demo dimuat ulang.');
    if (currentPath().startsWith('/kapal/')) navigate('#/kapal');
    else render();
  } catch (err) {
    toast(err.message, 'err');
  }
});

render();
