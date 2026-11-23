// index.js - server HTTP LautFlow: REST API + penyaji berkas frontend.
// Tanpa framework: hanya modul bawaan Node.js, agar mudah dibaca dan dijelaskan.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb } from './db.js';
import { seedDemo } from './seed.js';
import {
  CATEGORIES,
  SHIP_STATUSES,
  SHIP_TYPES,
  TRIP_STATUSES,
  TX_TYPES,
  validateShip,
  validateTransaction,
  validateTrip,
} from './validate.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_DIR = path.resolve(__dirname, '..', 'client');
export const DEFAULT_DB_PATH = path.resolve(__dirname, 'data', 'lautflow.db');

class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

// ---------- Query pembantu ----------

const SHIP_WITH_STATS = `
  SELECT s.*,
    (SELECT COUNT(*) FROM trips t WHERE t.ship_id = s.id) AS trip_count,
    COALESCE((SELECT SUM(x.amount) FROM transactions x WHERE x.ship_id = s.id AND x.type = 'Pemasukan'), 0) AS income,
    COALESCE((SELECT SUM(x.amount) FROM transactions x WHERE x.ship_id = s.id AND x.type = 'Pengeluaran'), 0) AS expense
  FROM ships s`;

const withNet = (row) => ({ ...row, net: row.income - row.expense });

