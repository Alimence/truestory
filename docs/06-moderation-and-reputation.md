# Reporting, moderation and reputation

## Reporting
Any logged-in user can report a post (claim, question or answer), a thread or a comment.

- Reasons: false information, harmful or dangerous, spam or advertising, something else
- Optional details, up to 500 characters
- You cannot report your own content, and you can report an item only once
- Reporting changes nothing visible: content stays up until a moderator decides

## Moderation
Moderators and admins see the **Moderation** page, with:
1. **Reported items:** one card per item that has open reports, most reported first. Each shows the text, the author, where it was posted, and every report with its reason and reporter.
2. **Hidden items:** everything currently hidden, each with a Restore button.

Decisions:
| Action | Effect |
|---|---|
| Hide it | The item disappears for everyone (its answers or comments with it). Open reports are closed as "actioned". The author loses reputation. |
| Dismiss reports | The item stays. Open reports are closed as "dismissed". |
| Restore | A hidden item comes back and the author's reputation is recalculated. |

Every decision is saved in `moderation_actions` (who, what, when, optional note).
Hidden items cannot be voted on or answered.

### How someone becomes a moderator
There is no public way. An administrator runs, on the server:
```
npm run make-moderator -- <username>
```
(add `user` as a second word to remove the role).

## Reputation
```
reputation = net votes your visible posts received from other people
             - 5 for every post, thread or comment a moderator has hidden
             (never below 0)
```
- Votes you cast on your own posts are ignored.
- Votes on hidden posts stop counting while the post is hidden.
- It is recalculated whenever a vote is cast and whenever a moderator hides or restores something.
- It is shown on profiles and next to author names.

## Why this design
- Hiding (not deleting) keeps a record and allows mistakes to be undone.
- Reputation rewards content other people find valuable and discourages content moderators remove.
- Ignoring self-votes and requiring a second person's vote makes reputation harder to inflate alone.

## Known limits and future work
- No appeals process yet: a user cannot contest a hide.
- No automatic hiding at a report threshold (moderators decide every case).
- No notification to the author when something is hidden.
- Reputation does not yet unlock privileges (such as weighted votes).
