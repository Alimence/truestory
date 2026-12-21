# Ranking and status rules

## Goal
Facts that are backed by evidence should rise above popular but unsupported claims.

## Ranking score (claims)
```
ranking score = (upvotes - downvotes) + evidence bonus
evidence bonus = 3 points per evidence link, at most 2 links counted (maximum +6)
```
Questions and answers are ranked by votes only. Ties are broken by age (older post first).
The "Newest" view sorts by time instead.

Every claim shows its own arithmetic, for example
`Ranking score 6 = votes 3 + evidence 3`, so readers can see why it sits where it does.

## Claim status
| Status | Condition |
|---|---|
| Disputed | vote score is -2 or lower |
| Supported | at least 1 evidence link and a vote score of 2 or more |
| Unverified | every other claim |

## Worked example (the demo data)
| Claim | Votes | Evidence bonus | Ranking score | Status |
|---|---|---|---|---|
| Bridge closed at 9:00 AM, cracks found | 3 | +3 | 6 | Supported |
| City announced reopening next Friday | 0 | +3 | 3 | Unverified |
| Local radio says closed for a week (no source) | 2 | 0 | 2 | Unverified |
| Bridge collapsed, many injured (no source) | -2 | 0 | -2 | Disputed |

With votes only, the radio rumor (2 votes) would rank above the city announcement (0 votes).
With the evidence bonus the sourced claim ranks higher.

## Why these choices
- The bonus is capped so nobody can win by attaching many links.
- Evidence gives a head start, not a veto. Enough votes can still overrule a source
  (a rumor with 5 votes beats a sourced claim with 1 vote), so the community can correct bad or irrelevant evidence.
- Scores are calculated from individual vote rows, so they cannot drift.
- The two numbers (3 points, 2 links) are constants at the top of `events.controller.js`, one place to change.

## Known limits and future work
- The quality of a link is not checked: any http or https link counts.
- All votes count the same. A later version could weight votes by reputation, with a cap on influence.
- No protection against groups of accounts voting together (brigading).
- Users cannot vote on the evidence itself.
