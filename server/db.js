// db.js - membuka database SQLite dan membuat skema tabel.
// Memakai modul bawaan Node.js (node:sqlite), jadi tidak perlu install paket tambahan.

let DatabaseSync;
try {
  ({ DatabaseSync } = await import('node:sqlite'));
} catch {
  console.error(
    'Modul node:sqlite tidak ditemukan. LautFlow membutuhkan Node.js versi 22.13 atau lebih baru.\n' +
      'Periksa versi Anda dengan: node -v'
  );
  process.exit(1);
}

import fs from 'node:fs';
import path from 'node:path';

// Skema: satu pemilik (juragan) -> banyak kapal -> tiap kapal punya perjalanan & transaksi sendiri.
const SCHEMA = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS owners (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL,
  business_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ships (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  owner_id   INTEGER NOT NULL REFERENCES owners(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  code       TEXT NOT NULL UNIQUE,
  type       TEXT NOT NULL,
  capacity   REAL NOT NULL CHECK (capacity > 0),
  status     TEXT NOT NULL,
  year_built INTEGER,
  notes      TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS trips (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  ship_id        INTEGER NOT NULL REFERENCES ships(id) ON DELETE CASCADE,
  destination    TEXT NOT NULL,
  departure_date TEXT NOT NULL,
  return_date    TEXT,
  status         TEXT NOT NULL,
  notes          TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS transactions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  ship_id     INTEGER NOT NULL REFERENCES ships(id) ON DELETE CASCADE,
  trip_id     INTEGER REFERENCES trips(id) ON DELETE SET NULL,
  type        TEXT NOT NULL CHECK (type IN ('Pemasukan', 'Pengeluaran')),
  category    TEXT NOT NULL,
  amount      INTEGER NOT NULL CHECK (amount > 0),
  date        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_trips_ship ON trips(ship_id);
CREATE INDEX IF NOT EXISTS idx_tx_ship ON transactions(ship_id);
CREATE INDEX IF NOT EXISTS idx_tx_date ON transactions(date);
`;

export function openDb(file) {
  if (file !== ':memory:') {
    fs.mkdirSync(path.dirname(file), { recursive: true });
  }
  const db = new DatabaseSync(file);
  db.exec(SCHEMA);
  // Akun juragan tunggal untuk MVP (belum ada login).
  const count = db.prepare('SELECT COUNT(*) AS n FROM owners').get().n;
  if (count === 0) {
    db.prepare('INSERT INTO owners (name, business_name) VALUES (?, ?)').run(
      'Juragan Demo',
      'Usaha Kapal Demo'
    );
  }
  return db;
}

// Menjalankan beberapa perintah sebagai satu kesatuan: gagal di tengah -> dibatalkan semua.
export function inTransaction(db, fn) {
  db.exec('BEGIN');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
