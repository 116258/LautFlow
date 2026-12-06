# Analisis Kebutuhan LautFlow

## 1. Permasalahan
Pencatatan usaha kapal yang dilakukan melalui buku, nota, atau catatan terpisah membuat juragan kesulitan merekap biaya perjalanan, memantau pendapatan, dan membandingkan performa armada. Pemilik beberapa kapal juga berisiko mencampur data antar kapal atau kehilangan catatan.

## 2. Pengguna
**Juragan/pemilik kapal** sebagai pengguna utama MVP. Ia membutuhkan ringkasan armada, pencatatan kapal, perjalanan, pemasukan, pengeluaran, dan ringkasan hasil bersih. Pengelola/awak yang dipercaya belum termasuk cakupan role pada prototipe.
## 3. Tujuan
Menyediakan website sederhana untuk mengorganisasi data armada, perjalanan, dan transaksi, serta menampilkan ringkasan yang dihitung dari data yang tercatat.
## 4. Fitur MVP
1. Dashboard ringkasan armada dan keuangan.
2. Data kapal: tambah, lihat detail, edit, hapus.
3. Perjalanan: tambah, edit, hapus.
4. Transaksi: pemasukan/pengeluaran, tambah, edit, hapus.
5. Filter daftar perjalanan dan transaksi per kapal; transaksi juga difilter menurut jenis.
6. Data demo dan penyimpanan lokal browser.
## 5. Functional Requirements
| ID | Kebutuhan | Status prototipe |
|---|---|---|
| FR-01 | Sistem menampilkan ringkasan jumlah kapal, perjalanan, pemasukan, pengeluaran, dan hasil bersih | Implementasi lokal |
| FR-02 | Pengguna dapat menambah, mengubah, melihat detail, dan menghapus kapal | Implementasi lokal |
| FR-03 | Pengguna dapat mencatat, mengubah, dan menghapus perjalanan | Implementasi lokal |
| FR-04 | Setiap perjalanan terhubung dengan satu kapal | Implementasi lokal |
| FR-05 | Pengguna dapat mencatat pemasukan dan pengeluaran | Implementasi lokal |
| FR-06 | Pengguna dapat mengubah dan menghapus transaksi | Implementasi lokal |
| FR-07 | Transaksi terhubung dengan kapal dan ditampilkan dengan nama kapal | Implementasi lokal |
| FR-08 | Pengguna dapat memfilter perjalanan/transaksi berdasarkan kapal | Implementasi lokal |
| FR-09 | Pengguna dapat memfilter transaksi berdasarkan jenis | Implementasi lokal |
| FR-10 | Data tersimpan setelah reload pada browser yang sama | localStorage |
| FR-11 | Penghapusan kapal menghapus trip dan transaksi terkait setelah konfirmasi | Implementasi lokal |
## 6. Non-functional Requirements
- Antarmuka mudah dipahami, responsif, dan navigasi konsisten.
- Input utama wajib divalidasi oleh browser.
- Nominal transaksi harus angka positif.
- Data disimpan lokal browser.
- Prototipe dapat digunakan offline setelah file diunduh (font eksternal mungkin tidak tersedia).
## 7. Batasan
Prototipe belum memiliki login, backend/API, database server, sinkronisasi, role, ekspor, deployment, atau integrasi perangkat kapal. Data simulasi bukan data bisnis nyata.
