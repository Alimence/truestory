import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db/database.js';

function makeToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function publicUser(row) {
  return { id: row.id, username: row.username, reputation: row.reputation, role: row.role };
}

export async function register(req, res) {
  const { username, email, password } = req.body ?? {};

  const name = typeof username === 'string' ? username.trim() : '';
  const mail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (!/^[A-Za-z0-9_]{3,30}$/.test(name)) {
    return res.status(400).json({ error: 'Username must be 3 to 30 letters, numbers or underscores' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
    return res.status(400).json({ error: 'Enter a valid email address' });
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 72) {
    return res.status(400).json({ error: 'Password must be 8 to 72 characters' });
  }

  const taken = db
    .prepare('SELECT 1 FROM users WHERE username = ? COLLATE NOCASE OR email = ?')
    .get(name, mail);
  if (taken) {
    return res.status(409).json({ error: 'Username or email is already in use' });
  }

  const hash = await bcrypt.hash(password, 10);

  try {
    const info = db
      .prepare('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)')
      .run(name, mail, hash);

    const user = { id: Number(info.lastInsertRowid), username: name, reputation: 0, role: 'user' };
    res.status(201).json({ token: makeToken(user.id), user });
  } catch {
    // The UNIQUE rules in the database caught a duplicate we missed
    res.status(409).json({ error: 'Username or email is already in use' });
  }
}

export async function login(req, res) {
  const { email, password } = req.body ?? {};
  const mail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(mail);
  const ok = row && typeof password === 'string' && (await bcrypt.compare(password, row.password_hash));

  // Same message for "no such email" and "wrong password", on purpose
  if (!ok) return res.status(401).json({ error: 'Invalid email or password' });

  res.json({ token: makeToken(row.id), user: publicUser(row) });
}

export function me(req, res) {
  res.json(req.user);
}
