# LautFlow — Prototipe Manajemen Usaha Kapal

LautFlow adalah prototipe website akademik untuk membantu juragan mengelola armada kapal, perjalanan, dan transaksi usaha dalam satu dashboard. Seluruh data contoh adalah simulasi.

## Fitur yang tersedia
- Dashboard ringkasan armada, perjalanan, pemasukan, pengeluaran, hasil bersih, dan kapal aktif.
- CRUD kapal (tambah, lihat detail, edit, hapus).
- CRUD perjalanan (tambah, edit, hapus) dengan tanggal, tujuan, status, dan kapal terkait.
- CRUD transaksi (tambah, edit, hapus) untuk pemasukan/pengeluaran, kategori, nominal, tanggal, dan kapal.
- Filter perjalanan dan transaksi berdasarkan kapal; filter transaksi berdasarkan jenis.
- Detail kapal menampilkan ringkasan keuangan dan jumlah perjalanan.
- Penyimpanan browser menggunakan `localStorage`; data bertahan saat halaman ditutup/dibuka kembali pada browser yang sama.
- Tampilan responsive desktop/mobile.

## Teknologi
HTML, CSS, JavaScript vanilla, dan browser `localStorage`. Versi ini **belum memakai server backend, REST API, atau database SQLite**. Data tersimpan pada perangkat/browser lokal dan tidak sinkron antarperangkat.

## Cara menjalankan (Windows)
1. Ekstrak folder `LautFlow`.
2. Buka `index.html` menggunakan Chrome atau Edge. Tidak perlu instalasi dependency.
3. Navigasi sidebar untuk Dashboard, Data Kapal, Perjalanan, dan Transaksi.
4. Gunakan tombol tambah, edit, detail, dan hapus untuk mengelola data.

## Data demo
Data demo dimuat saat storage LautFlow belum pernah diisi. Kapal, trip, dan transaksi merupakan data dummy. Tombol hapus kapal menghapus perjalanan dan transaksi terkait agar data tidak menjadi orphan.


## Struktur folder
- `index.html` — struktur halaman dan form modal.
- `style.css` — styling dan responsive layout.
- `app.js` — logika CRUD, kalkulasi, filter, dan localStorage.
- `docs/` — kebutuhan, backlog, rancangan, pengujian, dan catatan kontribusi.
- `screenshots/` — bukti screenshot aplikasi.

## Batasan dan rencana teknis
- Prototipe akademik, belum untuk transaksi bisnis nyata.
- Belum ada autentikasi, backend, REST API, SQLite, kontrol akses, atau deployment online.
- Semua angka berasal dari transaksi simulasi dan hasil agregasi browser.
- Penyimpanan localStorage terbatas pada browser/perangkat yang sama; jangan hapus storage browser jika ingin mempertahankan data.
- Lanjutannya adalah migrasi ke frontend/backend/database terpisah, validasi API, autentikasi, dan pengujian otomatis.
