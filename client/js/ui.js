// ui.js - fungsi bantu tampilan: format angka/tanggal, ikon, toast, dialog konfirmasi, dan form modal.

// ---------- Keamanan: escape teks sebelum dimasukkan ke HTML ----------
export const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ---------- Format ----------
const idNum = new Intl.NumberFormat('id-ID');
export const rp = (n) => (n < 0 ? '−Rp ' : 'Rp ') + idNum.format(Math.abs(n));

// Format ringkas untuk kartu: 1.049.500.000 -> "Rp 1,05 M", 344.500.000 -> "Rp 344,5 jt"
export function rpShort(n) {
  const sign = n < 0 ? '−' : '';
  const a = Math.abs(n);
  const dec = (x) => new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(x);
  if (a >= 1e9) return `${sign}Rp ${dec(a / 1e9)} M`;
  if (a >= 1e6) return `${sign}Rp ${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(a / 1e6)} jt`;
  return `${sign}Rp ${idNum.format(a)}`;
}

export const signedRp = (n) => (n > 0 ? '+' : '') + (n === 0 ? 'Rp 0' : rp(n));

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
export function fmtDate(s) {
  if (!s) return '-';
  const [y, m, d] = s.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
export const monthLabel = (ym) => MONTHS[Number(ym.slice(5, 7)) - 1];
export const todayStr = () => new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD, zona waktu lokal

// ---------- Ikon (SVG garis, satu keluarga gaya) ----------
const ICONS = {
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  ship: '<path d="M3 17l1.6 3h14.8L21 17H3z"/><path d="M5 17l1-5h12l1 5"/><path d="M12 12V4"/><path d="M12 4l5 5h-5"/>',
  trip: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5 5-2z"/>',
  wallet: '<path d="M4 7a2 2 0 012-2h11v4"/><path d="M4 7v11a2 2 0 002 2h13a1 1 0 001-1V9a1 1 0 00-1-1H6a2 2 0 01-2-1z"/><circle cx="16.5" cy="14" r="1.2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  refresh: '<path d="M20 11a8 8 0 10-2.3 5.7"/><path d="M20 4v7h-7"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
};
export const icon = (name, cls = '') =>
  `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

// ---------- Chip status ----------
const CHIP = {
  Aktif: 'ok', Perawatan: 'warn', 'Tidak Aktif': 'off',
  Direncanakan: 'plan', Berlangsung: 'live', Selesai: 'done',
};
export const chip = (label) => `<span class="chip chip-${CHIP[label] || 'off'}">${esc(label)}</span>`;

// ---------- Toast ----------
export function toast(message, kind = 'ok') {
  const box = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = `toast toast-${kind}`;
  el.textContent = message;
  box.appendChild(el);
  setTimeout(() => el.classList.add('out'), 3800);
  setTimeout(() => el.remove(), 4300);
}

// ---------- Dialog konfirmasi ----------
export function confirmDialog({ title, message, confirmLabel = 'Hapus', danger = true }) {
  return new Promise((resolve) => {
    const dlg = document.createElement('dialog');
    dlg.className = 'modal modal-sm';
    dlg.innerHTML = `
      <div class="modal-body">
        <h2>${esc(title)}</h2>
        <p>${esc(message)}</p>
      </div>
      <footer class="modal-foot">
        <button type="button" class="btn ghost" data-v="0">Batal</button>
        <button type="button" class="btn ${danger ? 'danger' : 'primary'}" data-v="1">${esc(confirmLabel)}</button>
      </footer>`;
    let result = false;
    dlg.addEventListener('click', (e) => {
      const b = e.target.closest('[data-v]');
      if (b) {
        result = b.dataset.v === '1';
        dlg.close();
      }
    });
    dlg.addEventListener('close', () => {
      dlg.remove();
      resolve(result);
    });
    document.body.appendChild(dlg);
    dlg.showModal();
    dlg.querySelector('[data-v="0"]').focus();
  });
}

// ---------- Form modal ----------
// fields: [{ name, label, type, options, required, hint, value, disabled, full, check }]
// type: text | number | money | date | select | textarea
function fieldHtml(f) {
  const id = `f-${f.name}`;
  const req = f.required ? ' <span class="req" aria-hidden="true">*</span>' : '';
  let control;
  const common = `id="${id}" name="${f.name}" ${f.disabled ? 'disabled' : ''} aria-describedby="${id}-msg"`;
  if (f.type === 'select') {
    control = `<select ${common}>${optionsHtml(f.options, f.value)}</select>`;
  } else if (f.type === 'textarea') {
    control = `<textarea ${common} rows="3" maxlength="${f.maxlength || 500}">${esc(f.value ?? '')}</textarea>`;
  } else if (f.type === 'money') {
    control = `<input ${common} type="text" inputmode="numeric" autocomplete="off" value="${esc(f.value ?? '')}" placeholder="0" />`;
  } else if (f.type === 'number') {
    control = `<input ${common} type="number" step="${f.step || 'any'}" min="${f.min ?? ''}" value="${esc(f.value ?? '')}" />`;
  } else {
    control = `<input ${common} type="${f.type === 'date' ? 'date' : 'text'}" value="${esc(f.value ?? '')}" ${f.maxlength ? `maxlength="${f.maxlength}"` : ''} autocomplete="off" />`;
  }
  return `
    <div class="field ${f.full ? 'full' : ''}" data-field="${f.name}">
      <label for="${id}">${esc(f.label)}${req}</label>
      ${control}
      <p class="hint" id="${id}-hint" ${f.hint || f.type === 'money' ? '' : 'hidden'}>${esc(f.hint || '')}</p>
      <p class="field-msg" id="${id}-msg" role="alert"></p>
    </div>`;
}

function optionsHtml(options = [], selected) {
  return options
    .map((o) => `<option value="${esc(o.value)}" ${String(o.value) === String(selected ?? '') ? 'selected' : ''}>${esc(o.label)}</option>`)
    .join('');
}

export function openForm({ title, fields, submitLabel = 'Simpan', submit, onChange }) {
  return new Promise((resolve) => {
    const dlg = document.createElement('dialog');
    dlg.className = 'modal';
    dlg.innerHTML = `
      <form novalidate>
        <header class="modal-head">
          <h2>${esc(title)}</h2>
          <button type="button" class="icon-btn" data-close aria-label="Tutup">${icon('x')}</button>
        </header>
        <div class="form-grid">${fields.map(fieldHtml).join('')}</div>
        <p class="form-error" role="alert" hidden></p>
        <footer class="modal-foot">
          <button type="button" class="btn ghost" data-close>Batal</button>
          <button type="submit" class="btn primary">${esc(submitLabel)}</button>
        </footer>
      </form>`;
    const form = dlg.querySelector('form');
    const formError = dlg.querySelector('.form-error');
    const el = (name) => form.elements[name];
    let saved = false;

    const showMoneyHint = (f) => {
      const hint = form.querySelector(`#f-${f.name}-hint`);
      const n = Number(el(f.name).value || 0);
      hint.textContent = n > 0 ? rp(n) : 'Isi dengan angka rupiah, tanpa titik.';
    };

    const setError = (name, msg) => {
      const wrap = form.querySelector(`[data-field="${name}"]`);
      if (!wrap) return false;
      wrap.querySelector('.field-msg').textContent = msg || '';
      wrap.classList.toggle('invalid', !!msg);
      const input = wrap.querySelector('input,select,textarea');
      if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return true;
    };

    const api = {
      get: (n) => el(n).value,
      set: (n, v) => {
        el(n).value = v;
      },
      setOptions: (n, options, selected) => {
        el(n).innerHTML = optionsHtml(options, selected);
      },
    };

    for (const f of fields) if (f.type === 'money') showMoneyHint(f);

    form.addEventListener('input', (e) => {
      const f = fields.find((x) => x.name === e.target.name);
      if (!f) return;
      if (f.type === 'money') {
        e.target.value = e.target.value.replace(/\D/g, '');
        showMoneyHint(f);
      }
      setError(f.name, '');
      if (onChange) onChange(f.name, api);
    });

    dlg.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) dlg.close();
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      formError.hidden = true;
      const values = {};
      for (const f of fields) values[f.name] = el(f.name).value.trim();
      // Validasi sisi klien: wajib diisi + aturan khusus tiap field.
      let firstBad = null;
      for (const f of fields) {
        let msg = '';
        if (f.required && values[f.name] === '') msg = `${f.label} wajib diisi.`;
        else if (f.check) msg = f.check(values[f.name], values) || '';
        setError(f.name, msg);
        if (msg && !firstBad) firstBad = f.name;
      }
      if (firstBad) {
        el(firstBad).focus();
        return;
      }
      const btn = form.querySelector('[type="submit"]');
      btn.disabled = true;
      try {
        await submit(values);
        saved = true;
        dlg.close();
      } catch (err) {
        // Kesalahan dari server dipetakan ke kolom yang bersangkutan.
        let placed = false;
        if (err.details) {
          for (const [name, msg] of Object.entries(err.details)) placed = setError(name, msg) || placed;
          const bad = Object.keys(err.details).find((n) => el(n));
          if (bad) el(bad).focus();
        }
        if (!placed) {
          formError.textContent = err.message;
          formError.hidden = false;
        }
      } finally {
        btn.disabled = false;
      }
    });

    dlg.addEventListener('close', () => {
      dlg.remove();
      resolve(saved);
    });
    document.body.appendChild(dlg);
    dlg.showModal();
    const first = form.querySelector('input:not([disabled]),select:not([disabled]),textarea');
    if (first) first.focus();
  });
}
