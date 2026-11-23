// forms.js - form tambah/ubah untuk kapal, perjalanan, dan transaksi.
// Validasi klien memberi umpan balik cepat; validasi akhir tetap dilakukan server.

import { api } from './api.js';
import { openForm, todayStr, toast } from './ui.js';

const opt = (list) => list.map((v) => ({ value: v, label: v }));

export async function shipForm(meta, ship) {
  const editing = !!ship;
  return openForm({
    title: editing ? `Ubah kapal ${ship.name}` : 'Tambah kapal',
    submitLabel: editing ? 'Simpan perubahan' : 'Simpan kapal',
    fields: [
      { name: 'name', label: 'Nama kapal', type: 'text', required: true, value: ship?.name, maxlength: 80, full: true },
      {
        name: 'code', label: 'Kode kapal', type: 'text', required: true, value: ship?.code, maxlength: 12,
        hint: 'Singkat dan unik, contoh DS-01.',
        check: (v) => (/^[A-Za-z0-9-]{2,12}$/.test(v) ? '' : 'Kode 2-12 karakter: huruf, angka, atau tanda minus.'),
      },
      { name: 'type', label: 'Jenis kapal', type: 'select', required: true, options: opt(meta.ship_types), value: ship?.type },
      {
        name: 'capacity', label: 'Kapasitas (ton)', type: 'number', required: true, value: ship?.capacity, min: 0,
        check: (v) => (Number(v) > 0 ? '' : 'Kapasitas harus lebih dari 0.'),
      },
      { name: 'status', label: 'Status', type: 'select', required: true, options: opt(meta.ship_statuses), value: ship?.status || 'Aktif' },
      {
        name: 'year_built', label: 'Tahun pembuatan', type: 'number', step: 1, value: ship?.year_built ?? '', hint: 'Boleh dikosongkan.',
        check: (v) => (v === '' || (Number.isInteger(Number(v)) && Number(v) >= 1950 && Number(v) <= 2100) ? '' : 'Isi tahun antara 1950 dan 2100.'),
      },
      { name: 'notes', label: 'Catatan', type: 'textarea', value: ship?.notes, full: true },
    ],
    submit: async (v) => {
      if (editing) await api('PUT', `/api/ships/${ship.id}`, v);
      else await api('POST', '/api/ships', v);
      toast(editing ? 'Perubahan kapal tersimpan.' : 'Kapal tersimpan.');
    },
  });
}

export async function tripForm(meta, ships, trip, defaultShipId) {
  const editing = !!trip;
  return openForm({
    title: editing ? 'Ubah perjalanan' : 'Tambah perjalanan',
    submitLabel: editing ? 'Simpan perubahan' : 'Simpan perjalanan',
    fields: [
      {
        name: 'ship_id', label: 'Kapal', type: 'select', required: true, full: true, disabled: editing,
        options: ships.map((s) => ({ value: s.id, label: `${s.name} (${s.code})` })),
        value: trip?.ship_id ?? defaultShipId ?? ships[0]?.id,
        hint: editing ? 'Kapal tidak dapat diubah. Hapus lalu buat perjalanan baru jika salah pilih.' : '',
      },
      { name: 'destination', label: 'Tujuan / lokasi', type: 'text', required: true, value: trip?.destination, maxlength: 100, full: true },
      { name: 'departure_date', label: 'Tanggal berangkat', type: 'date', required: true, value: trip?.departure_date || todayStr() },
      {
        name: 'return_date', label: 'Tanggal kembali', type: 'date', value: trip?.return_date || '', hint: 'Kosongkan jika belum kembali.',
        check: (v, all) => (v && all.departure_date && v < all.departure_date ? 'Tanggal kembali tidak boleh sebelum tanggal berangkat.' : ''),
      },
      { name: 'status', label: 'Status perjalanan', type: 'select', required: true, options: opt(meta.trip_statuses), value: trip?.status || 'Direncanakan' },
      { name: 'notes', label: 'Catatan', type: 'textarea', value: trip?.notes, full: true },
    ],
    submit: async (v) => {
      // Field yang dinonaktifkan tidak ikut terbaca di form, jadi kapal disertakan manual.
      const body = { ...v, ship_id: editing ? trip.ship_id : v.ship_id, return_date: v.return_date || null };
      if (editing) await api('PUT', `/api/trips/${trip.id}`, body);
      else await api('POST', '/api/trips', body);
      toast(editing ? 'Perubahan perjalanan tersimpan.' : 'Perjalanan tersimpan.');
    },
  });
}

export async function txForm(meta, ships, tx, defaultShipId) {
  const editing = !!tx;
  const initialShip = tx?.ship_id ?? defaultShipId ?? ships[0]?.id;
  const initialType = tx?.type || 'Pengeluaran';

  const tripOptions = async (shipId) => {
    const trips = shipId ? await api('GET', `/api/trips?ship_id=${shipId}`) : [];
    return [
      { value: '', label: 'Tidak terkait perjalanan tertentu' },
      ...trips.map((t) => ({ value: t.id, label: `${t.destination} (${t.departure_date})` })),
    ];
  };
  const initialTrips = await tripOptions(initialShip);

  return openForm({
    title: editing ? 'Ubah transaksi' : 'Tambah transaksi',
    submitLabel: editing ? 'Simpan perubahan' : 'Simpan transaksi',
    fields: [
      {
        name: 'ship_id', label: 'Kapal', type: 'select', required: true, full: true,
        options: ships.map((s) => ({ value: s.id, label: `${s.name} (${s.code})` })), value: initialShip,
      },
      { name: 'type', label: 'Jenis transaksi', type: 'select', required: true, options: opt(meta.tx_types), value: initialType },
      { name: 'category', label: 'Kategori', type: 'select', required: true, options: opt(meta.categories[initialType]), value: tx?.category },
      { name: 'amount', label: 'Nominal (Rp)', type: 'money', required: true, value: tx?.amount ?? '', check: (v) => (Number(v) > 0 ? '' : 'Nominal harus lebih dari 0.') },
      { name: 'date', label: 'Tanggal', type: 'date', required: true, value: tx?.date || todayStr() },
      { name: 'trip_id', label: 'Perjalanan terkait', type: 'select', full: true, options: initialTrips, value: tx?.trip_id ?? '', hint: 'Opsional. Hanya perjalanan milik kapal yang dipilih.' },
      { name: 'description', label: 'Keterangan', type: 'text', value: tx?.description, maxlength: 300, full: true },
    ],
    // Jenis -> kategori, Kapal -> perjalanan: pilihan menyesuaikan otomatis.
    onChange: async (name, form) => {
      if (name === 'type') form.setOptions('category', opt(meta.categories[form.get('type')]));
      if (name === 'ship_id') form.setOptions('trip_id', await tripOptions(form.get('ship_id')), '');
    },
    submit: async (v) => {
      const body = { ...v, trip_id: v.trip_id || null };
      if (editing) await api('PUT', `/api/transactions/${tx.id}`, body);
      else await api('POST', '/api/transactions', body);
      toast(editing ? 'Perubahan transaksi tersimpan.' : 'Transaksi tersimpan.');
    },
  });
}
