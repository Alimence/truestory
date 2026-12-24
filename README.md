# TrueStory

**A social platform for sharing and verifying information about real-world events.**

TrueStory allows users to discuss events, share claims and evidence, ask questions, and vote on contributions. Its evidence-aware ranking system helps give greater visibility to well-supported information.

**Team:** Digital Pioneers

**Live Website:** [https://truestory.onrender.com]

## Key Features

- Event discussions and evidence sharing.
- Evidence-based ranking and claim statuses.
- Community voting.
- Communities, threads, and comments.
- User profiles and reputation.
- Reporting and content moderation.

## Technology Stack

- **Frontend:** React and Vite
- **Backend:** Node.js and Express
- **Database:** SQLite
- **Authentication:** JWT

## Run Locally

Requirements: Node.js 18.18 or newer.

```bash
git clone https://github.com/Alimence/truestory.git
cd truestory

npm run install:all
```

Configure `server/.env` using `server/.env.example`, including a secure `JWT_SECRET`.

Start the backend in one terminal:

```bash
cd server
npm run dev
```

Start the frontend in another terminal:

```bash
cd client
npm run dev
```

Open `http://localhost:5173`.

## Deployment

Deployed on **Render** as a single web service.

**Note:** The current free hosting plan uses temporary storage, so user accounts and posts may reset after a restart or redeployment.

---

**TrueStory — Building a more informed community through evidence and collaboration.**
