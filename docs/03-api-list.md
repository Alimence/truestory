# API list

Base address in development: `http://localhost:4000`. Requests and answers are JSON.
Logged-in requests send `Authorization: Bearer <token>`.
Errors look like `{ "error": "message" }` with a fitting status code
(400 bad input, 401 not logged in, 403 not allowed, 404 not found, 409 conflict, 429 too many attempts).

## Accounts
| Method and path | Login | Body | Answer |
|---|---|---|---|
| `POST /auth/register` | no | `username`, `email`, `password` (8 to 72 characters) | `201 { token, user }` |
| `POST /auth/login` | no | `email`, `password` | `{ token, user }` |
| `GET /auth/me` | yes | | `{ id, username, reputation, role }` |

Registration and login are limited to 30 attempts per 15 minutes per address.

## Events and posts
| Method and path | Login | Body | Answer |
|---|---|---|---|
| `GET /events` | no | | List of events with `claim_count`, `question_count` |
| `POST /events` | yes | `title` (5 to 120), `description` (10 to 1000) | `201 { id }` |
| `GET /events/:id` | no | | Event |
| `GET /events/:id/posts?sort=top\|new` | no | | Visible top-level posts with `score`, `upvotes`, `downvotes`, `my_vote`, `evidence[]`, `answers[]`, `evidence_bonus`, `rank_score`, `status`, `author_reputation` |
| `POST /events/:id/posts` | yes | `type` (claim or question), `body` (5 to 1000), `evidenceUrl?` (claims only, http or https), `evidenceDescription?` | `201 { id }` |
| `POST /posts/:id/answers` | yes | `body` (5 to 1000). `:id` must be a visible question | `201 { id }` |
| `POST /posts/:id/vote` | yes | `value`: 1, -1 or 0 (0 removes the vote) | `{ postId, score, upvotes, downvotes, myVote }` |

## Communities
| Method and path | Login | Body | Answer |
|---|---|---|---|
| `GET /communities` | no | | Communities with `thread_count` |
| `POST /communities` | yes | `name` (3 to 40, unique), `description` (10 to 300) | `201 { id }` |
| `GET /communities/:id` | no | | Community with its visible `threads[]` |
| `POST /communities/:id/threads` | yes | `title` (5 to 150), `body` (5 to 2000) | `201 { id }` |
| `GET /threads/:id` | no | | Thread with visible `comments[]` |
| `POST /threads/:id/comments` | yes | `body` (2 to 1000) | `201 { id }` |

## Profiles
| Method and path | Login | Answer |
|---|---|---|
| `GET /users/:username` | no | `{ username, role, joined, reputation, stats, recent[] }`. Email addresses are never returned. |

## Reporting and moderation
| Method and path | Login | Body | Answer |
|---|---|---|---|
| `POST /reports` | yes | `targetType` (post, thread, comment), `targetId`, `reason` (false_information, harmful, spam, other), `details?` (up to 500) | `201 { id }`. You cannot report your own content, and cannot report the same item twice (409). |
| `GET /moderation/queue` | moderator | | One entry per item with open reports: text, author, `reportCount`, `reports[]` |
| `GET /moderation/hidden` | moderator | | Hidden items that can be restored |
| `POST /moderation/resolve` | moderator | `targetType`, `targetId`, `action` (hide, dismiss, restore), `note?` | `{ targetType, targetId, action }` |

## Other
| Method and path | Answer |
|---|---|
| `GET /health` | `{ status: "ok", service: "truestory-api" }` |
