# Analisis Kebutuhan LautFlow

Prototipe akademik mata kuliah RPL-2, Politeknik Purbaya. Seluruh data pada aplikasi adalah **data demo**, bukan data usaha nyata.

## A. Identifikasi masalah

Pengelolaan usaha kapal masih banyak dilakukan dengan buku catatan, nota, kalkulator, atau spreadsheet yang terpisah. Akibatnya:

- Pengeluaran tiap perjalanan sulit direkap.
- Modal dan biaya operasional sulit dipantau, pencatatan biaya kurang terstruktur.
- Hasil perjalanan antar kapal sulit dibandingkan.
- Ada risiko catatan hilang atau salah hitung.
- Pemilik yang punya beberapa kapal sulit memantau seluruh armadanya sekaligus.

## B. Pengguna sistem

| Pengguna | Peran | Status |
|---|---|---|
| Juragan / pemilik usaha kapal | Pengguna utama. Memiliki beberapa kapal dalam satu akun. | Fokus MVP |
| Pengelola / orang kepercayaan juragan | Pengguna pendukung. | Belum dibuat (di luar MVP) |

Kebutuhan juragan:

1. Melihat semua kapal dan kondisi keuangan armada dalam satu layar.
2. Mencatat perjalanan tiap kapal.
3. Mencatat pemasukan dan pengeluaran tiap kapal, tanpa tercampur dengan kapal lain.
4. Mengetahui laba atau rugi per kapal dan keseluruhan, serta membandingkan antar kapal.
5. Data tersimpan rapi dan tidak hilang.

## C. Tujuan sistem

1. Menyatukan pengelolaan armada dan catatan keuangan usaha kapal dalam satu website.
2. Memisahkan data tiap kapal (perjalanan dan transaksi) sambil tetap menampilkan ringkasan seluruh armada.
3. Menghitung total pemasukan, pengeluaran, dan hasil bersih secara otomatis dari transaksi yang tersimpan.

## D. Fitur MVP (semua sudah diimplementasikan)

1. Dashboard armada (total kapal, perjalanan, pemasukan, pengeluaran, laba bersih, grafik bulanan, perbandingan armada, perjalanan dan transaksi terbaru, filter kapal).
2. Data kapal (tambah, lihat, ubah, hapus).
3. Detail kapal (informasi, ringkasan keuangan, riwayat perjalanan, riwayat transaksi, semuanya terfilter per kapal).
4. Pencatatan perjalanan (tambah, lihat, ubah, hapus; status Direncanakan, Berlangsung, Selesai).
5. Pencatatan transaksi pemasukan dan pengeluaran (tambah, ubah, hapus, filter kapal, jenis, dan rentang tanggal).
6. Ringkasan keuangan: pemasukan, pengeluaran, hasil bersih = pemasukan − pengeluaran.
7. Data demo yang dapat dimuat ulang.

## E. Functional requirements

| ID | Kebutuhan |
|---|---|
| FR-01 | Sistem menampilkan dashboard berisi total kapal, total perjalanan, total pemasukan, total pengeluaran, dan laba bersih. |
| FR-02 | Sistem menampilkan grafik pemasukan dan pengeluaran per bulan. |
| FR-03 | Sistem menampilkan perbandingan pemasukan, pengeluaran, dan hasil bersih antar kapal. |
| FR-04 | Juragan dapat memilih satu kapal atau seluruh armada sebagai cakupan ringkasan dashboard. |
| FR-05 | Juragan dapat menambah, melihat, mengubah, dan menghapus kapal (nama, kode unik, jenis, kapasitas, status, tahun pembuatan opsional, catatan). |
| FR-06 | Sistem menampilkan detail kapal beserta riwayat perjalanan dan transaksi milik kapal itu saja. |
| FR-07 | Juragan dapat menambah, melihat, mengubah, dan menghapus perjalanan (tujuan, tanggal berangkat, tanggal kembali, status, catatan). |
| FR-08 | Juragan dapat menambah, mengubah, dan menghapus transaksi (kapal, jenis, kategori, nominal, tanggal, keterangan, perjalanan terkait opsional). |
| FR-09 | Sistem memfilter daftar transaksi berdasarkan kapal, jenis, dan rentang tanggal, dan ringkasan mengikuti filter. |
| FR-10 | Sistem menghitung hasil bersih sebagai pemasukan dikurangi pengeluaran dari data transaksi tersimpan. |
| FR-11 | Sistem memvalidasi input di sisi klien dan di sisi server, dan menampilkan pesan per kolom. |
| FR-12 | Sistem menolak transaksi yang terhubung ke perjalanan milik kapal lain. |
| FR-13 | Sistem dapat memuat ulang data demo. |

## F. Non-functional requirements

| ID | Kebutuhan | Cara dipenuhi |
|---|---|---|
| NFR-01 | Tampilan responsif (desktop, tablet, ponsel) | CSS responsif; uji tanpa scroll horizontal pada lebar 390 px dan 768 px |
| NFR-02 | Mudah digunakan | Sidebar/menu bawah, filter kapal, dialog form, konfirmasi hapus |
| NFR-03 | Data tersimpan | SQLite berkas lokal `server/data/lautflow.db` |
| NFR-04 | Validasi input | Validasi klien dan server (`server/validate.js`) |
| NFR-05 | Kode terstruktur dan mudah dijelaskan | Server, validasi, database, dan seed dipisah; tanpa framework |
| NFR-06 | Berjalan lokal | `npm start`, tanpa instalasi paket tambahan |
| NFR-07 | Integritas data | Foreign key aktif, constraint CHECK, transaksi database saat reset demo |

## G. Batasan MVP (belum dibuat)

- Login/autentikasi dan multi-role (akun juragan tunggal tanpa login).
- Aplikasi mobile native.
- GPS kapal real-time, integrasi IoT.
- Integrasi pembayaran.
- Ekspor laporan PDF/Excel.
- Deployment produksi.
- Pengujian beban dan pengujian keamanan lanjutan.

## H. Asumsi

- Satu juragan (akun tunggal) per instalasi.
- Nominal dalam rupiah bulat.
- Aplikasi untuk satu pengguna di komputer lokal.
