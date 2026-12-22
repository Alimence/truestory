// Things that can be reported and moderated. The table name comes from this
// fixed list, never from user input.
export const TARGET_TABLES = {
  post: 'posts',
  thread: 'threads',
  comment: 'comments',
};

export const REPORT_REASONS = ['false_information', 'harmful', 'spam', 'other'];

export function isTargetType(value) {
  return Object.hasOwn(TARGET_TABLES, value);
}

// Finds a post, thread or comment (hidden or not)
export function findTarget(db, type, id) {
  const table = TARGET_TABLES[type];
  return db.prepare(`SELECT id, user_id, hidden FROM ${table} WHERE id = ?`).get(id);
}
