# A1. Sampul laporan UTS

**LAPORAN PROGRES INDIVIDU RPL-2 SAMPAI UTS**

| | |
|---|---|
| Judul proyek | : Pengembangan Sistem Informasi Manajemen Usaha Kapal Berbasis Web (LautFlow) |
| Nama mahasiswa | : [ISI NAMA LENGKAP] |
| NIM | : [ISI NIM] |
| Kelas | : [ISI KELAS] |
| Peran/tanggung jawab utama | : Pengembangan aplikasi dan perancangan sistem LautFlow |
| Tim/kelompok | : [ISI NAMA/NOMOR KELOMPOK] |
| Dosen pengampu | : [ISI NAMA DOSEN] |

Politeknik Purbaya — Tahun Akademik 2026/2027

---

# A2. Identitas proyek dan repositori

| Komponen | Isian |
|---|---|
| Nama aplikasi | LautFlow |
| Masalah RPL yang dibantu aplikasi | Pengelolaan usaha kapal masih banyak memakai buku catatan, nota, kalkulator, atau spreadsheet terpisah. Akibatnya pengeluaran tiap perjalanan sulit direkap, modal dan biaya sulit dipantau, hasil antar kapal sulit dibandingkan, catatan berisiko hilang atau salah hitung, dan pemilik yang punya beberapa kapal sulit memantau seluruh armadanya. LautFlow menyatukan pengelolaan armada dan catatan keuangan dalam satu website dengan konsep multi-kapal (*fleet management*). |
| Pengguna sasaran | Pengguna utama (fokus MVP): juragan/pemilik usaha kapal yang memiliki beberapa kapal dan ingin mengelolanya dalam satu akun. Data tiap kapal (perjalanan, pemasukan, pengeluaran) terpisah, dan dashboard menampilkan ringkasan seluruh armada. Calon pengguna pendukung: pengelola atau orang kepercayaan juragan (belum dibuat pada MVP). |
| Repositori GitHub/GitLab | [BELUM DIISI] Repositori Git lokal sudah dibuat (6 commit di luar merge, 6 branch). Belum diunggah ke GitHub/GitLab. |
| Branch yang dikerjakan | Lokal: `main`, `development`, `feature/database-api`, `feature/frontend`, `feature/testing-evidence`, `docs/dokumentasi` |
| Board/backlog | `docs/product-backlog.md` (12 user story; US-01 sampai US-09 selesai). [BELUM DIBUAT] board GitHub Projects/Trello. |
| URL demo atau screenshot folder | Belum ada URL demo (tidak dipublikasikan). Screenshot: folder `screenshots/` (14 gambar). Aplikasi berjalan lokal di http://localhost:3000. |
| Tanggal laporan | [ISI TANGGAL LAPORAN] |

---

# A3. Ringkasan progres individu

Sampai UTS, tanggung jawab pribadi saya adalah merancang dan mengembangkan LautFlow, aplikasi web manajemen usaha kapal berkonsep multi-kapal. Saya menyusun analisis kebutuhan, 12 user story, desain sistem berisi ERD dan arsitektur, lalu mengimplementasikan MVP: dashboard armada, CRUD kapal, CRUD perjalanan, dan CRUD transaksi pemasukan serta pengeluaran. Backend berupa REST API Node.js dengan validasi di server, sedangkan data disimpan di SQLite dengan relasi foreign key sehingga perjalanan dan transaksi tiap kapal tidak tercampur. Frontend responsif memakai JavaScript tanpa framework, dilengkapi grafik, filter kapal, dan validasi form. Saya memakai data demo yang dapat dimuat ulang. Pengujian berjalan: 10 uji API otomatis dan 28 pemeriksaan antarmuka lulus, termasuk perhitungan saldo dan data tetap ada setelah server dimulai ulang. Saat uji antarmuka, tiga pemeriksaan sempat gagal karena skrip uji mengecek layar terlalu cepat, lalu saya perbaiki. Repositori Git lokal berisi enam commit pada enam branch, dan README serta dokumentasi API sudah tersedia. Kendala: React dan Express tidak dapat dipasang di lingkungan pengerjaan sehingga dipakai alternatif tanpa dependensi, serta repositori belum diunggah ke GitHub. Fitur login, ekspor laporan, dan pengujian di Windows belum dikerjakan. Target berikutnya: mengunggah repositori, membuat board, menambah autentikasi, dan memperluas pengujian.

*(Jumlah kata: ± 190)*

## Tabel progres A3

| Aspek | Target pribadi | Realisasi | Status | Bukti |
|---|---|---|---|---|
| Analisis kebutuhan/fitur | Menentukan masalah, pengguna, fitur MVP, FR/NFR, dan 12 user story | Selesai; 9 user story sudah diimplementasikan, 3 masuk backlog lanjutan | Selesai | `docs/analisis-kebutuhan.md`, `docs/product-backlog.md` |
| Frontend UI | Dashboard, daftar dan detail kapal, perjalanan, transaksi, form, responsif | Kelima halaman, form modal dengan validasi, grafik, dan filter berfungsi; tanpa framework (bukan React) | Selesai | `client/`, `screenshots/01` sampai `12`; 28 pemeriksaan UI lulus (`docs/bukti/hasil-ui-check.txt`) |
| Backend/API | REST API kapal, perjalanan, transaksi dengan validasi dan penanganan galat | 18 endpoint berfungsi (Node.js `http`, bukan Express); validasi dan kode galat 400/404/409 | Selesai | `server/index.js`, `server/validate.js`, `docs/api.md` |
| Database/CRUD | Skema SQLite berelasi dan CRUD ketiga entitas | Tabel owners, ships, trips, transactions dengan foreign key; CRUD kapal, perjalanan, transaksi; data tersimpan setelah restart; data demo 4 kapal, 16 perjalanan, 59 transaksi | Selesai | `server/db.js`, `server/seed.js`, `docs/desain-sistem.md` (ERD), uji UTS-18 |
| Git/kolaborasi | Repositori, branch kerja, commit, dan repositori jarak jauh | Repositori lokal: 6 commit (di luar merge), 6 branch, merge ke `main`. Belum ada repositori GitHub/GitLab, pull request, atau kolaborasi tim. Riwayat disusun per lapisan setelah kode selesai | Sebagian | `git log --oneline --graph --all`, `docs/git-workflow.md` |
| Pengujian awal | Menguji seluruh fitur MVP | `npm test`: 10 lulus, 0 gagal. `ui-check`: 28 lulus, 0 gagal setelah perbaikan skrip uji (5 run berturut-turut stabil). Belum diuji di Windows, peramban lain, atau oleh pengguna | Selesai (lingkup awal) | `docs/testing.md`, `docs/bukti/hasil-npm-test.txt`, `docs/bukti/hasil-ui-check.txt` |
| Dokumentasi | README dan dokumen analisis, desain, API, pengujian, Git | Semua tersedia dan disesuaikan dengan kode | Selesai | `README.md`, `docs/*.md` |
