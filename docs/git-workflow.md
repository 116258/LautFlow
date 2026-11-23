# Alur Git LautFlow

## Struktur branch

| Branch | Fungsi | Dibuat di repositori ini |
|---|---|---|
| `main` | Versi stabil yang siap diperlihatkan. Hanya menerima merge dari `development`. | Ya |
| `development` | Integrasi seluruh fitur. | Ya |
| `feature/database-api` | Database SQLite, validasi, REST API, data demo, uji API | Ya |
| `feature/frontend` | Dashboard, kapal, detail kapal, perjalanan, transaksi (antarmuka) | Ya |
| `feature/testing-evidence` | Skrip uji antarmuka, screenshot, log hasil uji | Ya |
| `docs/dokumentasi` | Analisis, backlog, desain, API, pengujian, Git, README | Ya |

Catatan jujur: riwayat commit awal ini disusun **per lapisan** (database/API, frontend, bukti pengujian, dokumentasi) setelah kode selesai dibuat dalam satu sesi kerja. Riwayat ini bukan catatan pengerjaan bertahap dari hari ke hari. Untuk pekerjaan berikutnya, gunakan satu branch per fitur dan commit kecil sejak awal.

## Alur kerja

1. Mulai dari `development` terbaru: `git switch development && git pull`.
2. Buat branch: `git switch -c feature/nama-fitur`.
3. Kerjakan dalam commit kecil dengan pesan jelas (contoh: `feat(ships): tambah validasi kode kapal`).
4. Jalankan `npm test` sebelum commit.
5. Dorong branch dan buat Pull Request ke `development` (jika memakai GitHub/GitLab); tinjau, lalu merge.
6. Saat `development` stabil dan lulus uji, merge ke `main`.

Konvensi pesan commit: `feat` (fitur), `fix` (perbaikan), `test`, `docs`, `chore`.

## Berkas yang tidak di-commit

`.gitignore` mengecualikan `node_modules/`, database lokal (`server/data/`, `*.db`), berkas `.env`, dan berkas editor/OS.

## Menghubungkan ke GitHub/GitLab (dilakukan sendiri)

Repositori lokal sudah dibuat dengan riwayat commit pada folder proyek ini. Repositori jarak jauh **belum dibuat**. Untuk membuatnya, buat repositori kosong di GitHub, lalu jalankan:

```powershell
git remote add origin https://github.com/<akun-anda>/lautflow.git
git push -u origin --all
```

Setelah itu isi tautan repositori dan board pada laporan A2. Anda juga dapat membuat GitHub Projects dari isi `docs/product-backlog.md`.

## Mengatur identitas commit

Commit di proyek ini dibuat dengan identitas sementara. Ganti dengan identitas Anda untuk commit berikutnya:

```powershell
git config user.name "Nama Anda"
git config user.email "email@anda.com"
```
