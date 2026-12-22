# Data model

SQLite database, created automatically from `server/src/db/schema.sql`.

```mermaid
erDiagram
  users ||--o{ events : opens
  users ||--o{ posts : writes
  events ||--o{ posts : has
  posts ||--o{ posts : "answers (parent_id)"
  posts ||--o{ evidence : "backed by"
  posts ||--o{ votes : receives
  users ||--o{ votes : casts
  users ||--o{ communities : starts
  communities ||--o{ threads : contains
  threads ||--o{ comments : has
  users ||--o{ threads : writes
  users ||--o{ comments : writes
  users ||--o{ reports : files
  users ||--o{ moderation_actions : performs
```

## Tables

| Table | Purpose | Key columns |
|---|---|---|
| `users` | Accounts | `username`, `email`, `password_hash` (bcrypt), `reputation`, `role` (user, moderator, admin) |
| `events` | Things that happened | `title`, `description`, `created_by` |
| `posts` | Claims, questions and answers | `event_id`, `user_id`, `type` (claim, question, answer), `parent_id` (the question an answer belongs to), `body`, `hidden` |
| `evidence` | Links that back up a claim | `post_id`, `url`, `description` |
| `votes` | One row per person per post | `post_id`, `user_id`, `value` (+1 or -1), `UNIQUE (post_id, user_id)` |
| `communities` | Topic spaces | `name` (unique), `description` |
| `threads` | Discussions in a community | `community_id`, `title`, `body`, `hidden` |
| `comments` | Replies in a thread | `thread_id`, `body`, `hidden` |
| `reports` | Reports of false or harmful content | `reporter_id`, `target_type` (post, thread, comment), `target_id`, `reason`, `status` (open, actioned, dismissed), `UNIQUE (reporter_id, target_type, target_id)` |
| `moderation_actions` | Log of what moderators did | `moderator_id`, `target_type`, `target_id`, `action` (hide, dismiss, restore), `note` |

## Design decisions
- **The score is never stored.** It is calculated from the vote rows every time, so it cannot drift out of sync.
- **Answers are posts.** An answer is a row in `posts` with `type = 'answer'` and a `parent_id`, so voting, reporting and moderation work for answers with no extra code.
- **Hiding, not deleting.** Moderators set `hidden = 1`. The content can be restored and the action is logged.
- **Database rules back up the code rules:** `UNIQUE`, `CHECK` and `FOREIGN KEY` constraints stop bad data even if a bug slips into the code.
- **Upgrading old databases:** `database.js` adds columns that older versions did not have (`users.role`, `posts.hidden`) so existing data is kept.
