# Desain Sistem LautFlow (Prototipe Lokal)

## Arsitektur saat ini
Prototipe berjalan sebagai aplikasi statis: HTML untuk struktur, CSS untuk tampilan, dan JavaScript di browser untuk state, CRUD, kalkulasi, filter, serta persistensi localStorage. Belum ada server backend atau REST API.

```mermaid
flowchart TD
  U[Juragan / Pemilik] --> UI[Website LautFlow]
  UI --> JS[Logika JavaScript]
  JS --> LS[(Browser localStorage)]
  JS --> D[Dashboard dan daftar data]
```

## Relasi konseptual
```mermaid
erDiagram
  SHIP ||--o{ TRIP : memiliki
  SHIP ||--o{ TRANSACTION : memiliki
  SHIP {
    number id PK
    string name
    string code
    string type
    string port
    string status
  }
  TRIP {
    number id PK
    number shipId FK
    date departure
    date return
    string destination
    string status
  }
  TRANSACTION {
    number id PK
    number shipId FK
    date date
    string kind
    string category
    number amount
  }
```

## Modul
- Dashboard: menghitung jumlah kapal/perjalanan dan agregasi transaksi masuk, keluar, hasil bersih.
- Data kapal: create/read/detail/update/delete kapal.
- Perjalanan: create/read/update/delete dan filter kapal.
- Transaksi: create/read/update/delete, filter kapal dan jenis.

## Navigasi
Dashboard Armada → Data Kapal → Detail Kapal. Menu Perjalanan dan Transaksi menyediakan tabel serta form modal. Form dapat ditutup atau disimpan; perubahan memperbarui tampilan.

## Model data
Satu kapal memiliki banyak perjalanan dan transaksi. `shipId` pada trip/transaction menjadi penghubung konseptual. Pada implementasi localStorage, relasi dijaga oleh kode browser; belum ada constraint database. Menghapus kapal dengan konfirmasi menghapus catatan terkait untuk menjaga konsistensi prototipe.

## Rencana arsitektur lanjutan
Frontend React, backend Node/Express, REST API, dan SQLite dengan foreign key, validasi server, serta autentikasi. Rencana ini belum termasuk implementasi versi saat ini.
