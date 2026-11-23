// validate.js - aturan validasi di sisi server.
// Setiap fungsi mengembalikan { value, errors }. Jika errors kosong, value siap disimpan.

export const SHIP_TYPES = ['Kapal Ikan', 'Kapal Pengangkut', 'Kapal Penumpang', 'Lainnya'];
export const SHIP_STATUSES = ['Aktif', 'Perawatan', 'Tidak Aktif'];
export const TRIP_STATUSES = ['Direncanakan', 'Berlangsung', 'Selesai'];
export const TX_TYPES = ['Pemasukan', 'Pengeluaran'];
export const CATEGORIES = {
  Pemasukan: ['Hasil penjualan ikan', 'Pendapatan perjalanan', 'Pemasukan lain'],
  Pengeluaran: ['BBM', 'Perbekalan', 'Perawatan', 'Es', 'Biaya operasional', 'Lain-lain'],
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDate(s) {
  if (typeof s !== 'string' || !DATE_RE.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

const text = (v) => (typeof v === 'string' ? v.trim() : v == null ? '' : String(v).trim());

export function validateShip(body = {}) {
  const errors = {};
  const name = text(body.name);
  const code = text(body.code).toUpperCase();
  const type = text(body.type);
  const status = text(body.status);
  const notes = text(body.notes);
  const capacity = Number(body.capacity);

  if (!name) errors.name = 'Nama kapal wajib diisi.';
  else if (name.length > 80) errors.name = 'Nama kapal maksimal 80 karakter.';

  if (!code) errors.code = 'Kode kapal wajib diisi.';
  else if (!/^[A-Z0-9-]{2,12}$/.test(code))
    errors.code = 'Kode kapal 2-12 karakter: huruf, angka, atau tanda minus.';

  if (!SHIP_TYPES.includes(type)) errors.type = 'Jenis kapal tidak valid.';

  if (body.capacity === '' || body.capacity == null || !Number.isFinite(capacity) || capacity <= 0)
    errors.capacity = 'Kapasitas harus berupa angka lebih dari 0.';
  else if (capacity > 100000) errors.capacity = 'Kapasitas terlalu besar.';

  if (!SHIP_STATUSES.includes(status)) errors.status = 'Status kapal tidak valid.';

  let year_built = null;
  if (body.year_built !== '' && body.year_built != null) {
    year_built = Number(body.year_built);
    if (!Number.isInteger(year_built) || year_built < 1950 || year_built > 2100)
      errors.year_built = 'Tahun pembuatan harus antara 1950 dan 2100.';
  }

  if (notes.length > 500) errors.notes = 'Catatan maksimal 500 karakter.';

  return { value: { name, code, type, capacity, status, year_built, notes }, errors };
}

export function validateTrip(body = {}) {
  const errors = {};
  const ship_id = Number(body.ship_id);
  const destination = text(body.destination);
  const departure_date = text(body.departure_date);
  const return_date = text(body.return_date) || null;
  const status = text(body.status);
  const notes = text(body.notes);

  if (!Number.isInteger(ship_id) || ship_id <= 0) errors.ship_id = 'Kapal wajib dipilih.';
  if (!destination) errors.destination = 'Tujuan/lokasi wajib diisi.';
  else if (destination.length > 100) errors.destination = 'Tujuan maksimal 100 karakter.';

  if (!isValidDate(departure_date))
    errors.departure_date = 'Tanggal berangkat tidak valid (format YYYY-MM-DD).';
  if (return_date !== null && !isValidDate(return_date))
    errors.return_date = 'Tanggal kembali tidak valid (format YYYY-MM-DD).';
  if (!errors.departure_date && !errors.return_date && return_date && return_date < departure_date)
    errors.return_date = 'Tanggal kembali tidak boleh sebelum tanggal berangkat.';

  if (!TRIP_STATUSES.includes(status)) errors.status = 'Status perjalanan tidak valid.';
  if (notes.length > 500) errors.notes = 'Catatan maksimal 500 karakter.';

  return { value: { ship_id, destination, departure_date, return_date, status, notes }, errors };
}

export function validateTransaction(body = {}) {
  const errors = {};
  const ship_id = Number(body.ship_id);
  const trip_id =
    body.trip_id === '' || body.trip_id == null || body.trip_id === 'null' ? null : Number(body.trip_id);
  const type = text(body.type);
  const category = text(body.category);
  const amount = Number(body.amount);
  const date = text(body.date);
  const description = text(body.description);

  if (!Number.isInteger(ship_id) || ship_id <= 0) errors.ship_id = 'Kapal wajib dipilih.';
  if (trip_id !== null && (!Number.isInteger(trip_id) || trip_id <= 0))
    errors.trip_id = 'Perjalanan tidak valid.';

  if (!TX_TYPES.includes(type)) errors.type = 'Jenis transaksi harus Pemasukan atau Pengeluaran.';
  else if (!CATEGORIES[type].includes(category))
    errors.category = 'Kategori tidak sesuai dengan jenis transaksi.';

  if (body.amount === '' || body.amount == null || !Number.isInteger(amount) || amount <= 0)
    errors.amount = 'Nominal harus berupa bilangan bulat rupiah lebih dari 0.';
  else if (amount > 100_000_000_000) errors.amount = 'Nominal terlalu besar.';

  if (!isValidDate(date)) errors.date = 'Tanggal tidak valid (format YYYY-MM-DD).';
  if (description.length > 300) errors.description = 'Keterangan maksimal 300 karakter.';

  return { value: { ship_id, trip_id, type, category, amount, date, description }, errors };
}