export function createApp({ dbPath = DEFAULT_DB_PATH, seedIfNew = false } = {}) {
  const isNewFile = dbPath !== ':memory:' && !fs.existsSync(dbPath);
  const db = openDb(dbPath);
  if (seedIfNew && isNewFile) seedDemo(db);

  const ownerId = () => db.prepare('SELECT id FROM owners ORDER BY id LIMIT 1').get().id;
  const shipExists = (id) => !!db.prepare('SELECT 1 FROM ships WHERE id = ?').get(id);

  // ---------- Ringkasan / dashboard ----------
  function summary(shipId) {
    const where = shipId ? 'WHERE ship_id = ?' : '';
    const args = shipId ? [shipId] : [];

    const totals = db
      .prepare(
        `SELECT
           COALESCE(SUM(CASE WHEN type='Pemasukan' THEN amount END), 0) AS income,
           COALESCE(SUM(CASE WHEN type='Pengeluaran' THEN amount END), 0) AS expense
         FROM transactions ${where}`
      )
      .get(...args);

    const tripCount = db.prepare(`SELECT COUNT(*) AS n FROM trips ${where}`).get(...args).n;
    const shipCount = shipId
      ? 1
      : db.prepare('SELECT COUNT(*) AS n FROM ships').get().n;

    const monthly = db
      .prepare(
        `SELECT substr(date, 1, 7) AS month,
           COALESCE(SUM(CASE WHEN type='Pemasukan' THEN amount END), 0) AS income,
           COALESCE(SUM(CASE WHEN type='Pengeluaran' THEN amount END), 0) AS expense
         FROM transactions ${where}
         GROUP BY month ORDER BY month DESC LIMIT 6`
      )
      .all(...args)
      .reverse();

    const recentTrips = db
      .prepare(
        `SELECT t.*, s.name AS ship_name, s.code AS ship_code FROM trips t
         JOIN ships s ON s.id = t.ship_id ${shipId ? 'WHERE t.ship_id = ?' : ''}
         ORDER BY t.departure_date DESC, t.id DESC LIMIT 5`
      )
      .all(...args);

    const recentTx = db
      .prepare(
        `SELECT x.*, s.name AS ship_name, s.code AS ship_code FROM transactions x
         JOIN ships s ON s.id = x.ship_id ${shipId ? 'WHERE x.ship_id = ?' : ''}
         ORDER BY x.date DESC, x.id DESC LIMIT 6`
      )
      .all(...args);

    const byShip = db.prepare(`${SHIP_WITH_STATS} ORDER BY s.id`).all().map(withNet);

    return {
      scope: { ship_id: shipId || null },
      ship_count: shipCount,
      trip_count: tripCount,
      income: totals.income,
      expense: totals.expense,
      net: totals.income - totals.expense,
      monthly,
      by_ship: byShip,
      recent_trips: recentTrips,
      recent_transactions: recentTx,
    };
  }

  // ---------- Rute ----------
  const routes = [];
  const route = (method, pattern, handler) => {
    const keys = [];
    const regex = new RegExp(
      '^' + pattern.replace(/:(\w+)/g, (_, k) => (keys.push(k), '(\\d+)')) + '/?$'
    );
    routes.push({ method, regex, keys, handler });
  };

  const intParam = (v, name) => {
    if (v == null || v === '') return null;
    const n = Number(v);
    if (!Number.isInteger(n) || n <= 0) throw new HttpError(400, `Parameter ${name} tidak valid.`);
    return n;
  };

  route('GET', '/api/meta', () => ({
    ship_types: SHIP_TYPES,
    ship_statuses: SHIP_STATUSES,
    trip_statuses: TRIP_STATUSES,
    tx_types: TX_TYPES,
    categories: CATEGORIES,
  }));

  route('GET', '/api/summary', ({ query }) => {
    const shipId = intParam(query.get('ship_id'), 'ship_id');
    if (shipId && !shipExists(shipId)) throw new HttpError(404, 'Kapal tidak ditemukan.');
    return summary(shipId);
  });

  // --- Kapal ---
  route('GET', '/api/ships', () => db.prepare(`${SHIP_WITH_STATS} ORDER BY s.id`).all().map(withNet));

  route('POST', '/api/ships', ({ body }) => {
    const { value, errors } = validateShip(body);
    if (Object.keys(errors).length) throw new HttpError(400, 'Data kapal tidak valid.', errors);
    const r = db
      .prepare(
        'INSERT INTO ships (owner_id, name, code, type, capacity, status, year_built, notes) VALUES (?,?,?,?,?,?,?,?)'
      )
      .run(ownerId(), value.name, value.code, value.type, value.capacity, value.status, value.year_built, value.notes);
    return { status: 201, body: getShip(Number(r.lastInsertRowid)) };
  });

  function getShip(id) {
    const row = db.prepare(`${SHIP_WITH_STATS} WHERE s.id = ?`).get(id);
    return row ? withNet(row) : null;
  }

  route('GET', '/api/ships/:id', ({ params }) => {
    const ship = getShip(params.id);
    if (!ship) throw new HttpError(404, 'Kapal tidak ditemukan.');
    const trips = db
      .prepare('SELECT * FROM trips WHERE ship_id = ? ORDER BY departure_date DESC, id DESC')
      .all(params.id);
    const transactions = db
      .prepare(
        `SELECT x.*, t.destination AS trip_destination FROM transactions x
         LEFT JOIN trips t ON t.id = x.trip_id
         WHERE x.ship_id = ? ORDER BY x.date DESC, x.id DESC`
      )
      .all(params.id);
    return { ...ship, trips, transactions };
  });

  route('PUT', '/api/ships/:id', ({ params, body }) => {
    if (!getShip(params.id)) throw new HttpError(404, 'Kapal tidak ditemukan.');
    const { value, errors } = validateShip(body);
    if (Object.keys(errors).length) throw new HttpError(400, 'Data kapal tidak valid.', errors);
    db.prepare(
      'UPDATE ships SET name=?, code=?, type=?, capacity=?, status=?, year_built=?, notes=? WHERE id=?'
    ).run(value.name, value.code, value.type, value.capacity, value.status, value.year_built, value.notes, params.id);
    return getShip(params.id);
  });

  route('DELETE', '/api/ships/:id', ({ params }) => {
    if (!getShip(params.id)) throw new HttpError(404, 'Kapal tidak ditemukan.');
    // Perjalanan dan transaksi kapal ini ikut terhapus (ON DELETE CASCADE).
    db.prepare('DELETE FROM ships WHERE id = ?').run(params.id);
    return { status: 200, body: { deleted: params.id } };
  });

  // --- Perjalanan ---
  const getTrip = (id) =>
    db
      .prepare(
        'SELECT t.*, s.name AS ship_name, s.code AS ship_code FROM trips t JOIN ships s ON s.id = t.ship_id WHERE t.id = ?'
      )
      .get(id);

  route('GET', '/api/trips', ({ query }) => {
    const shipId = intParam(query.get('ship_id'), 'ship_id');
    const status = query.get('status');
    const cond = [];
    const args = [];
    if (shipId) (cond.push('t.ship_id = ?'), args.push(shipId));
    if (status) (cond.push('t.status = ?'), args.push(status));
    return db
      .prepare(
        `SELECT t.*, s.name AS ship_name, s.code AS ship_code FROM trips t
         JOIN ships s ON s.id = t.ship_id
         ${cond.length ? 'WHERE ' + cond.join(' AND ') : ''}
         ORDER BY t.departure_date DESC, t.id DESC`
      )
      .all(...args);
  });

  route('GET', '/api/trips/:id', ({ params }) => {
    const trip = getTrip(params.id);
    if (!trip) throw new HttpError(404, 'Perjalanan tidak ditemukan.');
    return trip;
  });

  route('POST', '/api/trips', ({ body }) => {
    const { value, errors } = validateTrip(body);
    if (!errors.ship_id && !shipExists(value.ship_id)) errors.ship_id = 'Kapal tidak ditemukan.';
    if (Object.keys(errors).length) throw new HttpError(400, 'Data perjalanan tidak valid.', errors);
    const r = db
      .prepare(
        'INSERT INTO trips (ship_id, destination, departure_date, return_date, status, notes) VALUES (?,?,?,?,?,?)'
      )
      .run(value.ship_id, value.destination, value.departure_date, value.return_date, value.status, value.notes);
    return { status: 201, body: getTrip(Number(r.lastInsertRowid)) };
  });

  route('PUT', '/api/trips/:id', ({ params, body }) => {
    const existing = getTrip(params.id);
    if (!existing) throw new HttpError(404, 'Perjalanan tidak ditemukan.');
    const { value, errors } = validateTrip({ ship_id: existing.ship_id, ...body });
    // Memindahkan perjalanan ke kapal lain akan membuat transaksi terkait tidak konsisten.
    if (!errors.ship_id && value.ship_id !== existing.ship_id)
      errors.ship_id = 'Kapal pada perjalanan tidak dapat diubah. Hapus lalu buat perjalanan baru.';
    if (Object.keys(errors).length) throw new HttpError(400, 'Data perjalanan tidak valid.', errors);
    db.prepare(
      'UPDATE trips SET destination=?, departure_date=?, return_date=?, status=?, notes=? WHERE id=?'
    ).run(value.destination, value.departure_date, value.return_date, value.status, value.notes, params.id);
    return getTrip(params.id);
  });

  route('DELETE', '/api/trips/:id', ({ params }) => {
    if (!getTrip(params.id)) throw new HttpError(404, 'Perjalanan tidak ditemukan.');
    // Transaksi yang terkait tetap ada, hanya tautan perjalanannya dikosongkan (ON DELETE SET NULL).
    db.prepare('DELETE FROM trips WHERE id = ?').run(params.id);
    return { status: 200, body: { deleted: params.id } };
  });

  // --- Transaksi ---
  const getTx = (id) =>
    db
      .prepare(
        `SELECT x.*, s.name AS ship_name, s.code AS ship_code, t.destination AS trip_destination
         FROM transactions x JOIN ships s ON s.id = x.ship_id
         LEFT JOIN trips t ON t.id = x.trip_id WHERE x.id = ?`
      )
      .get(id);

  // Pastikan kapal ada dan (jika diisi) perjalanan memang milik kapal yang sama.
  function checkTxRelations(value, errors) {
    if (!errors.ship_id && !shipExists(value.ship_id)) errors.ship_id = 'Kapal tidak ditemukan.';
    if (!errors.ship_id && !errors.trip_id && value.trip_id !== null) {
      const trip = db.prepare('SELECT ship_id FROM trips WHERE id = ?').get(value.trip_id);
      if (!trip) errors.trip_id = 'Perjalanan tidak ditemukan.';
      else if (trip.ship_id !== value.ship_id)
        errors.trip_id = 'Perjalanan tersebut bukan milik kapal yang dipilih.';
    }
  }

  route('GET', '/api/transactions', ({ query }) => {
    const shipId = intParam(query.get('ship_id'), 'ship_id');
    const tripId = intParam(query.get('trip_id'), 'trip_id');
    const type = query.get('type');
    const from = query.get('from');
    const to = query.get('to');
    if (type && !TX_TYPES.includes(type)) throw new HttpError(400, 'Parameter type tidak valid.');
    const cond = [];
    const args = [];
    if (shipId) (cond.push('x.ship_id = ?'), args.push(shipId));
    if (tripId) (cond.push('x.trip_id = ?'), args.push(tripId));
    if (type) (cond.push('x.type = ?'), args.push(type));
    if (from) (cond.push('x.date >= ?'), args.push(from));
    if (to) (cond.push('x.date <= ?'), args.push(to));
    const rows = db
      .prepare(
        `SELECT x.*, s.name AS ship_name, s.code AS ship_code, t.destination AS trip_destination
         FROM transactions x JOIN ships s ON s.id = x.ship_id
         LEFT JOIN trips t ON t.id = x.trip_id
         ${cond.length ? 'WHERE ' + cond.join(' AND ') : ''}
         ORDER BY x.date DESC, x.id DESC`
      )
      .all(...args);
    // Ringkasan dari baris yang sama dengan daftar, supaya angka dan tabel selalu cocok.
    let income = 0;
    let expense = 0;
    for (const r of rows) r.type === 'Pemasukan' ? (income += r.amount) : (expense += r.amount);
    return { items: rows, totals: { income, expense, net: income - expense } };
  });

  route('GET', '/api/transactions/:id', ({ params }) => {
    const tx = getTx(params.id);
    if (!tx) throw new HttpError(404, 'Transaksi tidak ditemukan.');
    return tx;
  });

  route('POST', '/api/transactions', ({ body }) => {
    const { value, errors } = validateTransaction(body);
    checkTxRelations(value, errors);
    if (Object.keys(errors).length) throw new HttpError(400, 'Data transaksi tidak valid.', errors);
    const r = db
      .prepare(
        'INSERT INTO transactions (ship_id, trip_id, type, category, amount, date, description) VALUES (?,?,?,?,?,?,?)'
      )
      .run(value.ship_id, value.trip_id, value.type, value.category, value.amount, value.date, value.description);
    return { status: 201, body: getTx(Number(r.lastInsertRowid)) };
  });

  route('PUT', '/api/transactions/:id', ({ params, body }) => {
    if (!getTx(params.id)) throw new HttpError(404, 'Transaksi tidak ditemukan.');
    const { value, errors } = validateTransaction(body);
    checkTxRelations(value, errors);
    if (Object.keys(errors).length) throw new HttpError(400, 'Data transaksi tidak valid.', errors);
    db.prepare(
      'UPDATE transactions SET ship_id=?, trip_id=?, type=?, category=?, amount=?, date=?, description=? WHERE id=?'
    ).run(value.ship_id, value.trip_id, value.type, value.category, value.amount, value.date, value.description, params.id);
    return getTx(params.id);
  });

  route('DELETE', '/api/transactions/:id', ({ params }) => {
    if (!getTx(params.id)) throw new HttpError(404, 'Transaksi tidak ditemukan.');
    db.prepare('DELETE FROM transactions WHERE id = ?').run(params.id);
    return { status: 200, body: { deleted: params.id } };
  });

  // --- Data demo ---
  route('POST', '/api/demo/reset', () => {
    seedDemo(db);
    return { status: 200, body: { message: 'Data demo dimuat ulang.' } };
  });

  // ---------- Penanganan permintaan ----------
  function readBody(req) {
    return new Promise((resolve, reject) => {
      let size = 0;
      const chunks = [];
      req.on('data', (c) => {
        size += c.length;
        if (size > 100_000) {
          reject(new HttpError(413, 'Data terlalu besar.'));
          req.destroy();
          return;
        }
        chunks.push(c);
      });
      req.on('end', () => {
        if (!chunks.length) return resolve({});
        try {
          resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
        } catch {
          reject(new HttpError(400, 'Isi permintaan bukan JSON yang valid.'));
        }
      });
      req.on('error', reject);
    });
  }

  function sendJson(res, status, data) {
    const payload = JSON.stringify(data);
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(payload),
      'Cache-Control': 'no-store',
    });
    res.end(payload);
  }

  function serveStatic(res, pathname) {
    const rel = pathname === '/' ? 'index.html' : decodeURIComponent(pathname).replace(/^\/+/, '');
    const file = path.resolve(CLIENT_DIR, rel);
    // Cegah akses ke luar folder client (mis. /../server/db.js).
    if (!file.startsWith(CLIENT_DIR + path.sep) && file !== CLIENT_DIR) {
      return sendJson(res, 403, { error: 'Akses ditolak.' });
    }
    fs.readFile(file, (err, data) => {
      if (err) return sendJson(res, 404, { error: 'Halaman tidak ditemukan.' });
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      res.end(data);
    });
  }

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const pathname = url.pathname;

      if (!pathname.startsWith('/api/')) {
        if (req.method !== 'GET') throw new HttpError(405, 'Metode tidak diizinkan.');
        return serveStatic(res, pathname);
      }

      let pathMatched = false;
      for (const r of routes) {
        const m = r.regex.exec(pathname);
        if (!m) continue;
        pathMatched = true;
        if (r.method !== req.method) continue;
        const params = {};
        r.keys.forEach((k, i) => (params[k] = Number(m[i + 1])));
        const body = req.method === 'POST' || req.method === 'PUT' ? await readBody(req) : {};
        const result = r.handler({ params, query: url.searchParams, body });
        if (result && result.status && 'body' in result) return sendJson(res, result.status, result.body);
        return sendJson(res, 200, result);
      }
      if (pathMatched) throw new HttpError(405, 'Metode tidak diizinkan untuk alamat ini.');
      throw new HttpError(404, 'Endpoint tidak ditemukan.');
    } catch (err) {
      if (err instanceof HttpError) {
        return sendJson(res, err.status, { error: err.message, ...(err.details ? { details: err.details } : {}) });
      }
      const msg = String(err && err.message);
      if (msg.includes('UNIQUE constraint failed: ships.code')) {
        return sendJson(res, 409, { error: 'Kode kapal sudah dipakai.', details: { code: 'Kode kapal sudah dipakai kapal lain.' } });
      }
      console.error(err);
      sendJson(res, 500, { error: 'Terjadi kesalahan pada server.' });
    }
  });

  return { server, db };
}

// Jalankan server jika berkas ini dieksekusi langsung (node server/index.js).
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const PORT = Number(process.env.PORT) || 3000;
  const HOST = process.env.HOST || '127.0.0.1';
  const dbPath = process.env.LAUTFLOW_DB || DEFAULT_DB_PATH;
  const { server } = createApp({ dbPath, seedIfNew: true });
  server.listen(PORT, HOST, () => {
    console.log(`LautFlow berjalan di http://${HOST === '127.0.0.1' ? 'localhost' : HOST}:${PORT}`);
    console.log(`Database: ${dbPath}`);
  });
}
