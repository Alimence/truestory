// Reputation rules (documented in docs/06-moderation-and-reputation.md)
//
// reputation = net votes received on your visible posts (votes from yourself
//              are ignored) - 5 for every post, thread or comment a moderator
//              has hidden. It never goes below 0.
//
// The functions take the database as a parameter so that database.js can use
// them while it is still starting up.

export const HIDDEN_PENALTY = 5;

export function computeReputation(db, userId) {
  const { received } = db
    .prepare(
      `SELECT COALESCE(SUM(v.value), 0) AS received
       FROM votes v
       JOIN posts p ON p.id = v.post_id
       WHERE p.user_id = ? AND p.hidden = 0 AND v.user_id != p.user_id`
    )
    .get(userId);

  const { hidden } = db
    .prepare(
      `SELECT
         (SELECT COUNT(*) FROM posts    WHERE user_id = ? AND hidden = 1) +
         (SELECT COUNT(*) FROM threads  WHERE user_id = ? AND hidden = 1) +
         (SELECT COUNT(*) FROM comments WHERE user_id = ? AND hidden = 1) AS hidden`
    )
    .get(userId, userId, userId);

  return Math.max(0, received - HIDDEN_PENALTY * hidden);
}

export function recomputeReputation(db, userId) {
  const reputation = computeReputation(db, userId);
  db.prepare('UPDATE users SET reputation = ? WHERE id = ?').run(reputation, userId);
  return reputation;
}

export function recomputeAllReputations(db) {
  const users = db.prepare('SELECT id FROM users').all();
  for (const u of users) recomputeReputation(db, u.id);
}
