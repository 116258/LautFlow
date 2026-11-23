# Pengujian LautFlow

Semua hasil di bawah berasal dari eksekusi nyata pada 23 November 2026 (Node.js v22.23.5, Chromium via Playwright). Log mentah ada di `docs/bukti/`.

## 1. Cara menjalankan

| Jenis | Perintah | Cakupan | Hasil terakhir |
|---|---|---|---|
| Uji API otomatis | `npm test` | 10 berkas uji, memakai database sementara | 10 lulus, 0 gagal (`docs/bukti/hasil-npm-test.txt`) |
| Uji antarmuka otomatis | `node tools/ui-check.mjs` (opsional, butuh Playwright dan Chrome) | 28 pemeriksaan di browser, plus screenshot | 28 lulus, 0 gagal (`docs/bukti/hasil-ui-check.txt`) |

## 2. Tabel pengujian

Kolom "Dasar" menunjukkan pengujian yang menjalankan skenario tersebut. UTS-xx mengacu pada nama uji di `server/api.test.js`.

| ID | Fitur | Langkah pengujian | Hasil yang diharapkan | Hasil aktual | Status |
|---|---|---|---|---|---|
| T-01 | Dashboard | Ambil `/api/summary` dari data demo; bandingkan dengan jumlah transaksi dan tampilan di browser | Total kapal 4, perjalanan 16, angka sama dengan hitungan dari transaksi; layar menampilkan laba bersih yang sama | Sesuai (UTS-01; UI: "laba bersih di layar sama dengan hitungan API") | Lulus |
| T-02 | Tambah kapal | POST kapal valid; di UI isi form lalu simpan | Kapal tersimpan (201), muncul di daftar tanpa muat ulang | Sesuai (UTS-02; UI) | Lulus |
| T-03 | Ubah kapal | PUT nama dan status | Data berubah di daftar | Sesuai (UTS-03; UI) | Lulus |
| T-04 | Hapus kapal | DELETE kapal baru | Kapal hilang, kapal lain tidak berubah | Sesuai (UTS-04; UI) | Lulus |
| T-05 | Detail kapal | GET `/api/ships/:id` | Perjalanan dan transaksi hanya milik kapal itu | Sesuai (UTS-05; UI) | Lulus |
| T-06 | Tambah perjalanan | POST perjalanan valid | Tersimpan, terhubung ke kapal yang benar | Sesuai (UTS-06; UI) | Lulus |
| T-07 | Ubah perjalanan | PUT status dan tanggal; coba ganti kapal | Berubah; ganti kapal ditolak | Sesuai (UTS-07) | Lulus |
| T-08 | Hapus perjalanan | DELETE perjalanan yang punya transaksi | Perjalanan hilang, transaksi tetap ada tanpa tautan | Sesuai (UTS-08, uji tambahan) | Lulus |
| T-09 | Transaksi pemasukan | POST Pemasukan | Pemasukan kapal bertambah tepat sebesar nominal | Sesuai (UTS-09; UI: +Rp 2.500.000) | Lulus |
| T-10 | Transaksi pengeluaran | POST Pengeluaran | Pengeluaran kapal bertambah tepat sebesar nominal | Sesuai (UTS-10) | Lulus |
| T-11 | Ubah transaksi | PUT nominal | Total ikut berubah | Sesuai (UTS-11) | Lulus |
| T-12 | Hapus transaksi | DELETE transaksi | Transaksi hilang, total berkurang | Sesuai (UTS-12; UI) | Lulus |
| T-13 | Filter kapal | `/api/transactions?ship_id=`, `/api/summary?ship_id=` | Hanya data kapal itu; total sama dengan jumlah baris | Sesuai (UTS-13; UI) | Lulus |
| T-14 | Total pemasukan | Bandingkan `income` dengan hitungan manual dari data uji | Sama | Sesuai (UTS-14) | Lulus |
| T-15 | Total pengeluaran | Idem untuk `expense` | Sama | Sesuai (UTS-15) | Lulus |
| T-16 | Saldo | `net = income − expense`; kapal rugi bernilai negatif | Sama dan tanda benar | Sesuai (UTS-16; UI: Mina Jaya rugi) | Lulus |
| T-17 | Validasi form | Kirim data kosong/salah (klien dan server), kode duplikat, nominal ≤ 0, tanggal kembali < berangkat, transaksi ke perjalanan kapal lain | Ditolak 400/409 dengan pesan per kolom | Sesuai (UTS-17; UI: pesan per kolom, duplikat kode) | Lulus |
| T-18 | Persistensi | Tulis data, matikan server, nyalakan ulang pada berkas database sama | Data masih ada | Sesuai (UTS-18) | Lulus |
| T-19 | Data demo | `POST /api/demo/reset` | 4 kapal, 16 perjalanan, 59 transaksi kembali | Sesuai (uji tambahan, `npm run seed` memberi 4/16/59) | Lulus |
| T-20 | Keamanan berkas statis | Minta `/../server/db.js` | Ditolak, tidak membuka berkas di luar `client/` | Sesuai (uji tambahan) | Lulus |
| T-21 | Responsif | Buka 5 halaman di lebar 390 px dan dashboard di 768 px | Tanpa scroll horizontal | Sesuai (UI check) | Lulus |
| T-22 | Galat konsol | Jalankan seluruh skenario UI | Tidak ada galat konsol atau permintaan gagal (selain 409 yang sengaja dipicu uji kode duplikat) | Sesuai | Lulus |

## 3. Temuan selama pengujian

| Temuan | Penyebab | Perbaikan | Hasil |
|---|---|---|---|
| Uji antarmuka pertama kali dijalankan: 3 dari 28 gagal | Skrip uji memeriksa daftar sesaat setelah dialog tertutup, padahal daftar baru digambar ulang setelah permintaan jaringan selesai (kondisi balapan di skrip uji, bukan galat aplikasi). Selain itu status 409 yang disengaja dihitung sebagai galat konsol | Menambah `settle()` (menunggu permintaan selesai dan render) dan mengabaikan 409 yang disengaja | 28 lulus; stabil pada 5 kali run berturut-turut |

## 4. Yang belum diuji

- Pengujian unit untuk frontend (hanya diuji lewat browser otomatis).
- Pengujian di peramban selain Chromium, pengujian beban, dan pengujian keamanan (tidak ada login pada MVP).
- Pengujian oleh pengguna sungguhan (UAT).
- Pengujian di laptop Windows pengguna: belum dijalankan di sana. Panduan menjalankan ada di README.
