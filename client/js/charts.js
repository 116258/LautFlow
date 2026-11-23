// charts.js - grafik SVG sederhana (tanpa pustaka luar), dihitung langsung dari data API.

import { esc, monthLabel, rp, rpShort } from './ui.js';

// Memilih jarak antar garis sumbu yang "enak dibaca" (1, 2, 2,5, 5, 10 x kelipatan 10)
// sehingga jumlah garis tidak lebih dari 5 dan batas atas tidak terlalu jauh dari data.
function niceScale(v) {
  if (v <= 0) return { step: 1, count: 1 };
  const base = Math.pow(10, Math.floor(Math.log10(v)) - 1);
  for (const m of [1, 2, 2.5, 5, 10, 20, 25, 50, 100]) {
    const step = m * base;
    const count = Math.ceil(v / step);
    if (count <= 5) return { step, count };
  }
  return { step: v, count: 1 };
}

const axisLabel = (v) => {
  if (v === 0) return '0';
  const f = (x) => new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(x);
  return v >= 1e9 ? `${f(v / 1e9)} M` : `${f(v / 1e6)} jt`;
};

// Grafik batang berkelompok: pemasukan vs pengeluaran per bulan.
export function monthlyChart(monthly) {
  if (!monthly.length) return '';
  const W = 520, H = 300, L = 58, R = 8, T = 14, B = 32;
  const plotW = W - L - R, plotH = H - T - B;
  const { step, count } = niceScale(Math.max(...monthly.flatMap((m) => [m.income, m.expense])));
  const max = step * count;
  const y = (v) => T + plotH - (v / max) * plotH;
  const group = plotW / monthly.length;
  const bw = Math.min(24, group * 0.3);

  const ticks = Array.from({ length: count + 1 }, (_, i) => step * i);
  const grid = ticks
    .map((t) => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}"/><text class="axis" x="${L - 8}" y="${y(t) + 4}" text-anchor="end">${axisLabel(t)}</text>`)
    .join('');

  const bars = monthly
    .map((m, i) => {
      const cx = L + group * i + group / 2;
      const bar = (cls, v, dx, label) =>
        `<rect class="${cls}" x="${cx + dx}" y="${y(v)}" width="${bw}" height="${Math.max(0, T + plotH - y(v))}" rx="3"><title>${esc(label)}: ${rp(v)}</title></rect>`;
      return (
        bar('bar-in', m.income, -bw - 2, `Pemasukan ${monthLabel(m.month)}`) +
        bar('bar-out', m.expense, 2, `Pengeluaran ${monthLabel(m.month)}`) +
        `<text class="axis" x="${cx}" y="${H - 9}" text-anchor="middle">${monthLabel(m.month)}</text>`
      );
    })
    .join('');

  const summary = monthly
    .map((m) => `${monthLabel(m.month)}: pemasukan ${rpShort(m.income)}, pengeluaran ${rpShort(m.expense)}`)
    .join('; ');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik pemasukan dan pengeluaran per bulan. ${esc(summary)}">${grid}${bars}</svg>`;
}

// Perbandingan armada: dua batang horizontal per kapal (pemasukan & pengeluaran), skala sama untuk semua kapal.
export function fleetBars(byShip, selectedId) {
  const max = Math.max(1, ...byShip.flatMap((s) => [s.income, s.expense]));
  return byShip
    .map((s) => {
      const w = (v) => `${((v / max) * 100).toFixed(1)}%`;
      const loss = s.net < 0;
      return `
      <li class="fleet-row ${selectedId === s.id ? 'is-selected' : ''}">
        <a class="fleet-name" href="#/kapal/${s.id}">
          <strong>${esc(s.name)}</strong><span>${esc(s.code)}</span>
        </a>
        <div class="fleet-bars" role="img" aria-label="${esc(s.name)}: pemasukan ${rpShort(s.income)}, pengeluaran ${rpShort(s.expense)}">
          <div class="track"><div class="fill fill-in" style="width:${w(s.income)}"></div></div>
          <div class="track"><div class="fill fill-out" style="width:${w(s.expense)}"></div></div>
        </div>
        <div class="fleet-net ${loss ? 'neg' : 'pos'}">
          <span class="num">${loss ? '−' : '+'}${rpShort(Math.abs(s.net))}</span>
          <small>${loss ? 'rugi' : 'laba'}</small>
        </div>
      </li>`;
    })
    .join('');
}
