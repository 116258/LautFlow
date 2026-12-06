# Audit Teknis LautFlow — 5 Desember 2026

## Keputusan ruang lingkup

LautFlow tetap dipertahankan sebagai MVP UTS tanpa login. Audit ini tidak menambahkan autentikasi, multi-role, atau fitur baru. Tidak ada perubahan pada kode aplikasi; pembaruan hanya menyangkut bukti dan dokumentasi.

## Lingkungan audit

- Node.js v22.16.0
- Project: HTML, CSS, JavaScript ES modules, Node.js HTTP, SQLite (`node:sqlite`)
- Database smoke test: file sementara di direktori temporer; tidak mengubah database demo milik pengguna

## Hasil pemeriksaan

| Pemeriksaan | Hasil | Keterangan |
|---|---|---|
| API otomatis | 10 lulus, 0 gagal | `npm test`; log disimpan di `docs/bukti/hasil-npm-test-audit-2026-12-05.txt` |
| Halaman utama | HTTP 200 | `GET /` |
| Endpoint metadata | HTTP 200 | `GET /api/meta` |
| Ringkasan dashboard | HTTP 200 | `GET /api/summary` |
| Daftar kapal | HTTP 200 | `GET /api/ships` |
| Daftar perjalanan | HTTP 200 | `GET /api/trips` |
| Daftar transaksi | HTTP 200 | `GET /api/transactions` |
| UI otomatis | Belum dapat dieksekusi | `node tools/ui-check.mjs` berhenti karena modul `playwright` tidak terpasang (`ERR_MODULE_NOT_FOUND`) |

## Angka ringkasan data demo

- Pemasukan: Rp1.049.500.000
- Pengeluaran: Rp532.500.000
- Hasil bersih: Rp517.000.000

Nilai hasil bersih sesuai perhitungan pemasukan dikurangi pengeluaran.

## Catatan dan tindak lanjut

1. Jalankan `node tools/ui-check.mjs` pada laptop yang memiliki Playwright dan Chrome/Chromium.
2. Jangan menulis bahwa UI telah diuji ulang pada 5 Desember; bukti 28/28 yang tersedia berasal dari 23 November 2026.
3. Jalankan aplikasi pada laptop pengguna dan ambil screenshot terbaru untuk lampiran laporan.
4. Lengkapi nama dosen, kelompok (jika diminta), dan URL repository remote jika diwajibkan.
5. Login dan multi-role tetap berada di luar ruang lingkup MVP UTS ini.
