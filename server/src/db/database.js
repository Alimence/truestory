import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { recomputeAllReputations } from '../lib/reputation.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// DB_FILE lets tests use ':memory:' and lets hosting put the file on a disk
const dbFile = process.env.DB_FILE || path.join(__dirname, '..', '..', 'truestory.db');

const db = new Database(dbFile);
db.pragma('foreign_keys = ON');

// Create the tables if they don't exist yet
db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

// Older databases were created before some columns existed: add them
function ensureColumn(table, column, definition) {
  const columns = db.pragma(`table_info(${table})`);
  if (!columns.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}
ensureColumn('users', 'role', "TEXT NOT NULL DEFAULT 'user'");
ensureColumn('posts', 'hidden', 'INTEGER NOT NULL DEFAULT 0');

// Load demo data only when the database is empty
const events = db.prepare('SELECT COUNT(*) AS n FROM events').get().n;
if (events === 0) {
  db.exec(fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8'));
}

const communities = db.prepare('SELECT COUNT(*) AS n FROM communities').get().n;
const demoUsers = db.prepare('SELECT COUNT(*) AS n FROM users WHERE id IN (1, 2, 3)').get().n;
if (communities === 0 && demoUsers === 3) {
  db.exec(fs.readFileSync(path.join(__dirname, 'seed-communities.sql'), 'utf8'));
}

// Keep stored reputations consistent with the current votes
recomputeAllReputations(db);

export default db;
