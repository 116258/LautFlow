# LautFlow — Kebutuhan MVP dan Product Backlog

## Tujuan
Membantu juragan usaha kapal mengelola armada multi-kapal, catatan perjalanan, serta transaksi pemasukan/pengeluaran per kapal dan melihat ringkasan armada.

## Pengguna utama
Juragan/pemilik usaha kapal. Pengelola kepercayaan dapat menjadi pengguna tambahan pada versi lanjutan, belum tersedia di prototipe.

## User stories (MVP)
1. Sebagai juragan, saya ingin melihat ringkasan jumlah kapal, perjalanan, pemasukan dan pengeluaran agar mengetahui kondisi armada.
2. Sebagai juragan, saya ingin menambah kapal agar armada saya tercatat.
3. Sebagai juragan, saya ingin mengedit dan menghapus data kapal agar data tetap akurat.
4. Sebagai juragan, saya ingin mencatat perjalanan per kapal agar riwayat aktivitas tersimpan.
5. Sebagai juragan, saya ingin mencatat pemasukan dan pengeluaran per kapal agar arus kas tercatat.
6. Sebagai juragan, saya ingin data disimpan setelah browser ditutup dan dibuka kembali pada perangkat yang sama.

## Backlog prioritas
| ID | Item | Prioritas | Status prototipe |
|---|---|---|---|
| LF-01 | Dashboard ringkasan armada | Tinggi | Selesai |
| LF-02 | Daftar kapal | Tinggi | Selesai |
| LF-03 | Tambah kapal | Tinggi | Selesai |
| LF-04 | Edit kapal | Tinggi | Selesai |
| LF-05 | Hapus kapal | Tinggi | Selesai |
| LF-06 | Catat perjalanan | Tinggi | Selesai |
| LF-07 | Hapus perjalanan | Sedang | Selesai |
| LF-08 | Catat transaksi pemasukan/pengeluaran | Tinggi | Selesai |
| LF-09 | Hapus transaksi | Sedang | Selesai |
| LF-10 | Persistensi browser (localStorage) | Tinggi | Selesai |
| LF-11 | Backend/API dan database relasional | Lanjutan | Belum |
| LF-12 | Login/role-based access | Lanjutan | Belum |
| LF-13 | Filter, pencarian, laporan per kapal/periode | Lanjutan | Belum |
| LF-14 | Deploy online | Lanjutan | Belum |

## Kriteria penerimaan MVP
- User dapat menambah/edit/hapus kapal dan melihat hasil pada tabel/dashboard.
- User dapat mencatat perjalanan dengan memilih kapal, tanggal, tujuan dan catatan.
- User dapat menambah pemasukan atau pengeluaran dengan kapal, tanggal, kategori, nominal dan keterangan.
- Ringkasan dashboard menghitung total kapal, perjalanan, pemasukan dan pengeluaran dari data yang ada.
- Data tetap ada setelah halaman dimuat ulang pada browser yang sama.
- Form memiliki input wajib dan nominal transaksi harus positif.
