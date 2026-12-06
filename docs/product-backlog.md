# Product Backlog LautFlow — MVP

| ID | User Story | Prioritas | Kriteria penerimaan | Status |
|---|---|---|---|---|
| US-01 | Sebagai juragan, saya ingin melihat ringkasan armada dan keuangan agar memahami kondisi usaha | Must | Kartu ringkasan menghitung dari data yang tersimpan | Implementasi lokal |
| US-02 | Saya ingin menambah kapal agar armada dapat tercatat | Must | Form kapal tersimpan dan muncul di daftar | Implementasi lokal |
| US-03 | Saya ingin mengedit/menghapus kapal agar data tetap akurat | Must | Perubahan tersimpan; hapus dikonfirmasi | Implementasi lokal |
| US-04 | Saya ingin membuka detail kapal untuk melihat informasi dan ringkasan keuangannya | Must | Detail berisi info, pendapatan, biaya, net, dan trip kapal tersebut | Implementasi lokal |
| US-05 | Saya ingin mencatat perjalanan dan mengaitkannya dengan kapal | Must | Trip tersimpan, dapat diedit/dihapus, filter kapal berfungsi | Implementasi lokal |
| US-06 | Saya ingin mencatat pemasukan dan pengeluaran | Must | Transaksi tersimpan, jenis dan kategori tampil | Implementasi lokal |
| US-07 | Saya ingin mengedit/menghapus transaksi | Must | Perubahan memengaruhi agregat dashboard | Implementasi lokal |
| US-08 | Saya ingin filter transaksi per kapal dan jenis | Should | Tabel hanya menampilkan data yang cocok | Implementasi lokal |
| US-09 | Saya ingin data tetap ada setelah browser ditutup | Must | Data tersimpan pada localStorage browser yang sama | Implementasi lokal |
| US-10 | Saya ingin aplikasi nyaman digunakan pada layar kecil | Should | Navigasi, kartu, form, dan tabel dapat digunakan di viewport mobile | CSS responsive; perlu uji manual |

## Iterasi
- Iterasi 1: kebutuhan, backlog, dan prototype UI.
- Iterasi 2: CRUD kapal dan detail kapal.
- Iterasi 3: CRUD perjalanan dan transaksi, filter, agregasi dashboard.
- Iterasi 4 (berikutnya): backend, REST API, database relasional, testing otomatis, auth, deployment.
