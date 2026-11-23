// seed.js - mengisi database dengan DATA DEMO (bukan data nyata).
// Dipakai oleh `npm run seed` dan endpoint POST /api/demo/reset.

import { inTransaction } from './db.js';

const SHIPS = [
  { name: 'KM. Dewi Samudra', code: 'DS-01', type: 'Kapal Ikan', capacity: 45, status: 'Aktif', year_built: 2016, notes: 'Kapal utama, rute Laut Jawa dan Natuna.' },
  { name: 'KM. ATM Bersama', code: 'ATM-02', type: 'Kapal Ikan', capacity: 60, status: 'Aktif', year_built: 2019, notes: 'Kapasitas palka terbesar di armada ikan.' },
  { name: 'KM. Bintang Laut', code: 'BL-03', type: 'Kapal Pengangkut', capacity: 120, status: 'Aktif', year_built: 2012, notes: 'Mengangkut barang antarpulau.' },
  { name: 'KM. Mina Jaya', code: 'MJ-04', type: 'Kapal Ikan', capacity: 30, status: 'Perawatan', year_built: 2008, notes: 'Sedang overhaul mesin.' },
];

// Satu baris = satu perjalanan beserta angka rupiah untuk transaksinya.
// income: pemasukan saat kembali; bbm/es/supplies/ops: pengeluaran saat berangkat.
const TRIPS = [
  // KM. Dewi Samudra
  { ship: 0, dest: 'Laut Jawa Utara', dep: '2026-06-03', ret: '2026-06-12', status: 'Selesai', income: 78_500_000, bbm: 21_000_000, es: 3_500_000, supplies: 6_200_000 },
  { ship: 0, dest: 'Selat Karimata', dep: '2026-07-05', ret: '2026-07-16', status: 'Selesai', income: 92_000_000, bbm: 24_500_000, es: 4_000_000, supplies: 7_000_000 },
  { ship: 0, dest: 'Laut Natuna', dep: '2026-08-20', ret: '2026-09-01', status: 'Selesai', income: 110_000_000, bbm: 28_000_000, es: 4_800_000, supplies: 8_500_000 },
  { ship: 0, dest: 'Perairan Masalembo', dep: '2026-10-06', ret: '2026-10-15', status: 'Selesai', income: 64_000_000, bbm: 20_000_000, es: 3_300_000, supplies: 5_800_000 },
  { ship: 0, dest: 'Laut Jawa Timur', dep: '2026-11-17', ret: null, status: 'Berlangsung', income: 0, bbm: 19_000_000, es: 3_000_000, supplies: 5_500_000 },
  // KM. ATM Bersama
  { ship: 1, dest: 'Selat Makassar', dep: '2026-06-10', ret: '2026-06-22', status: 'Selesai', income: 135_000_000, bbm: 33_000_000, es: 5_500_000, supplies: 9_000_000 },
  { ship: 1, dest: 'Laut Banda', dep: '2026-08-02', ret: '2026-08-17', status: 'Selesai', income: 148_000_000, bbm: 38_000_000, es: 6_000_000, supplies: 10_200_000 },
  { ship: 1, dest: 'Laut Flores', dep: '2026-09-25', ret: '2026-10-05', status: 'Selesai', income: 99_000_000, bbm: 27_000_000, es: 4_500_000, supplies: 7_600_000 },
  { ship: 1, dest: 'Laut Arafura', dep: '2026-11-28', ret: null, status: 'Direncanakan', income: 0, bbm: 0, es: 0, supplies: 0 },
  // KM. Bintang Laut (pengangkut: tanpa es, ada biaya operasional)
  { ship: 2, dest: 'Semarang - Banjarmasin', dep: '2026-06-15', ret: '2026-06-20', status: 'Selesai', income: 58_000_000, bbm: 18_000_000, supplies: 3_000_000, ops: 4_500_000 },
  { ship: 2, dest: 'Tegal - Pontianak', dep: '2026-07-22', ret: '2026-07-29', status: 'Selesai', income: 71_000_000, bbm: 22_000_000, supplies: 3_800_000, ops: 5_200_000 },
  { ship: 2, dest: 'Semarang - Makassar', dep: '2026-09-08', ret: '2026-09-16', status: 'Selesai', income: 83_000_000, bbm: 26_000_000, supplies: 4_200_000, ops: 6_000_000 },
  { ship: 2, dest: 'Tegal - Balikpapan', dep: '2026-10-20', ret: '2026-10-27', status: 'Selesai', income: 66_000_000, bbm: 21_000_000, supplies: 3_500_000, ops: 4_800_000 },
  { ship: 2, dest: 'Semarang - Kumai', dep: '2026-12-01', ret: null, status: 'Direncanakan', income: 0, bbm: 0, supplies: 0, ops: 0 },
  // KM. Mina Jaya (hasil kecil, sempat rugi)
  { ship: 3, dest: 'Laut Jawa Tengah', dep: '2026-06-05', ret: '2026-06-11', status: 'Selesai', income: 28_000_000, bbm: 14_000_000, es: 2_500_000, supplies: 4_500_000 },
  { ship: 3, dest: 'Perairan Karimunjawa', dep: '2026-07-14', ret: '2026-07-18', status: 'Selesai', income: 17_000_000, bbm: 13_000_000, es: 2_200_000, supplies: 4_000_000 },
];

