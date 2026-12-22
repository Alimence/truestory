# Requirements

TrueStory is a social platform for verified event facts. Users open an event page
and post claims, questions, answers and evidence. Voting makes the best-supported
facts rise to the top.

## Who uses it
| Role | What they do |
|---|---|
| Visitor | Reads events, communities, threads and profiles |
| Member | Posts, votes, comments, reports content (needs an account) |
| Moderator | Reviews reports, hides or restores content |

## Functional requirements (from the assignment)

| # | Requirement | Status | Where |
|---|---|---|---|
| R1 | Event pages where users post claims, questions, answers and evidence | Done | `EventPage`, `/events/:id/posts` |
| R2 | Communities by topic with threads and comments (like Reddit) | Done | `CommunityPage`, `ThreadPage`, `/communities`, `/threads` |
| R3 | Voting so the best-supported facts rise to the top | Done | `VoteButtons`, `/posts/:id/vote`, ranking rules in `05-ranking-rules.md` |
| R4 | User profiles and reputation | Done | `ProfilePage`, `/users/:username`, rules in `06-moderation-and-reputation.md` |
| R5 | Reporting and moderation of false or harmful posts | Done | `ReportButton`, `ModerationPage`, `/reports`, `/moderation/*` |
| R6 | Sprint 3 prototype: an event page with posts and voting | Done | everything above |

## Additional requirements we added
- Registration and login with hashed passwords and tokens
- Claim status labels (Supported, Unverified, Disputed) so readers see the verdict at a glance
- A visible explanation of every ranking score (votes plus evidence bonus)
- Automatic safety checks on every input (length limits, link checks, one vote per user per post)

## Non-functional requirements
- **Understandable code:** small files, one job each, comments where the reason is not obvious
- **Safe by default:** passwords hashed with bcrypt, SQL queries use placeholders, links limited to http/https, rate limit on login and registration
- **Runs anywhere:** one command per part, SQLite database needs no installation
- **Tested:** automatic backend tests (`npm test` in `server`) and a manual checklist (`08-test-plan.md`)

## Out of scope (future work)
- Voting on threads and comments, nested replies
- Email verification and password reset
- Judging the quality of evidence links automatically
- Weighting votes by reputation
- Appeals against moderation decisions
