// Usage:  npm run make-moderator -- <username>
// Gives an existing user the moderator role (use "user" as 2nd argument to undo).
import db from './database.js';

const [username, role = 'moderator'] = process.argv.slice(2);

if (!username || !['user', 'moderator', 'admin'].includes(role)) {
  console.error('Usage: npm run make-moderator -- <username> [moderator|admin|user]');
  process.exit(1);
}

const info = db.prepare('UPDATE users SET role = ? WHERE username = ?').run(role, username);

if (info.changes === 0) {
  console.error(`No user named "${username}". Register that account first.`);
  process.exit(1);
}
console.log(`${username} is now: ${role}`);
