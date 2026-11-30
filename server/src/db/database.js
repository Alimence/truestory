import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbFile = path.join(__dirname, '..', '..', 'truestory.db');

const db = new Database(dbFile);
db.pragma('foreign_keys = ON');

// Create the tables if they don't exist yet
db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

// Load demo data only when the database is empty
const { n } = db.prepare('SELECT COUNT(*) AS n FROM events').get();
if (n === 0) {
  db.exec(fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8'));
}

export default db;