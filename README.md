# TrueStory

A social platform for verified event facts. Users open an event page and post claims,
questions, answers and evidence. Voting makes the best-supported facts rise to the top,
and claims backed by evidence rank above rumors.

Team: Digital Pioneers

## What it does
- **Event pages** with claims, questions, answers and evidence links
- **Evidence-aware ranking:** votes plus a bonus for sources, with a visible explanation and a status label (Supported, Unverified, Disputed)
- **Voting** (one vote per person per post, change or remove it any time)
- **Communities** with threads and comments
- **Profiles and reputation**
- **Reporting and moderation:** members report false or harmful content, moderators hide, dismiss or restore it
- **Accounts:** registration and login with hashed passwords

## Stack
- Frontend: React (Vite) in `client/`
- Backend: Node.js + Express in `server/`
- Database: SQLite (better-sqlite3), created automatically

## Run it locally
You need Node.js 18.18 or newer (the LTS version is best).

**1. Backend** (first terminal)
```
cd server
npm install
copy .env.example .env        (Mac/Linux: cp .env.example .env)
```
Open `server/.env` and replace the `JWT_SECRET` value with a long random value. Generate one with:
```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Then:
```
npm run dev
```
You should see `TrueStory API running on http://localhost:4000`.

**2. Frontend** (second terminal)
```
cd client
npm install
npm run dev
```
Open http://localhost:5173. The database and the demo data are created on the first start.
To start again from scratch, stop the server and delete `server/truestory.db`.

## Make someone a moderator
Register the account in the browser first, then:
```
cd server
npm run make-moderator -- <username>
```
A **Moderation** link appears in the top bar for that user.

## Tests
```
cd server
npm test            # automatic backend tests (in-memory database)
cd ../client
npm run lint
npm run build
```
A manual checklist is in `docs/08-test-plan.md`.

## Project layout
```
client/   React website (pages, components, api/api.js)
server/   Express API (routes, controllers, middleware, db, tests)
docs/     requirements, data model, API list, wireframes, ranking and moderation rules,
          demo script, test plan, AI context and AI usage log
```

## Deploy
The server can serve the built website itself, so the whole project runs as one service.
See `docs/09-deployment.md` for the Render steps (build command `npm run build:host`, start command `npm start`).
The settings are listed in `server/.env.example`.

## Security notes
- `.env` and the database file are listed in `.gitignore` and must never be committed.
- Passwords are stored only as bcrypt hashes. Tokens are signed with `JWT_SECRET`.
- Every input is validated on the server. SQL queries use placeholders.
- Evidence links must start with `http://` or `https://`.
- Login and registration are rate limited per address.
- The demo accounts (amina, brian, chloe) have no usable password: nobody can log in as them.

## Documentation
See the `docs/` folder. Start with `docs/01-requirements.md` and `docs/05-ranking-rules.md`.
