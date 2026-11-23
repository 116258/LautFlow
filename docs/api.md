# Dokumentasi REST API LautFlow

Basis alamat lokal: `http://localhost:3000`. Semua isi permintaan dan respons berformat JSON.
Dokumen ini sesuai dengan `server/index.js`.

## Format galat

```json
{ "error": "Data kapal tidak valid.", "details": { "name": "Nama kapal wajib diisi." } }
```

| Kode | Arti |
|---|---|
| 400 | Validasi gagal atau parameter/JSON tidak valid (`details` berisi pesan per kolom) |
| 404 | Data atau endpoint tidak ditemukan |
| 405 | Metode tidak diizinkan |
| 409 | Kode kapal sudah dipakai |
| 413 | Isi permintaan lebih dari 100 KB |
| 500 | Galat server |

## Meta dan ringkasan

| Metode | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/meta` | Daftar nilai yang diizinkan: jenis kapal, status kapal, status perjalanan, jenis transaksi, kategori |
| GET | `/api/summary` | Ringkasan seluruh armada. Parameter opsional `ship_id` untuk satu kapal. Berisi `ship_count`, `trip_count`, `income`, `expense`, `net`, `monthly` (6 bulan terakhir), `by_ship`, `recent_trips`, `recent_transactions` |
| POST | `/api/demo/reset` | Menghapus data lalu memuat ulang data demo |

## Kapal

| Metode | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/ships` | Semua kapal beserta `trip_count`, `income`, `expense`, `net` |
| POST | `/api/ships` | Tambah kapal. Respons 201 |
| GET | `/api/ships/:id` | Detail kapal + `trips` dan `transactions` milik kapal itu |
| PUT | `/api/ships/:id` | Ubah kapal |
| DELETE | `/api/ships/:id` | Hapus kapal (perjalanan dan transaksinya ikut terhapus) |

Isi permintaan kapal:

```json
{ "name": "KM. Contoh", "code": "CT-05", "type": "Kapal Ikan", "capacity": 40,
  "status": "Aktif", "year_built": 2021, "notes": "" }
```

Aturan: `name` wajib (maks. 80), `code` wajib, 2–12 karakter huruf/angka/minus dan unik (otomatis huruf besar), `type` ∈ {Kapal Ikan, Kapal Pengangkut, Kapal Penumpang, Lainnya}, `capacity` > 0, `status` ∈ {Aktif, Perawatan, Tidak Aktif}, `year_built` opsional 1950–2100, `notes` maks. 500.

## Perjalanan

| Metode | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/trips` | Daftar perjalanan. Filter opsional: `ship_id`, `status` |
| GET | `/api/trips/:id` | Satu perjalanan |
| POST | `/api/trips` | Tambah. Respons 201 |
| PUT | `/api/trips/:id` | Ubah. `ship_id` tidak boleh berbeda dari kapal semula |
| DELETE | `/api/trips/:id` | Hapus (transaksi terkait tetap ada, `trip_id` menjadi null) |

```json
{ "ship_id": 1, "destination": "Laut Natuna", "departure_date": "2026-12-10",
  "return_date": "2026-12-20", "status": "Direncanakan", "notes": "" }
```

Aturan: `destination` wajib (maks. 100), tanggal berformat `YYYY-MM-DD`, `return_date` opsional dan tidak boleh sebelum `departure_date`, `status` ∈ {Direncanakan, Berlangsung, Selesai}.

## Transaksi

| Metode | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/transactions` | Filter opsional: `ship_id`, `trip_id`, `type`, `from`, `to`. Respons `{ items, totals: { income, expense, net } }`, totals dihitung dari baris yang sama dengan `items` |
| GET | `/api/transactions/:id` | Satu transaksi |
| POST | `/api/transactions` | Tambah. Respons 201 |
| PUT | `/api/transactions/:id` | Ubah |
| DELETE | `/api/transactions/:id` | Hapus |

```json
{ "ship_id": 1, "trip_id": null, "type": "Pengeluaran", "category": "BBM",
  "amount": 5000000, "date": "2026-11-20", "description": "Solar" }
```

Aturan: `type` ∈ {Pemasukan, Pengeluaran}. Kategori Pemasukan: Hasil penjualan ikan, Pendapatan perjalanan, Pemasukan lain. Kategori Pengeluaran: BBM, Perbekalan, Perawatan, Es, Biaya operasional, Lain-lain. `amount` bilangan bulat > 0. Jika `trip_id` diisi, perjalanan harus milik `ship_id` yang sama.

## Contoh

```bash
curl http://localhost:3000/api/summary
curl "http://localhost:3000/api/transactions?ship_id=1&type=Pengeluaran"
curl -X POST http://localhost:3000/api/ships -H "Content-Type: application/json" \
  -d '{"name":"KM. Contoh","code":"CT-05","type":"Kapal Ikan","capacity":40,"status":"Aktif"}'
```
