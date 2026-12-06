# A1. Sampul laporan UTS

**LAPORAN PROGRES INDIVIDU RPL-2 SAMPAI UTS**

| | |
|---|---|
| Judul proyek | : Pengembangan Sistem Informasi Manajemen Usaha Kapal Berbasis Web (LautFlow) |
| Nama mahasiswa | : Dwi Sekar Arum |
| NIM | : 2502001 |
| Kelas | : 3A |
| Peran/tanggung jawab utama | : Pengembangan aplikasi dan perancangan sistem LautFlow |
| Tim/kelompok | : Belum diisi (konfirmasi kepada dosen/petunjuk kelas) |
| Dosen pengampu | : Belum diisi |

Politeknik Purbaya — Tahun Akademik 2026/2027



---

# A2. Identitas proyek dan repositori

| Komponen | Isian |
|---|---|
| Nama aplikasi | LautFlow |
| Masalah RPL yang dibantu aplikasi | Pengelolaan usaha kapal masih banyak memakai buku catatan, nota, kalkulator, atau spreadsheet terpisah. Akibatnya pengeluaran tiap perjalanan sulit direkap, modal dan biaya sulit dipantau, hasil antar kapal sulit dibandingkan, catatan berisiko hilang atau salah hitung, dan pemilik yang punya beberapa kapal sulit memantau seluruh armadanya. LautFlow menyatukan pengelolaan armada dan catatan keuangan dalam satu website dengan konsep multi-kapal (*fleet management*). |
| Pengguna sasaran | Pengguna utama (fokus MVP): juragan/pemilik usaha kapal yang memiliki beberapa kapal dan ingin mengelolanya dalam satu akun. Data tiap kapal (perjalanan, pemasukan, pengeluaran) terpisah, dan dashboard menampilkan ringkasan seluruh armada. Calon pengguna pendukung: pengelola atau orang kepercayaan juragan (belum dibuat pada MVP). |
| Repositori GitHub/GitLab | Belum tersedia. Repositori Git lokal sudah dibuat (6 commit non-merge, 6 branch), tetapi belum diunggah ke GitHub/GitLab. |
| Branch yang dikerjakan | Lokal: `main`, `development`, `feature/database-api`, `feature/frontend`, `feature/testing-evidence`, `docs/dokumentasi` |
| Board/backlog | `docs/product-backlog.md` (12 user story: US-01 sampai US-09 selesai; US-10 sampai US-12 backlog lanjutan). Board GitHub Projects/Trello belum dibuat. |
| URL demo atau screenshot folder | Belum ada URL demo (tidak dipublikasikan). Screenshot: folder `screenshots/` (14 gambar). Aplikasi berjalan lokal di http://localhost:3000. |
| Tanggal laporan | 29 November 2026 |

---

# A3. Ringkasan progres individu

Sampai UTS, pekerjaan proyek LautFlow mencakup analisis kebutuhan, penyusunan 12 user story, desain arsitektur dan ERD, serta implementasi MVP untuk pengelolaan armada kapal. Fitur yang telah dibuat meliputi dashboard armada, CRUD kapal, detail kapal, CRUD perjalanan, CRUD transaksi pemasukan dan pengeluaran, filter, serta ringkasan keuangan. Backend menyediakan REST API menggunakan modul `http` bawaan Node.js dan validasi server; data disimpan pada SQLite dengan relasi foreign key. Frontend dibuat menggunakan HTML, CSS, dan JavaScript ES modules tanpa framework. Data demo dapat dimuat ulang. Pada audit 29 November 2026, pengujian API dijalankan ulang menggunakan Node.js v22.16.0 dan menghasilkan 10 skenario lulus serta 0 gagal. Bukti uji antarmuka yang tersedia berasal dari 23 November 2026 dan mencatat 28 pemeriksaan lulus; uji antarmuka belum dijalankan ulang pada audit ini. Repositori Git lokal memiliki enam branch dan enam commit non-merge, tetapi belum memiliki remote GitHub/GitLab. Fitur login, multi-role, ekspor PDF/Excel, deployment produksi, dan UAT belum termasuk MVP.

*(Jumlah kata: ± 150)*

## Tabel progres A3

| Aspek | Target pribadi | Realisasi | Status | Bukti |
|---|---|---|---|---|
| Analisis kebutuhan/fitur | Menentukan masalah, pengguna, fitur MVP, FR/NFR, dan 12 user story | 12 user story disusun; US-01 sampai US-09 diimplementasikan, US-10 sampai US-12 ditunda ke backlog lanjutan | Selesai | `docs/analisis-kebutuhan.md`, `docs/product-backlog.md` |
| Frontend UI | Dashboard, daftar dan detail kapal, perjalanan, transaksi, form, responsif | Kelima halaman, form modal dengan validasi, grafik, dan filter berfungsi; tanpa framework (bukan React) | Selesai | `client/`, `screenshots/01` sampai `12`; 28 pemeriksaan UI lulus (`docs/bukti/hasil-ui-check.txt`) |
| Backend/API | REST API kapal, perjalanan, transaksi dengan validasi dan penanganan galat | 18 endpoint berfungsi (Node.js `http`, bukan Express); validasi dan kode galat 400/404/409 | Selesai | `server/index.js`, `server/validate.js`, `docs/api.md` |
| Database/CRUD | Skema SQLite berelasi dan CRUD ketiga entitas | Tabel owners, ships, trips, transactions dengan foreign key; CRUD kapal, perjalanan, transaksi; data tersimpan setelah restart; data demo 4 kapal, 16 perjalanan, 59 transaksi | Selesai | `server/db.js`, `server/seed.js`, `docs/desain-sistem.md` (ERD), uji UTS-18 |
| Git/kolaborasi | Repositori, branch kerja, commit, dan repositori jarak jauh | Repositori lokal: 6 commit (di luar merge), 6 branch, merge ke `main`. Belum ada repositori GitHub/GitLab, pull request, atau kolaborasi tim. Riwayat disusun per lapisan setelah kode selesai | Sebagian | `git log --oneline --graph --all`, `docs/git-workflow.md` |
| Pengujian awal | Menguji seluruh fitur MVP | Audit 29 November 2026: `npm test` dijalankan ulang, 10 lulus dan 0 gagal. Bukti `ui-check` bertanggal 23 November 2026 mencatat 28 lulus dan 0 gagal; belum dijalankan ulang saat audit ini. Belum diuji di Windows pengguna, peramban lain, atau oleh pengguna sungguhan | Selesai (lingkup awal) | `docs/testing.md`, `docs/bukti/hasil-npm-test-audit-2026-11-29.txt`, `docs/bukti/hasil-ui-check.txt` |
| Dokumentasi | README dan dokumen analisis, desain, API, pengujian, Git | Dokumentasi tersedia; penyesuaian audit dilakukan agar status fitur, teknologi, dan bukti pengujian sesuai kondisi project | Selesai | `README.md`, `docs/*.md` |
