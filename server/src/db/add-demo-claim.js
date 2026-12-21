// Adds the "unsourced rumor" demo claim to a database created before it was
// part of the seed data. Safe to run more than once.
import db from './database.js';

const body = 'Local radio says the bridge has been closed for a whole week.';
const exists = db.prepare('SELECT 1 FROM posts WHERE body = ?').get(body);

if (exists) {
  console.log('Demo claim already exists.');
} else {
  const info = db
    .prepare("INSERT INTO posts (event_id, user_id, type, body) VALUES (1, 2, 'claim', ?)")
    .run(body);
  const id = Number(info.lastInsertRowid);
  const vote = db.prepare('INSERT INTO votes (post_id, user_id, value) VALUES (?, ?, 1)');
  vote.run(id, 2);
  vote.run(id, 3);
  console.log(`Added demo claim ${id} (no evidence, 2 upvotes).`);
}
