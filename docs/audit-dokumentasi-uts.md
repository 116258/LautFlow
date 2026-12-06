# Catatan Audit Project LautFlow untuk UTS

**Tanggal audit:** 29 November 2026  
**Sumber pemeriksaan:** isi `LautFlow.zip`, kode pada `client/` dan `server/`, dokumentasi `docs/`, riwayat Git lokal, serta pengujian API yang dijalankan ulang.

## 1. Keputusan ruang lingkup

Project dipertahankan sebagai MVP UTS tanpa login. Implementasi saat ini adalah prototipe satu juragan pada satu instalasi lokal. Tidak ada autentikasi, akun Admin Pencatatan, atau pembagian hak akses. Fitur tersebut tidak boleh ditulis sebagai fitur yang sudah selesai.

## 2. Fitur yang benar-benar ada pada project

1. Dashboard ringkasan seluruh armada dan filter per kapal.
2. CRUD data kapal.
3. Halaman detail kapal.
4. CRUD perjalanan dan filter status/kapal.
5. CRUD transaksi pemasukan dan pengeluaran serta filter kapal, jenis, dan tanggal.
6. Ringkasan pemasukan, pengeluaran, dan hasil bersih yang dihitung dari transaksi.
7. Data demo yang dapat dimuat ulang.
8. Validasi input di klien dan server serta penyimpanan SQLite.

## 3. Teknologi aktual

| Lapisan | Implementasi aktual |
|---|---|
| Frontend | HTML, CSS, JavaScript ES modules tanpa framework |
| Backend | Node.js dengan modul `http` bawaan dan REST API JSON |
| Database | SQLite melalui modul bawaan `node:sqlite` |
| Pengujian API | `node:test` |
| Pengujian UI | Playwright melalui skrip opsional `tools/ui-check.mjs` |
| Version control | Git lokal |

Catatan: jangan menyebut project ini sudah menggunakan React, Vite, atau Express. README dan desain sistem menjelaskan alasan pemilihan alternatif tanpa dependensi serta kemungkinan migrasi di tahap lanjutan.

## 4. Model data aktual

Database memiliki empat tabel: `owners`, `ships`, `trips`, dan `transactions`.

- Satu baris pemilik demo pada `owners` menjadi induk beberapa kapal.
- `ships.owner_id` menghubungkan kapal ke pemilik.
- `trips.ship_id` menghubungkan perjalanan ke kapal.
- `transactions.ship_id` menghubungkan transaksi ke kapal.
- `transactions.trip_id` bersifat opsional; jika diisi, server memvalidasi bahwa perjalanan tersebut milik kapal yang sama.
- Jenis transaksi dibatasi menjadi `Pemasukan` atau `Pengeluaran`; nominal harus lebih dari nol.
- Hasil bersih dihitung, bukan disimpan sebagai kolom transaksi.

## 5. Status backlog

Ada 12 user story pada `docs/product-backlog.md`:

- US-01 sampai US-09: selesai menurut cakupan MVP dan bukti pengujian.
- US-10 login, US-11 ekspor PDF/Excel, US-12 akun pengelola: backlog lanjutan, belum diimplementasikan.

## 6. Hasil verifikasi pengujian

| Pengujian | Bukti | Status audit |
|---|---|---|
| API otomatis | `docs/bukti/hasil-npm-test-audit-2026-11-29.txt` | Dijalankan ulang 29 Nov 2026: 10 lulus, 0 gagal, Node.js v22.16.0 |
| Antarmuka otomatis | `docs/bukti/hasil-ui-check.txt` | Log 23 Nov 2026: 28 lulus, 0 gagal; tidak dijalankan ulang pada audit 29 Nov |

Jangan menyatakan pengujian UI telah dijalankan ulang pada 29 November. Pengujian pengguna sungguhan, pengujian lintas browser, keamanan lanjutan, dan pengujian beban belum tersedia.

## 7. Kondisi Git

- Branch lokal: `main`, `development`, `feature/database-api`, `feature/frontend`, `feature/testing-evidence`, `docs/dokumentasi`.
- Terdapat enam commit non-merge pada riwayat yang diperiksa.
- Belum ada remote GitHub/GitLab yang terkonfigurasi.
- Catatan `docs/git-workflow.md` menyatakan riwayat commit disusun per lapisan setelah kode selesai, bukan log kerja harian.

## 8. Bagian laporan yang masih perlu dikonfirmasi mahasiswa

- Nama/nomor kelompok, jika diwajibkan untuk laporan individu.
- Nama dosen pengampu.
- Tautan repository remote, setelah repository dibuat dan di-push. Saat audit ini belum tersedia.
- Konfirmasi bahwa uraian kontribusi individu pada A3 sesuai dengan pekerjaan yang benar-benar dilakukan mahasiswa.

## 9. Rekomendasi sebelum pengumpulan

1. Jalankan aplikasi di laptop sendiri menggunakan instruksi README dan ambil screenshot terbaru.
2. Jika memungkinkan, jalankan ulang `node tools/ui-check.mjs` pada lingkungan lokal yang memiliki Playwright dan Chrome.
3. Buat repository remote bila diwajibkan dosen, lalu isi tautannya di A2.
4. Lengkapi nama dosen dan kelompok; jangan mengarang data yang belum diketahui.
5. Pastikan seluruh screenshot menggunakan data demo dan tidak memuat data usaha atau data pribadi nyata.
