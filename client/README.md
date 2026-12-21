# TrueStory client

React (Vite) website for TrueStory. See the main README in the project root for
how to run everything.

- `npm run dev` starts the site on http://localhost:5173
- `npm run build` creates the production site in `dist/`
- `npm run lint` checks the code

The address of the API is read from `VITE_API_URL` (default `http://localhost:4000`).
Pages use hash addresses such as `#/events/1`, so the site works on any static
hosting without extra configuration.
