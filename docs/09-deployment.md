# Deployment (Render, free plan)

TrueStory deploys as **one** web service: the Node server runs the API and also serves the built website.

## Important limits of the free plan (read first)
- The service **sleeps after 15 minutes without traffic** and takes about a minute to wake up.
- The filesystem is **ephemeral**: every restart, sleep or new deploy wipes local files, including our SQLite database.
  After a wake-up the site starts again from the demo data, and **accounts and posts created before are gone**.
- There is no shell on the free plan, so `make-moderator` cannot be used. The `ADMIN_*` settings below create the moderator on every start instead.

This is fine for a demo. For real data you would attach a persistent disk (paid plan, then set `DB_FILE`) or move to a hosted database (future work).

## Steps (dashboard)
1. Merge your work into `main` on GitHub.
2. Sign in at render.com with your GitHub account.
3. **New** > **Web Service** > choose the `truestory` repository, branch `main`.
4. Settings:
   | Setting | Value |
   |---|---|
   | Runtime | Node |
   | Build Command | `npm run build:host` |
   | Start Command | `npm start` |
   | Instance type | Free |
   | Health Check Path | `/health` |
5. Environment variables (add each one):
   | Name | Value |
   |---|---|
   | `JWT_SECRET` | a long random value (generate one on your computer: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) |
   | `SERVE_CLIENT` | `true` |
   | `TRUST_PROXY` | `1` |
   | `ADMIN_USERNAME` | for example `demo_mod` |
   | `ADMIN_EMAIL` | an email address you choose |
   | `ADMIN_PASSWORD` | 10 or more characters, only you know it |

   Do **not** set `NODE_ENV` or `PORT`: Render sets them itself.
6. Click **Create Web Service**. The first build takes a few minutes. When the log says the service is live, open the address Render shows (`https://<name>.onrender.com`).

The repository also contains `render.yaml` (a Blueprint) that describes the same setup. You can use **New** > **Blueprint** instead of steps 3 to 5; Render then asks you for the three `ADMIN_*` values.

## After the first deploy: smoke test
- [ ] `https://<your-address>/health` shows `{"status":"ok","service":"truestory-api"}`
- [ ] The home page loads and lists the Riverside Bridge event
- [ ] Register a normal account, post a claim with a link, vote
- [ ] Log in with the `ADMIN_EMAIL` and `ADMIN_PASSWORD`: a **Moderation** link appears
- [ ] Report a post as the normal user and hide it as the moderator

## Before a presentation
1. Open the site about two minutes early so it is awake (the first request after sleeping is slow).
2. Register the demo accounts right before you start: after any wake-up they have to be created again.
3. Do not push new commits to `main` just before presenting: every deploy resets the data.

## Redeploying
Render redeploys automatically when `main` changes. You can also use **Manual Deploy** in the dashboard.

## Troubleshooting
| Problem | What to check |
|---|---|
| Build fails | Open the build log in Render and read the last red lines. Check that the Build Command is exactly `npm run build:host` |
| Page loads but says "Cannot reach the server" | `SERVE_CLIENT` must be `true`, and the log must show `TrueStory API running` |
| Server stops at start with "Missing JWT_SECRET" | Add the `JWT_SECRET` variable |
| No Moderation link for the admin | Check the three `ADMIN_*` values; the log shows `Moderator account ready` or the reason it failed |
| "Too many attempts" on login | Wait a few minutes (limit: 30 attempts per 15 minutes per address) |
| The site is slow for the first request | It was asleep, wait about a minute |
