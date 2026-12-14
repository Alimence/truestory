# TrueStory

A social platform for verified event facts. Users open an event page and post
claims, questions, answers and evidence; voting makes the best-supported facts
rise to the top.

Team: Digital Pioneers

## Stack
- Frontend: React (Vite) in `/client`
- Backend: Node.js + Express in `/server`
- Database: SQLite (better-sqlite3), created automatically

## Run it locally

You need Node.js 18.11 or newer. Open two terminals.

**Backend**
```
cd server
npm install
copy .env.example .env      (then edit .env and set JWT_SECRET to a long random value)
npm run dev
```

**Frontend**
```
cd client
npm install
npm run dev
```

Open http://localhost:5173. The database and demo data are created on the
first start. To reset them, stop the server and delete `server/truestory.db`.

## What works (Sprint 3 prototype)
- Event page with claims, questions, answers and evidence links
- Voting (one vote per user per post), with live ranking
- Registration and login (hashed passwords, JWT)
- Posting claims, questions and answers

## Docs
See the `docs/` folder: requirements, data model, API list, wireframes,
AI context and AI usage log.
