import db from '../db/database.js';
import { parseId } from '../lib/validate.js';
import { recomputeReputation } from '../lib/reputation.js';

export function votePost(req, res) {
  const postId = parseId(req.params.id);
  if (!postId) return res.status(400).json({ error: 'Invalid post id' });

  // value: 1 = upvote, -1 = downvote, 0 = remove my vote
  const value = req.body?.value;
  if (![1, -1, 0].includes(value)) {
    return res.status(400).json({ error: 'value must be 1, -1 or 0' });
  }

  const post = db.prepare('SELECT id, user_id, hidden FROM posts WHERE id = ?').get(postId);
  if (!post || post.hidden) return res.status(404).json({ error: 'Post not found' });

  if (value === 0) {
    db.prepare('DELETE FROM votes WHERE post_id = ? AND user_id = ?').run(postId, req.user.id);
  } else {
    // Insert a new vote, or change the existing one (the UNIQUE rule allows only one)
    db.prepare(
      `INSERT INTO votes (post_id, user_id, value) VALUES (?, ?, ?)
       ON CONFLICT (post_id, user_id) DO UPDATE SET value = excluded.value`
    ).run(postId, req.user.id, value);
  }

  // The author's reputation depends on the votes their posts receive
  recomputeReputation(db, post.user_id);

  // Send back the fresh numbers so the page can show them
  const totals = db
    .prepare(
      `SELECT
         COALESCE(SUM(value), 0)                           AS score,
         COALESCE(SUM(CASE WHEN value = 1  THEN 1 END), 0) AS upvotes,
         COALESCE(SUM(CASE WHEN value = -1 THEN 1 END), 0) AS downvotes
       FROM votes WHERE post_id = ?`
    )
    .get(postId);

  res.json({ postId, ...totals, myVote: value });
}
