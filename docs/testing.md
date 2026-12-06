# Catatan Pengujian LautFlow

## Pemeriksaan statis yang dijalankan
- `node --check app.js`: berhasil (tidak menemukan kesalahan sintaks JavaScript).
- Chromium headless memuat halaman dari file lokal dan menghasilkan DOM: pemeriksaan smoke rendering dilakukan, tetapi belum menggantikan uji interaksi lengkap.

## Checklist uji manual — perlu dicoba pengguna di browser
| ID | Fitur | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|
| T-01 | Dashboard | Buka index.html | Statistik dan daftar demo muncul | Perlu uji manual |
| T-02 | Tambah kapal | Tambahkan kapal melalui form | Kapal muncul pada daftar dan statistik | Perlu uji manual |
| T-03 | Edit kapal | Edit nama/status kapal | Nilai baru muncul | Perlu uji manual |
| T-04 | Detail kapal | Klik Detail | Detail dan agregat kapal ditampilkan | Perlu uji manual |
| T-05 | Hapus kapal | Hapus kapal, setujui konfirmasi | Kapal dan data terkait hilang | Perlu uji manual |
| T-06 | Tambah perjalanan | Catat perjalanan baru | Perjalanan masuk tabel | Perlu uji manual |
| T-07 | Edit/hapus perjalanan | Ubah lalu hapus trip | Perubahan tersimpan dan data hilang saat dihapus | Perlu uji manual |
| T-08 | Tambah pemasukan | Tambahkan transaksi income | Transaksi muncul; total pemasukan berubah | Perlu uji manual |
| T-09 | Tambah pengeluaran | Tambahkan transaksi expense | Transaksi muncul; total biaya berubah | Perlu uji manual |
| T-10 | Edit/hapus transaksi | Ubah nominal lalu hapus | Dashboard menghitung ulang | Perlu uji manual |
| T-11 | Filter perjalanan | Pilih satu kapal | Hanya trip kapal tersebut muncul | Perlu uji manual |
| T-12 | Filter transaksi | Pilih kapal dan jenis | Tabel menampilkan transaksi sesuai filter | Perlu uji manual |
| T-13 | Persistensi | Reload browser | Data user tetap tersimpan | Perlu uji manual |
| T-14 | Responsive | Uji viewport mobile | Layout menyesuaikan ukuran layar | Perlu uji manual |

Status uji interaksi belum dicentang sukses karena lingkungan kerja ini belum menjalankan klik/form browser otomatis. Catat hasil aktual setelah pengujian manual; jangan mengubah status menjadi lulus sebelum uji dilakukan.
