import bcrypt from 'bcryptjs';

// Creates (or updates) a moderator account from settings, so it exists even on
// hosting that has no shell and starts with an empty database after a restart.
// The password only ever comes from an environment variable, never from the code.
export function bootstrapModerator(db, { username, email, password }) {
  if (!username || !email || !password) return null;

  if (!/^[A-Za-z0-9_]{3,30}$/.test(username)) {
    throw new Error('ADMIN_USERNAME must be 3 to 30 letters, numbers or underscores');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('ADMIN_EMAIL is not a valid email address');
  }
  if (password.length < 10 || password.length > 72) {
    throw new Error('ADMIN_PASSWORD must be 10 to 72 characters');
  }

  const mail = email.trim().toLowerCase();
  const hash = bcrypt.hashSync(password, 10);

  const byEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(mail);
  if (byEmail) {
    db.prepare("UPDATE users SET role = 'moderator', password_hash = ? WHERE id = ?").run(hash, byEmail.id);
    return byEmail.id;
  }

  const nameTaken = db.prepare('SELECT 1 FROM users WHERE username = ? COLLATE NOCASE').get(username);
  if (nameTaken) throw new Error(`The username "${username}" belongs to another account`);

  const info = db
    .prepare("INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, 'moderator')")
    .run(username, mail, hash);
  return Number(info.lastInsertRowid);
}
