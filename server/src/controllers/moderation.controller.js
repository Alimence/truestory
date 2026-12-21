import db from '../db/database.js';
import { parseId, cleanText } from '../lib/validate.js';
import { TARGET_TABLES, isTargetType, findTarget } from '../lib/targets.js';
import { recomputeReputation } from '../lib/reputation.js';

// Text, author and place of a reported item, for the moderator to read
function describeTarget(type, id) {
  if (type === 'post') {
    return db
      .prepare(
        `SELECT p.type AS kind, p.body AS text, p.hidden, u.username AS author,
                p.event_id AS context_id, e.title AS context_title
         FROM posts p
         JOIN users u ON u.id = p.user_id
         JOIN events e ON e.id = p.event_id
         WHERE p.id = ?`
      )
      .get(id);
  }
  if (type === 'thread') {
    return db
      .prepare(
        `SELECT 'thread' AS kind, t.title || ': ' || t.body AS text, t.hidden, u.username AS author,
                t.community_id AS context_id, c.name AS context_title
         FROM threads t
         JOIN users u ON u.id = t.user_id
         JOIN communities c ON c.id = t.community_id
         WHERE t.id = ?`
      )
      .get(id);
  }
  return db
    .prepare(
      `SELECT 'comment' AS kind, m.body AS text, m.hidden, u.username AS author,
              m.thread_id AS context_id, t.title AS context_title
       FROM comments m
       JOIN users u ON u.id = m.user_id
       JOIN threads t ON t.id = m.thread_id
       WHERE m.id = ?`
    )
    .get(id);
}

// GET /moderation/queue: one entry per reported item that still has open reports
export function getQueue(req, res) {
  const groups = db
    .prepare(
      `SELECT target_type, target_id, COUNT(*) AS report_count, MIN(created_at) AS first_reported
       FROM reports
       WHERE status = 'open'
       GROUP BY target_type, target_id
       ORDER BY report_count DESC, first_reported ASC`
    )
    .all();

  const reportsFor = db.prepare(
    `SELECT r.id, r.reason, r.details, u.username AS reporter, r.created_at
     FROM reports r
     JOIN users u ON u.id = r.reporter_id
     WHERE r.status = 'open' AND r.target_type = ? AND r.target_id = ?
     ORDER BY r.id`
  );

  const queue = groups.map((g) => ({
    targetType: g.target_type,
    targetId: g.target_id,
    reportCount: g.report_count,
    firstReported: g.first_reported,
    target: describeTarget(g.target_type, g.target_id) ?? null,
    reports: reportsFor.all(g.target_type, g.target_id),
  }));

  res.json(queue);
}

// GET /moderation/hidden: items a moderator has hidden (so they can be restored)
export function getHidden(req, res) {
  const items = [];
  for (const type of Object.keys(TARGET_TABLES)) {
    const table = TARGET_TABLES[type];
    const rows = db
      .prepare(`SELECT id FROM ${table} WHERE hidden = 1 ORDER BY id DESC LIMIT 50`)
      .all();
    for (const row of rows) {
      items.push({ targetType: type, targetId: row.id, target: describeTarget(type, row.id) });
    }
  }
  res.json(items);
}

// POST /moderation/resolve  { targetType, targetId, action: hide|dismiss|restore, note? }
export function resolve(req, res) {
  const { targetType, action } = req.body ?? {};
  const targetId = parseId(req.body?.targetId);

  if (!isTargetType(targetType) || !targetId) {
    return res.status(400).json({ error: 'targetType must be post, thread or comment, with a valid targetId' });
  }
  if (!['hide', 'dismiss', 'restore'].includes(action)) {
    return res.status(400).json({ error: 'action must be hide, dismiss or restore' });
  }

  let note = null;
  if (req.body?.note) {
    note = cleanText(req.body.note, 1, 500);
    if (!note) return res.status(400).json({ error: 'Note must be at most 500 characters' });
  }

  const target = findTarget(db, targetType, targetId);
  if (!target) return res.status(404).json({ error: 'Item not found' });

  const table = TARGET_TABLES[targetType];

  if (action === 'restore' && !target.hidden) {
    return res.status(400).json({ error: 'This item is not hidden' });
  }
  if (action === 'dismiss') {
    const open = db
      .prepare("SELECT COUNT(*) AS n FROM reports WHERE status = 'open' AND target_type = ? AND target_id = ?")
      .get(targetType, targetId).n;
    if (open === 0) return res.status(400).json({ error: 'There are no open reports for this item' });
  }

  const apply = db.transaction(() => {
    if (action === 'hide') {
      db.prepare(`UPDATE ${table} SET hidden = 1 WHERE id = ?`).run(targetId);
    } else if (action === 'restore') {
      db.prepare(`UPDATE ${table} SET hidden = 0 WHERE id = ?`).run(targetId);
    }

    // Hiding closes the open reports as "actioned", dismissing as "dismissed"
    if (action === 'hide' || action === 'dismiss') {
      db.prepare(
        `UPDATE reports
         SET status = ?, resolved_by = ?, resolved_at = CURRENT_TIMESTAMP
         WHERE status = 'open' AND target_type = ? AND target_id = ?`
      ).run(action === 'hide' ? 'actioned' : 'dismissed', req.user.id, targetType, targetId);
    }

    db.prepare(
      `INSERT INTO moderation_actions (moderator_id, target_type, target_id, action, note)
       VALUES (?, ?, ?, ?, ?)`
    ).run(req.user.id, targetType, targetId, action, note);
  });
  apply();

  // Hidden content costs the author reputation; restoring gives it back
  recomputeReputation(db, target.user_id);

  res.json({ targetType, targetId, action });
}
