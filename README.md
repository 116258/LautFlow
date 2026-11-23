# LautFlow

**Pengembangan Sistem Informasi Manajemen Usaha Kapal Berbasis Web**
Tugas individu RPL-2, Politeknik Purbaya, Tahun Akademik 2026/2027.

> Prototipe akademik. Semua data di dalam aplikasi adalah **data demo**, bukan data usaha nyata.

## Deskripsi

LautFlow membantu juragan (pemilik usaha kapal) mengelola beberapa kapal dalam satu akun (*fleet management*). Tiap kapal memiliki perjalanan dan transaksi sendiri sehingga data tidak tercampur, sedangkan dashboard menampilkan ringkasan seluruh armada.

## Tujuan

1. Menyatukan pencatatan armada, perjalanan, dan keuangan usaha kapal dalam satu website.
2. Menghitung pemasukan, pengeluaran, dan hasil bersih otomatis dari transaksi.
3. Membandingkan hasil antar kapal.

## Fitur (semua berfungsi dan sudah diuji)

- Dashboard armada: total kapal, perjalanan, pemasukan, pengeluaran, laba bersih, grafik bulanan, perbandingan armada, perjalanan dan transaksi terbaru, filter per kapal.
- CRUD kapal dengan validasi (nama, kode unik, jenis, kapasitas, status, tahun, catatan).
- Detail kapal dengan riwayat perjalanan dan transaksi milik kapal itu saja.
- CRUD perjalanan (Direncanakan, Berlangsung, Selesai), filter kapal dan status.
- CRUD transaksi pemasukan/pengeluaran, filter kapal, jenis, dan tanggal, dengan ringkasan yang selalu cocok dengan baris yang tampil.
- Validasi di klien dan di server; data tersimpan di SQLite; tampilan responsif.
- Data demo (4 kapal, 16 perjalanan, 59 transaksi) yang dapat dimuat ulang.

## Teknologi

| Bagian | Teknologi |
|---|---|
| Frontend | HTML, CSS, JavaScript (ES modules), tanpa framework |
| Backend | Node.js (modul `http` bawaan), REST API JSON |
| Database | SQLite (modul bawaan `node:sqlite`) |
| Pengujian | `node:test` (API), Playwright (antarmuka, opsional) |
| Version control | Git |

**Catatan:** stack yang diminta adalah React + Vite dan Express. Lingkungan pengerjaan tidak bisa memasang paket npm, sehingga dipakai alternatif tanpa dependensi. Alasan dan rencana migrasi ada di `docs/desain-sistem.md`.

## Struktur folder

```
LautFlow/
├── client/              Frontend (index.html, css/, js/)
├── server/              Backend: index.js (API), db.js, validate.js, seed.js, api.test.js
├── tools/ui-check.mjs   Uji antarmuka otomatis + pembuat screenshot (opsional)
├── docs/                Dokumentasi (analisis, backlog, desain, API, pengujian, Git) + bukti/
├── screenshots/         Screenshot aplikasi
├── package.json
└── README.md
```

## Cara menjalankan (Windows)

Prasyarat: **Node.js 22.13 atau lebih baru** (cek dengan `node -v`; unduh dari nodejs.org jika lebih lama). Tidak perlu `npm install`.

```powershell
cd LautFlow
npm start
```

Buka **http://localhost:3000**. Hentikan dengan `Ctrl+C`.

- Frontend dan backend berjalan dalam satu perintah (server menyajikan folder `client/`).
- Database dibuat otomatis di `server/data/lautflow.db` pada start pertama, lalu diisi data demo.
- Port lain: `$env:PORT=3001; npm start`.

### Data demo

- Dari aplikasi: klik **Muat ulang data demo** di sidebar (semua data diganti data demo).
- Dari terminal: `npm run seed`.
- Mulai dari nol: hentikan server, hapus folder `server/data/`, jalankan `npm start`.

## Endpoint API (ringkas)

`GET /api/meta`, `GET /api/summary?ship_id=`, `POST /api/demo/reset`
`GET|POST /api/ships`, `GET|PUT|DELETE /api/ships/:id`
`GET|POST /api/trips`, `GET|PUT|DELETE /api/trips/:id`
`GET|POST /api/transactions`, `GET|PUT|DELETE /api/transactions/:id`

Detail lengkap: [`docs/api.md`](docs/api.md).

## Pengujian

```powershell
npm test                      # uji API otomatis (10 uji)
node tools/ui-check.mjs       # uji antarmuka (butuh Playwright dan Chrome, opsional)
```

Hasil dan tabel pengujian: [`docs/testing.md`](docs/testing.md).

## Status fitur

| Fitur | Status |
|---|---|
| Dashboard, kapal, detail kapal, perjalanan, transaksi, filter, ringkasan keuangan | Selesai dan diuji |
| Data demo dan reset | Selesai dan diuji |
| Login, multi-role, ekspor PDF/Excel | Belum (di luar MVP) |

## Batasan

- Satu akun juragan tanpa login; tidak untuk dipakai multi-pengguna.
- Nominal dalam rupiah bulat; tanpa mata uang lain.
- Belum diuji di Windows pengguna, peramban selain Chromium, dan oleh pengguna sungguhan.
- `node:sqlite` masih berstatus eksperimental di Node.js 22 (muncul peringatan di terminal; tidak memengaruhi fungsi).
- Bukan sistem resmi usaha kapal mana pun.

## Dokumentasi

[`docs/analisis-kebutuhan.md`](docs/analisis-kebutuhan.md), [`docs/product-backlog.md`](docs/product-backlog.md), [`docs/desain-sistem.md`](docs/desain-sistem.md), [`docs/api.md`](docs/api.md), [`docs/testing.md`](docs/testing.md), [`docs/git-workflow.md`](docs/git-workflow.md)