// Transaksi yang tidak terkait perjalanan tertentu (mis. perawatan).
const EXTRA = [
  { ship: 0, date: '2026-08-10', category: 'Perawatan', amount: 12_500_000, description: 'Servis mesin dan ganti oli' },
  { ship: 1, date: '2026-07-12', category: 'Perawatan', amount: 8_400_000, description: 'Perbaikan jaring dan winch' },
  { ship: 3, date: '2026-09-02', category: 'Perawatan', amount: 35_000_000, description: 'Overhaul mesin utama' },
  { ship: 3, date: '2026-10-10', category: 'Perawatan', amount: 9_500_000, description: 'Pengecatan lambung' },
];

export function seedDemo(db) {
  inTransaction(db, () => {
    // Hapus data lama; urutan mengikuti relasi (anak dulu).
    db.exec('DELETE FROM transactions; DELETE FROM trips; DELETE FROM ships;');
    db.exec("DELETE FROM sqlite_sequence WHERE name IN ('transactions','trips','ships')");

    const owner = db.prepare('SELECT id FROM owners ORDER BY id LIMIT 1').get();
    const addShip = db.prepare(
      'INSERT INTO ships (owner_id, name, code, type, capacity, status, year_built, notes) VALUES (?,?,?,?,?,?,?,?)'
    );
    const addTrip = db.prepare(
      'INSERT INTO trips (ship_id, destination, departure_date, return_date, status, notes) VALUES (?,?,?,?,?,?)'
    );
    const addTx = db.prepare(
      'INSERT INTO transactions (ship_id, trip_id, type, category, amount, date, description) VALUES (?,?,?,?,?,?,?)'
    );

    const shipIds = SHIPS.map((s) =>
      Number(addShip.run(owner.id, s.name, s.code, s.type, s.capacity, s.status, s.year_built, s.notes).lastInsertRowid)
    );

    for (const t of TRIPS) {
      const shipId = shipIds[t.ship];
      const tripId = Number(
        addTrip.run(shipId, t.dest, t.dep, t.ret, t.status, 'Data demo').lastInsertRowid
      );
      const incomeCat = SHIPS[t.ship].type === 'Kapal Ikan' ? 'Hasil penjualan ikan' : 'Pendapatan perjalanan';
      if (t.income) addTx.run(shipId, tripId, 'Pemasukan', incomeCat, t.income, t.ret, `${incomeCat} - ${t.dest}`);
      if (t.bbm) addTx.run(shipId, tripId, 'Pengeluaran', 'BBM', t.bbm, t.dep, `Solar - ${t.dest}`);
      if (t.es) addTx.run(shipId, tripId, 'Pengeluaran', 'Es', t.es, t.dep, `Es balok - ${t.dest}`);
      if (t.supplies) addTx.run(shipId, tripId, 'Pengeluaran', 'Perbekalan', t.supplies, t.dep, `Perbekalan ABK - ${t.dest}`);
      if (t.ops) addTx.run(shipId, tripId, 'Pengeluaran', 'Biaya operasional', t.ops, t.dep, `Pelabuhan dan administrasi - ${t.dest}`);
    }

    for (const e of EXTRA) {
      addTx.run(shipIds[e.ship], null, 'Pengeluaran', e.category, e.amount, e.date, e.description);
    }
  });
}
