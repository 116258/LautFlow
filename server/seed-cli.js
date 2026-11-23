// seed-cli.js - perintah `npm run seed`: mengisi ulang database lokal dengan data demo.
import { openDb } from './db.js';
import { seedDemo } from './seed.js';
import { DEFAULT_DB_PATH } from './index.js';

const dbPath = process.env.LAUTFLOW_DB || DEFAULT_DB_PATH;
const db = openDb(dbPath);
seedDemo(db);
const n = (t) => db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get().n;
console.log(`Data demo dimuat ke ${dbPath}`);
console.log(`Kapal: ${n('ships')}, Perjalanan: ${n('trips')}, Transaksi: ${n('transactions')}`);
db.close();
