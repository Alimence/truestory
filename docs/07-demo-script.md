# Demo script (about 5 minutes)

**Before the demo**
1. Start the server and the client (see the README). Use a fresh database so the demo data is there:
   stop the server and delete `server/truestory.db`, then start it again.
2. Register two accounts in the browser (for example `demo_user` and `demo_mod`).
3. Make one of them a moderator: `cd server`, then `npm run make-moderator -- demo_mod`.
4. Open two browser windows (or one normal and one private) so you can switch between the member and the moderator.

**1. The idea (30 seconds)**
"TrueStory is like Reddit, but ranked by evidence. Facts with sources rise above rumors."

**2. The event page (1 minute)**
- Open "Riverside Bridge closure". Point out the order: the sourced claim is first.
- Show the line under each claim: `Ranking score 6 = votes 3 + evidence 3`.
- Point at the status labels: Supported, Unverified, Disputed.
- Key moment: the radio rumor has more votes (2) than the city announcement (0), but ranks below it because it has no source.

**3. Voting (1 minute)** (logged in as the member)
- Upvote the radio rumor and watch the score change. Click again to remove the vote.
- Switch from up to down.
- "One vote per person is enforced by the database itself."
- Optional: show that enough votes can still overrule a source ("evidence is a head start, not a veto").

**4. Posting (1 minute)**
- Post a claim with an evidence link and show it appears with +3.
- Post a question, answer it, vote on the answer.

**5. Communities (30 seconds)**
- Open a community, start a thread, add a comment.

**6. Reporting and moderation (1 minute)**
- As the member, report "The bridge collapsed completely..." as false information.
- Switch to the moderator window, open Moderation, show the report, click Hide it.
- Show the post is gone from the event page, then Restore it.
- Open a profile and show reputation.

**7. Closing (30 seconds)**
"Built with React, Express and SQLite. Passwords are hashed, every input is checked on the server, and the backend has automated tests."

**If something goes wrong:** reload the page, and check that the server terminal shows no red text.
