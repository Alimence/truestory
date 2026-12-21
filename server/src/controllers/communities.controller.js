import db from '../db/database.js';
import { parseId, cleanText } from '../lib/validate.js';

export function listCommunities(req, res) {
  const rows = db
    .prepare(
      `SELECT c.id, c.name, c.description, c.created_at, u.username AS created_by,
              (SELECT COUNT(*) FROM threads t WHERE t.community_id = c.id AND t.hidden = 0) AS thread_count
       FROM communities c
       JOIN users u ON u.id = c.created_by
       ORDER BY c.name COLLATE NOCASE`
    )
    .all();
  res.json(rows);
}

export function createCommunity(req, res) {
  const name = cleanText(req.body?.name, 3, 40);
  const description = cleanText(req.body?.description, 10, 300);

  if (!name) return res.status(400).json({ error: 'Name must be between 3 and 40 characters' });
  if (!description) {
    return res.status(400).json({ error: 'Description must be between 10 and 300 characters' });
  }

  const taken = db.prepare('SELECT 1 FROM communities WHERE name = ? COLLATE NOCASE').get(name);
  if (taken) return res.status(409).json({ error: 'A community with this name already exists' });

  const info = db
    .prepare('INSERT INTO communities (name, description, created_by) VALUES (?, ?, ?)')
    .run(name, description, req.user.id);
  res.status(201).json({ id: Number(info.lastInsertRowid) });
}

export function getCommunity(req, res) {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid community id' });

  const community = db
    .prepare(
      `SELECT c.id, c.name, c.description, c.created_at, u.username AS created_by
       FROM communities c JOIN users u ON u.id = c.created_by
       WHERE c.id = ?`
    )
    .get(id);
  if (!community) return res.status(404).json({ error: 'Community not found' });

  const threads = db
    .prepare(
      `SELECT t.id, t.title, t.body, t.created_at, u.username AS author,
              (SELECT COUNT(*) FROM comments m WHERE m.thread_id = t.id AND m.hidden = 0) AS comment_count
       FROM threads t
       JOIN users u ON u.id = t.user_id
       WHERE t.community_id = ? AND t.hidden = 0
       ORDER BY t.created_at DESC, t.id DESC`
    )
    .all(id);

  res.json({ ...community, threads });
}

export function createThread(req, res) {
  const communityId = parseId(req.params.id);
  if (!communityId) return res.status(400).json({ error: 'Invalid community id' });

  const community = db.prepare('SELECT id FROM communities WHERE id = ?').get(communityId);
  if (!community) return res.status(404).json({ error: 'Community not found' });

  const title = cleanText(req.body?.title, 5, 150);
  const body = cleanText(req.body?.body, 5, 2000);
  if (!title) return res.status(400).json({ error: 'Title must be between 5 and 150 characters' });
  if (!body) return res.status(400).json({ error: 'Text must be between 5 and 2000 characters' });

  const info = db
    .prepare('INSERT INTO threads (community_id, user_id, title, body) VALUES (?, ?, ?, ?)')
    .run(communityId, req.user.id, title, body);
  res.status(201).json({ id: Number(info.lastInsertRowid) });
}

export function getThread(req, res) {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid thread id' });

  const thread = db
    .prepare(
      `SELECT t.id, t.title, t.body, t.created_at, t.hidden, u.username AS author,
              t.community_id, c.name AS community_name
       FROM threads t
       JOIN users u ON u.id = t.user_id
       JOIN communities c ON c.id = t.community_id
       WHERE t.id = ?`
    )
    .get(id);
  if (!thread || thread.hidden) return res.status(404).json({ error: 'Thread not found' });

  const comments = db
    .prepare(
      `SELECT m.id, m.body, m.created_at, u.username AS author
       FROM comments m
       JOIN users u ON u.id = m.user_id
       WHERE m.thread_id = ? AND m.hidden = 0
       ORDER BY m.created_at ASC, m.id ASC`
    )
    .all(id);

  const { hidden, ...visible } = thread; // eslint-disable-line no-unused-vars
  res.json({ ...visible, comments });
}

export function createComment(req, res) {
  const threadId = parseId(req.params.id);
  if (!threadId) return res.status(400).json({ error: 'Invalid thread id' });

  const thread = db.prepare('SELECT id, hidden FROM threads WHERE id = ?').get(threadId);
  if (!thread || thread.hidden) return res.status(404).json({ error: 'Thread not found' });

  const body = cleanText(req.body?.body, 2, 1000);
  if (!body) return res.status(400).json({ error: 'Comment must be between 2 and 1000 characters' });

  const info = db
    .prepare('INSERT INTO comments (thread_id, user_id, body) VALUES (?, ?, ?)')
    .run(threadId, req.user.id, body);
  res.status(201).json({ id: Number(info.lastInsertRowid) });
}
