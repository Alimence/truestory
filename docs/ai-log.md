# AI usage log

We used Claude to help build this project. The rule in our team: **we only commit code
that at least one of us can explain in our own words.** This log records what we asked,
what we received, and what we learned or changed.

| Date | What we asked | What the AI gave us | What we learned or changed |
|---|---|---|---|
| Nov | Explain the assignment, a build plan, a technology stack and how to split work for 4 people with one experienced member | A plan, a stack (React, Express, SQLite), a list of questions for the teacher | Chose a small stack so everyone can follow it |
| Nov | Folder structure and naming rules for the repository | A folder tree and naming conventions | Created the repository and docs folder |
| Dec | Express server with a health route | `index.js`, package setup | Learned what a route, middleware and CORS are |
| Dec | Database tables, demo data and a check script | `schema.sql`, `seed.sql`, `database.js` | Learned why the score is calculated, not stored |
| Dec | Read API for events and posts, then the React event page | Controllers, routes, components | Learned the route to controller flow and React state |
| Dec | Voting, posting, login with JWT, answers | Controllers, forms, auth middleware | Learned hashing, tokens and why the server re-checks input |
| Dec | Evidence-aware ranking and claim statuses | New SQL query, status rules, `05-ranking-rules.md` | Understood the cap on evidence links and "head start, not a veto" |
| Dec | Reporting, moderation, reputation, communities, profiles, tests | The remaining features and the automatic test suite | Learned how to test an API automatically |

Add a new row every time you use an AI tool for something that ends up in the project.
