# Product Backlog LautFlow

Status mengacu pada kondisi kode saat dokumen ini dibuat. "Selesai" berarti fitur sudah dibuat dan lulus pengujian di `docs/testing.md`.

| ID | User Story | Prioritas | Kriteria Penerimaan | Status |
|---|---|---|---|---|
| US-01 | Sebagai juragan, saya ingin melihat semua kapal dan ringkasan keuangannya di satu dashboard agar dapat memantau armada. | Tinggi | Dashboard menampilkan total kapal, perjalanan, pemasukan, pengeluaran, laba bersih; angka cocok dengan data transaksi. | Selesai |
| US-02 | Sebagai juragan, saya ingin melihat grafik pemasukan dan pengeluaran per bulan agar mengetahui tren usaha. | Sedang | Grafik 6 bulan terakhir yang memiliki transaksi; berubah mengikuti filter kapal. | Selesai |
| US-03 | Sebagai juragan, saya ingin membandingkan hasil antar kapal agar tahu kapal mana yang untung atau rugi. | Sedang | Daftar perbandingan armada memuat pemasukan, pengeluaran, hasil bersih; kapal rugi ditandai. | Selesai |
| US-04 | Sebagai juragan, saya ingin menambah, mengubah, dan menghapus kapal agar data armada selalu terbaru. | Tinggi | Form tervalidasi; kode kapal unik; kapal baru muncul tanpa muat ulang halaman; hapus memakai konfirmasi. | Selesai |
| US-05 | Sebagai juragan, saya ingin membuka detail satu kapal agar melihat perjalanan dan keuangannya saja. | Tinggi | Detail hanya berisi perjalanan dan transaksi kapal tersebut; ringkasan sesuai. | Selesai |
| US-06 | Sebagai juragan, saya ingin mencatat perjalanan kapal agar riwayat operasi tercatat. | Tinggi | CRUD perjalanan; status Direncanakan/Berlangsung/Selesai; tanggal kembali tidak boleh sebelum berangkat. | Selesai |
| US-07 | Sebagai juragan, saya ingin mencatat pemasukan dan pengeluaran per kapal agar keuangan terstruktur. | Tinggi | CRUD transaksi; kategori sesuai jenis; nominal bulat > 0; perjalanan terkait harus milik kapal yang sama. | Selesai |
| US-08 | Sebagai juragan, saya ingin memfilter transaksi berdasarkan kapal, jenis, dan tanggal agar mudah menelusuri catatan. | Sedang | Filter bekerja; total ringkasan sama dengan jumlah baris yang tampil. | Selesai |
| US-09 | Sebagai juragan, saya ingin data demo dapat dimuat ulang agar mudah didemonstrasikan. | Rendah | Tombol "Muat ulang data demo" dan `npm run seed` mengembalikan 4 kapal, 16 perjalanan, 59 transaksi. | Selesai |
| US-10 | Sebagai juragan, saya ingin login agar data saya aman. | Sedang | Belum dirancang. | Backlog lanjutan |
| US-11 | Sebagai juragan, saya ingin mengekspor laporan keuangan ke PDF/Excel. | Rendah | Belum dirancang. | Backlog lanjutan |
| US-12 | Sebagai pengelola, saya ingin akun terbatas agar dapat membantu mencatat tanpa melihat semua data. | Rendah | Belum dirancang. | Backlog lanjutan |

## Tahapan pengerjaan

| Tahap | Isi | Status |
|---|---|---|
| 1 | Analisis kebutuhan dan scope MVP | Selesai |
| 2 | Desain sistem (arsitektur, ERD, navigasi) | Selesai |
| 3 | Database dan REST API (ships, trips, transactions) | Selesai |
| 4 | Antarmuka: dashboard, kapal, detail, perjalanan, transaksi | Selesai |
| 5 | Data demo dan pengujian (API dan antarmuka) | Selesai |
| 6 | Dokumentasi dan Git | Selesai |
| 7 | Pasca-UTS: autentikasi, ekspor laporan, pengujian lebih luas | Belum |

Catatan: jumlah transaksi demo (59) dapat diverifikasi dengan `npm run seed`.
