# Desain Sistem LautFlow

Konsep inti: **satu juragan → banyak kapal → setiap kapal memiliki perjalanan dan transaksi masing-masing.**

## 1. Arsitektur aplikasi

Aplikasi terdiri atas tiga lapisan dalam satu proyek.

```mermaid
flowchart LR
  B["Browser<br/>client/ (HTML, CSS, JavaScript)"] -- "HTTP JSON (REST /api/...)" --> S["Server Node.js<br/>server/index.js"]
  S -- "validasi<br/>server/validate.js" --> S
  S -- "SQL (node:sqlite)" --> D[("SQLite<br/>server/data/lautflow.db")]
  S -- "berkas statis" --> B
```

| Lapisan | Teknologi | Berkas |
|---|---|---|
| Frontend | HTML, CSS, JavaScript modul (ES modules), grafik SVG buatan sendiri | `client/` |
| Backend/API | Node.js, modul `http` bawaan, REST JSON | `server/index.js`, `server/validate.js` |
| Database | SQLite lewat modul bawaan `node:sqlite` | `server/db.js`, `server/seed.js` |

**Keputusan teknis (alasan):** stack yang diminta adalah React + Vite, Express, SQLite. Lingkungan pengerjaan tidak dapat memasang paket npm (akses jaringan untuk instalasi paket dinonaktifkan), sehingga dipakai alternatif paling sederhana yang tetap fungsional: server memakai modul `http` Node.js, database memakai `node:sqlite` (tersedia di Node.js 22.13+), dan frontend memakai JavaScript modul tanpa framework. Keuntungannya, proyek berjalan tanpa `npm install`. Konsep arsitektur (SPA + REST API + SQLite) tetap sama, sehingga frontend dapat dimigrasikan ke React dan server ke Express pada tahap lanjutan.

## 2. Alur penggunaan

```mermaid
flowchart TD
  A[Buka LautFlow] --> B[Dashboard armada]
  B --> C{Pilih tampilan}
  C -->|Seluruh armada| B
  C -->|Satu kapal| B2[Ringkasan satu kapal]
  B --> D[Menu Kapal]
  D --> E[Tambah / ubah / hapus kapal]
  D --> F[Detail kapal]
  F --> G[Tambah perjalanan]
  F --> H[Tambah transaksi]
  B --> I[Menu Perjalanan: daftar + filter]
  B --> J[Menu Transaksi: daftar + filter + ringkasan]
  G --> B
  H --> B
```

## 3. Struktur navigasi

| Alamat (hash) | Halaman |
|---|---|
| `#/` | Dashboard |
| `#/kapal` | Daftar kapal (tambah, ubah, hapus) |
| `#/kapal/:id` | Detail kapal |
| `#/perjalanan` | Daftar perjalanan (filter kapal, status) |
| `#/transaksi` | Daftar transaksi (filter kapal, jenis, tanggal) |

## 4. Relasi data dan ERD

```mermaid
erDiagram
  OWNERS ||--o{ SHIPS : memiliki
  SHIPS ||--o{ TRIPS : melakukan
  SHIPS ||--o{ TRANSACTIONS : mencatat
  TRIPS |o--o{ TRANSACTIONS : "terkait (opsional)"

  OWNERS {
    int id PK
    text name
    text business_name
  }
  SHIPS {
    int id PK
    int owner_id FK
    text name
    text code UK
    text type
    real capacity
    text status
    int year_built
    text notes
  }
  TRIPS {
    int id PK
    int ship_id FK
    text destination
    text departure_date
    text return_date
    text status
    text notes
  }
  TRANSACTIONS {
    int id PK
    int ship_id FK
    int trip_id FK
    text type
    text category
    int amount
    text date
    text description
  }
```

Aturan integritas yang dijaga agar data kapal A tidak tercampur dengan kapal B:

1. `trips.ship_id` dan `transactions.ship_id` wajib terisi dan merujuk kapal yang ada (foreign key aktif).
2. Transaksi yang memiliki `trip_id` hanya diterima jika perjalanan itu milik `ship_id` yang sama (dicek di server).
3. Kapal pada sebuah perjalanan tidak dapat dipindah ke kapal lain (karena akan membuat transaksi terkait tidak konsisten).
4. Hapus kapal → perjalanan dan transaksinya ikut terhapus (`ON DELETE CASCADE`). Hapus perjalanan → transaksi tetap ada, tautan perjalanannya dikosongkan (`ON DELETE SET NULL`).
5. `amount > 0` (CHECK), `type` hanya `Pemasukan` atau `Pengeluaran` (CHECK), `ships.code` unik.

## 5. Struktur database

Lihat `server/db.js` (konstanta `SCHEMA`) untuk DDL lengkap. Ringkasan tabel pada ERD di atas. Hasil bersih tidak disimpan, melainkan **dihitung** dari transaksi: `SUM(Pemasukan) − SUM(Pengeluaran)`, supaya angka selalu konsisten dengan data.

## 6. Modul

| Modul | Tanggung jawab |
|---|---|
| `server/db.js` | Membuka SQLite, membuat skema, membuat akun juragan demo, pembantu transaksi database |
| `server/validate.js` | Aturan validasi kapal, perjalanan, transaksi, dan daftar nilai yang diizinkan |
| `server/index.js` | Rute REST, penanganan galat, penyajian berkas frontend |
| `server/seed.js`, `seed-cli.js` | Data demo dan perintah `npm run seed` |
| `client/js/api.js` | Pembungkus `fetch` ke API |
| `client/js/app.js` | Router hash dan kerangka halaman |
| `client/js/pages.js` | Dashboard, kapal, detail, perjalanan, transaksi |
| `client/js/forms.js`, `ui.js` | Form modal, validasi klien, toast, dialog konfirmasi, format rupiah/tanggal |
| `client/js/charts.js` | Grafik batang bulanan dan perbandingan armada (SVG/HTML) |

## 7. Batasan desain MVP

Satu akun juragan tanpa login (`owners` berisi satu baris). Struktur `owner_id` pada `ships` sudah disiapkan agar autentikasi multi-akun dapat ditambahkan kemudian.
