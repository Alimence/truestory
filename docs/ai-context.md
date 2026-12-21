# TrueStory: AI context (paste this at the start of every AI chat)

## Project
TrueStory is a social platform for verified event facts. Users open an event page and post
claims, questions, answers and evidence. Voting makes the best-supported facts rise to the top.
We are 4 university students and need to understand all code.

## Stack
- Frontend: React (Vite) in /client, hash routing (`#/events/1`), no router library
- Backend: Node.js + Express 5 (ES modules) in /server
- Database: SQLite (better-sqlite3), file `server/truestory.db`, created automatically
- Auth: bcrypt password hashes, JWT in the `Authorization: Bearer` header, token kept in localStorage
- Tests: `npm test` in /server (node:test, in-memory database)

## Folder map
- server/src/app.js builds the app; index.js starts it
- server/src/routes/*.routes.js: URLs. server/src/controllers/*.controller.js: the logic
- server/src/middleware: auth (optionalAuth, requireAuth, requireModerator) and rateLimit
- server/src/lib: validate.js, targets.js, reputation.js
- server/src/db: schema.sql, seed.sql, seed-communities.sql, database.js, scripts
- client/src/api/api.js: every call to the server. pages/: screens. components/: reusable pieces
- docs/: requirements, data model, API list, wireframes, ranking rules, moderation, demo, tests

## Conventions
- Backend files: name.type.js (votes.controller.js). React files: PascalCase
- Tables: lowercase plural. Columns: snake_case. URLs: lowercase plural nouns
- The server validates everything again, even if the form already did
- SQL always uses ? placeholders. The only text pasted into SQL comes from fixed lists in our code

## Key rules (details in docs/)
- Score is never stored: SUM of vote rows. One vote per user per post (UNIQUE).
- Ranking (claims): votes + 3 per evidence link, at most 2 links counted. Status: Supported / Unverified / Disputed.
- Answers are posts with type 'answer' and parent_id = the question.
- Moderators hide content (hidden = 1), nothing is deleted. Every action is logged.
- Reputation = net votes from others on visible posts - 5 per hidden item, minimum 0.

## API
See docs/03-api-list.md.

## Rules for the AI
- Give small pieces, one at a time, and explain what each part does in simple language.
- Do not change files I did not mention.
- Never put secrets (.env, JWT_SECRET) or the database file in Git.
