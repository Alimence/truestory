# Test plan

## 1. Automatic backend tests
```
cd server
npm test
```
Uses an in-memory database. Expected: all tests pass (29 at the time of writing).
Covers accounts, validation, ranking and statuses, posting, answers, voting, reputation,
communities, reporting, moderation, the moderator-from-settings feature and the rate limiter.

## 2. Build checks
```
cd client
npm run lint
npm run build
```
Expected: no warnings or errors, and a `dist` folder.

## 3. Manual checklist (browser)
Run the server and the client, then tick each line.

**Visitor**
- [ ] Home page lists the demo event and the communities
- [ ] Event page order: sourced claim first, radio rumor third, disputed claim last
- [ ] Clicking a vote arrow shows "Please log in to vote."
- [ ] Forms are replaced by "Log in or register" messages
- [ ] A profile page opens from an author name and does not show an email address
- [ ] An unknown address (`#/nonsense`) shows a friendly page

**Accounts**
- [ ] Registering with a short password shows an error
- [ ] Registering twice with the same username or email shows an error
- [ ] After registering you are logged in, and still logged in after a reload
- [ ] Wrong password shows "Invalid email or password"
- [ ] Log out and log in again work

**Events and posts**
- [ ] Open a new event and see it on the home page
- [ ] Post a claim with a link: it shows the link and `evidence 3`
- [ ] Post a claim with `javascript:alert(1)` as the link: it is rejected
- [ ] Post a question and answer it
- [ ] "Newest" and "Best supported" change the order

**Voting**
- [ ] Up, up again (removes), down (switches): scores and ranking update each time
- [ ] The chosen arrow stays highlighted after a reload

**Communities**
- [ ] Create a community, a thread and a comment
- [ ] A duplicate community name is rejected

**Reporting and moderation**
- [ ] You do not see Report on your own posts
- [ ] Report a post: the message changes to "Reported"
- [ ] A normal member sees "moderators only" on the moderation page
- [ ] Moderator: the report appears; Hide removes the post from the event page
- [ ] Restore brings it back; Dismiss keeps a post visible
- [ ] Author reputation drops after a hide and recovers after a restore

**Layout**
- [ ] On a phone-sized window there is no sideways scrolling
- [ ] You can reach every button with the Tab key

## 4. After deploying
Use the smoke test in `09-deployment.md`.
