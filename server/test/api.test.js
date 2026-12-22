// Run with:  npm test
// Uses an in-memory database, so your real data is never touched.
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret';
process.env.DB_FILE = ':memory:';
process.env.AUTH_RATE_LIMIT_MAX = '1000';

import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';

const { default: app } = await import('../src/app.js');
const { default: db } = await import('../src/db/database.js');
const { rateLimit } = await import('../src/middleware/rateLimit.js');
const { bootstrapModerator } = await import('../src/db/bootstrap.js');

let server;
let base;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.closeAllConnections?.();
  server.close();
});

async function api(method, path, { token, body, raw } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      ...(raw === undefined ? { 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: raw !== undefined ? raw : body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

let counter = 0;
async function newUser(prefix = 'user') {
  counter += 1;
  const username = `${prefix}${counter}`;
  const { status, data } = await api('POST', '/auth/register', {
    body: { username, email: `${username}@test.com`, password: 'password123' },
  });
  assert.equal(status, 201);
  return { username, token: data.token, id: data.user.id };
}

const ids = (posts) => posts.map((p) => p.id);

describe('basics', () => {
  test('health, root and unknown routes', async () => {
    assert.deepEqual((await api('GET', '/health')).data, { status: 'ok', service: 'truestory-api' });
    assert.equal((await api('GET', '/')).status, 200);
    const missing = await api('GET', '/nope');
    assert.equal(missing.status, 404);
    assert.equal(missing.data.error, 'Not found');
  });

  test('invalid JSON gives a clean 400', async () => {
    const res = await api('POST', '/auth/login', { raw: '{not json' });
    assert.equal(res.status, 400);
    assert.match(res.data.error, /not valid JSON/);
  });

  test('rate limiter blocks after the maximum', () => {
    const limiter = rateLimit({ windowMs: 60000, max: 2 });
    const req = { ip: '1.2.3.4' };
    let blocked = null;
    const res = {
      set() {},
      status(code) { blocked = code; return this; },
      json() {},
    };
    let passed = 0;
    for (let i = 0; i < 3; i++) limiter(req, res, () => { passed += 1; });
    assert.equal(passed, 2);
    assert.equal(blocked, 429);
  });
});

describe('reading seeded data', () => {
  test('events list shows counts of visible claims and questions', async () => {
    const { status, data } = await api('GET', '/events');
    assert.equal(status, 200);
    assert.equal(data.length, 1);
    assert.equal(data[0].claim_count, 4);
    assert.equal(data[0].question_count, 1);
  });

  test('one event, plus 400 and 404', async () => {
    assert.equal((await api('GET', '/events/1')).data.created_by, 'amina');
    assert.equal((await api('GET', '/events/abc')).status, 400);
    assert.equal((await api('GET', '/events/999')).status, 404);
    assert.equal((await api('GET', '/events/999/posts')).status, 404);
  });

  test('evidence-aware ranking order, scores and statuses', async () => {
    const { data } = await api('GET', '/events/1/posts');
    assert.deepEqual(ids(data), [1, 3, 6, 4, 2]);
    assert.deepEqual(data.map((p) => p.rank_score), [6, 3, 2, 0, -2]);

    const byId = Object.fromEntries(data.map((p) => [p.id, p]));
    assert.equal(byId[1].status, 'supported');
    assert.equal(byId[3].status, 'unverified');
    assert.equal(byId[6].status, 'unverified');
    assert.equal(byId[2].status, 'disputed');
    assert.equal(byId[4].status, null);
    assert.equal(byId[1].evidence_bonus, 3);
    assert.equal(byId[1].evidence.length, 1);
    assert.deepEqual(ids(byId[4].answers), [5]);
  });

  test('sorting by newest', async () => {
    const { data } = await api('GET', '/events/1/posts?sort=new');
    assert.deepEqual(ids(data), [6, 4, 3, 2, 1]);
    // an unknown sort falls back to the default instead of breaking
    const fallback = await api('GET', '/events/1/posts?sort=DROP');
    assert.deepEqual(ids(fallback.data), [1, 3, 6, 4, 2]);
  });
});

describe('accounts', () => {
  test('register validation', async () => {
    const bad = (body) => api('POST', '/auth/register', { body });
    assert.equal((await bad({ username: 'a', email: 'a@b.com', password: 'password123' })).status, 400);
    assert.equal((await bad({ username: 'valid_name', email: 'nope', password: 'password123' })).status, 400);
    assert.equal((await bad({ username: 'valid_name', email: 'v@b.com', password: 'short' })).status, 400);
    assert.equal((await bad({})).status, 400);
  });

  test('register, duplicates, login and /auth/me', async () => {
    const reg = await api('POST', '/auth/register', {
      body: { username: 'Alice_W', email: 'Alice@Test.com', password: 'password123' },
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.data.user.role, 'user');
    assert.ok(reg.data.token);

    // same username in different case, and same email, are both rejected
    const dupName = await api('POST', '/auth/register', {
      body: { username: 'alice_w', email: 'other@test.com', password: 'password123' },
    });
    assert.equal(dupName.status, 409);
    const dupMail = await api('POST', '/auth/register', {
      body: { username: 'someone', email: 'alice@test.com', password: 'password123' },
    });
    assert.equal(dupMail.status, 409);

    const login = await api('POST', '/auth/login', { body: { email: 'alice@test.com', password: 'password123' } });
    assert.equal(login.status, 200);
    const me = await api('GET', '/auth/me', { token: login.data.token });
    assert.equal(me.data.username, 'Alice_W');
    assert.equal((await api('GET', '/auth/me')).status, 401);
    assert.equal((await api('GET', '/auth/me', { token: 'garbage' })).status, 401);
  });

  test('wrong password and unknown email give the same answer', async () => {
    const wrong = await api('POST', '/auth/login', { body: { email: 'alice@test.com', password: 'badbadbad' } });
    const unknown = await api('POST', '/auth/login', { body: { email: 'ghost@test.com', password: 'password123' } });
    assert.equal(wrong.status, 401);
    assert.equal(unknown.status, 401);
    assert.equal(wrong.data.error, unknown.data.error);
  });

  test('the seeded demo users cannot be logged into', async () => {
    const res = await api('POST', '/auth/login', { body: { email: 'amina@example.com', password: 'placeholder' } });
    assert.equal(res.status, 401);
  });
});

describe('posting', () => {
  test('requires login and validates input', async () => {
    const u = await newUser();
    assert.equal((await api('POST', '/events/1/posts', { body: { type: 'claim', body: 'hello world' } })).status, 401);

    const post = (body) => api('POST', '/events/1/posts', { token: u.token, body });
    assert.equal((await post({ type: 'answer', body: 'hello world' })).status, 400);
    assert.equal((await post({ type: 'claim', body: 'hey' })).status, 400);
    assert.equal((await post({ type: 'claim', body: 'x'.repeat(1001) })).status, 400);
    assert.equal((await post({ type: 'claim', body: 'A fine claim', evidenceUrl: 'javascript:alert(1)' })).status, 400);
    assert.equal((await post({ type: 'question', body: 'A fine question?', evidenceUrl: 'https://example.com' })).status, 400);
    assert.equal((await api('POST', '/events/999/posts', { token: u.token, body: { type: 'claim', body: 'hello world' } })).status, 404);
  });

  test('a claim with evidence gets the evidence bonus', async () => {
    const u = await newUser();
    const created = await api('POST', '/events/1/posts', {
      token: u.token,
      body: {
        type: 'claim',
        body: 'The city confirmed the inspection date.',
        evidenceUrl: 'https://example.com/inspection',
        evidenceDescription: 'Inspection notice',
      },
    });
    assert.equal(created.status, 201);

    const { data } = await api('GET', '/events/1/posts');
    const mine = data.find((p) => p.id === created.data.id);
    assert.equal(mine.evidence.length, 1);
    assert.equal(mine.evidence[0].description, 'Inspection notice');
    assert.equal(mine.evidence_bonus, 3);
    assert.equal(mine.rank_score, 3);
    assert.equal(mine.status, 'unverified');
  });

  test('the evidence bonus stops at two links', async () => {
    // Only one link can be sent per post by the form, so check the cap in SQL terms:
    // a claim with three evidence rows still gets at most +6.
    const u = await newUser();
    const created = await api('POST', '/events/1/posts', {
      token: u.token,
      body: { type: 'claim', body: 'Claim with many sources', evidenceUrl: 'https://example.com/1' },
    });
    db.prepare('INSERT INTO evidence (post_id, url) VALUES (?, ?), (?, ?)')
      .run(created.data.id, 'https://example.com/2', created.data.id, 'https://example.com/3');
    const { data } = await api('GET', '/events/1/posts');
    const mine = data.find((p) => p.id === created.data.id);
    assert.equal(mine.evidence.length, 3);
    assert.equal(mine.evidence_bonus, 6);
  });
});

describe('answers', () => {
  test('answer a question, but not a claim', async () => {
    const u = await newUser();
    assert.equal((await api('POST', '/posts/4/answers', { body: { body: 'Some answer text' } })).status, 401);
    assert.equal((await api('POST', '/posts/1/answers', { token: u.token, body: { body: 'Answering a claim' } })).status, 400);
    assert.equal((await api('POST', '/posts/999/answers', { token: u.token, body: { body: 'Nothing here' } })).status, 404);
    assert.equal((await api('POST', '/posts/4/answers', { token: u.token, body: { body: 'x' } })).status, 400);

    const ok = await api('POST', '/posts/4/answers', { token: u.token, body: { body: 'Hospital says no injuries.' } });
    assert.equal(ok.status, 201);

    const { data } = await api('GET', '/events/1/posts');
    const question = data.find((p) => p.id === 4);
    assert.ok(ids(question.answers).includes(ok.data.id));
  });
});

describe('voting and reputation', () => {
  test('vote rules: login, valid values, one vote per user, change, remove', async () => {
    const u = await newUser();
    assert.equal((await api('POST', '/posts/2/vote', { body: { value: 1 } })).status, 401);
    assert.equal((await api('POST', '/posts/2/vote', { token: u.token, body: { value: 5 } })).status, 400);
    assert.equal((await api('POST', '/posts/999/vote', { token: u.token, body: { value: 1 } })).status, 404);

    // claim 2 starts at -2
    const up = await api('POST', '/posts/2/vote', { token: u.token, body: { value: 1 } });
    assert.equal(up.data.score, -1);
    const again = await api('POST', '/posts/2/vote', { token: u.token, body: { value: 1 } });
    assert.equal(again.data.score, -1);
    assert.equal(again.data.upvotes, 1);

    const down = await api('POST', '/posts/2/vote', { token: u.token, body: { value: -1 } });
    assert.equal(down.data.score, -3);
    assert.equal(down.data.downvotes, 3);

    const mine = (await api('GET', '/events/1/posts', { token: u.token })).data.find((p) => p.id === 2);
    assert.equal(mine.my_vote, -1);

    const removed = await api('POST', '/posts/2/vote', { token: u.token, body: { value: 0 } });
    assert.equal(removed.data.score, -2);
    const anon = (await api('GET', '/events/1/posts')).data.find((p) => p.id === 2);
    assert.equal(anon.my_vote, null);
  });

  test('evidence gives a head start, but enough votes can overrule it', async () => {
    const author = await newUser();
    const voters = [];
    for (let i = 0; i < 5; i++) voters.push(await newUser('voter'));

    const sourced = await api('POST', '/events/1/posts', {
      token: author.token,
      body: { type: 'claim', body: 'Sourced claim for ranking test', evidenceUrl: 'https://example.com/src' },
    });
    const rumor = await api('POST', '/events/1/posts', {
      token: author.token,
      body: { type: 'claim', body: 'Unsourced rumor for ranking test' },
    });

    const vote = (user, postId) => api('POST', `/posts/${postId}/vote`, { token: user.token, body: { value: 1 } });
    const order = async () => ids((await api('GET', '/events/1/posts')).data);
    const before = async (a, b) => { const o = await order(); return o.indexOf(a) < o.indexOf(b); };

    await vote(voters[0], sourced.data.id);                  // sourced: 1 vote + 3 = 4
    for (const v of voters.slice(0, 3)) await vote(v, rumor.data.id); // rumor: 3 votes = 3
    assert.equal(await before(sourced.data.id, rumor.data.id), true);

    await vote(voters[3], rumor.data.id);
    await vote(voters[4], rumor.data.id);                    // rumor: 5 > 4
    assert.equal(await before(rumor.data.id, sourced.data.id), true);
  });

  test('reputation counts votes from others, not from yourself', async () => {
    const author = await newUser('rep');
    const fan = await newUser('fan');
    const created = await api('POST', '/events/1/posts', {
      token: author.token,
      body: { type: 'claim', body: 'A claim that earns reputation' },
    });
    const postId = created.data.id;

    await api('POST', `/posts/${postId}/vote`, { token: author.token, body: { value: 1 } });
    assert.equal((await api('GET', `/users/${author.username}`)).data.reputation, 0);

    await api('POST', `/posts/${postId}/vote`, { token: fan.token, body: { value: 1 } });
    assert.equal((await api('GET', `/users/${author.username}`)).data.reputation, 1);
    const me = await api('GET', '/auth/me', { token: author.token });
    assert.equal(me.data.reputation, 1);
  });
});

describe('events', () => {
  test('create an event', async () => {
    const u = await newUser();
    assert.equal((await api('POST', '/events', { body: { title: 'New event title', description: 'A long enough description.' } })).status, 401);
    assert.equal((await api('POST', '/events', { token: u.token, body: { title: 'x', description: 'A long enough description.' } })).status, 400);
    assert.equal((await api('POST', '/events', { token: u.token, body: { title: 'Valid title', description: 'short' } })).status, 400);

    const ok = await api('POST', '/events', {
      token: u.token,
      body: { title: 'Storm damage in Demo City', description: 'What do we know about the storm damage?' },
    });
    assert.equal(ok.status, 201);
    const list = await api('GET', '/events');
    assert.equal(list.data[0].id, ok.data.id); // newest first
    assert.equal((await api('GET', `/events/${ok.data.id}/posts`)).data.length, 0);
  });
});

describe('profiles', () => {
  test('profile of a seeded user', async () => {
    const { status, data } = await api('GET', '/users/amina');
    assert.equal(status, 200);
    assert.equal(data.stats.claims, 1);
    assert.equal(data.stats.answers, 1);
    assert.equal(data.stats.supportedClaims, 1);
    assert.ok(data.recent.length >= 2);
    assert.equal((await api('GET', '/users/AMINA')).status, 200); // case-insensitive
    assert.equal((await api('GET', '/users/nobody_here')).status, 404);
    assert.equal(data.email, undefined); // never expose email addresses
  });
});

describe('reporting and moderation', () => {
  async function makeClaim(author, text = 'A claim that might get reported') {
    const r = await api('POST', '/events/1/posts', { token: author.token, body: { type: 'claim', body: text } });
    return r.data.id;
  }
  const report = (user, targetType, targetId, reason = 'false_information', details) =>
    api('POST', '/reports', { token: user.token, body: { targetType, targetId, reason, details } });

  async function moderator() {
    const m = await newUser('mod');
    db.prepare("UPDATE users SET role = 'moderator' WHERE id = ?").run(m.id);
    return m;
  }

  test('report validation', async () => {
    const author = await newUser();
    const other = await newUser();
    const postId = await makeClaim(author);

    assert.equal((await api('POST', '/reports', { body: { targetType: 'post', targetId: postId, reason: 'spam' } })).status, 401);
    assert.equal((await report(other, 'planet', postId)).status, 400);
    assert.equal((await report(other, 'post', 'abc')).status, 400);
    assert.equal((await report(other, 'post', postId, 'rude')).status, 400);
    assert.equal((await report(other, 'post', 99999)).status, 404);
    assert.equal((await report(author, 'post', postId)).status, 400); // own content
    assert.equal((await report(other, 'post', postId, 'spam', 'x'.repeat(501))).status, 400);

    assert.equal((await report(other, 'post', postId, 'spam', 'Looks like an advert')).status, 201);
    assert.equal((await report(other, 'post', postId)).status, 409); // already reported
  });

  test('only moderators can see the queue', async () => {
    const u = await newUser();
    assert.equal((await api('GET', '/moderation/queue')).status, 401);
    assert.equal((await api('GET', '/moderation/queue', { token: u.token })).status, 403);
    assert.equal((await api('POST', '/moderation/resolve', { token: u.token, body: {} })).status, 403);
    const m = await moderator();
    assert.equal((await api('GET', '/moderation/queue', { token: m.token })).status, 200);
  });

  test('hide a reported post, then restore it', async () => {
    const author = await newUser('author');
    const r1 = await newUser();
    const r2 = await newUser();
    const m = await moderator();
    const postId = await makeClaim(author, 'A false claim to be hidden');

    await report(r1, 'post', postId, 'false_information');
    await report(r2, 'post', postId, 'harmful', 'Could cause panic');

    const queue = (await api('GET', '/moderation/queue', { token: m.token })).data;
    const item = queue.find((q) => q.targetType === 'post' && q.targetId === postId);
    assert.equal(item.reportCount, 2);
    assert.equal(item.target.author, author.username);
    assert.equal(item.reports.length, 2);

    // Give the author reputation: 7 upvotes on this post and 6 on another post that stays
    const keepId = await makeClaim(author, 'A solid claim that stays visible');
    const fanIds = [];
    for (let i = 0; i < 7; i++) {
      const info = db
        .prepare('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)')
        .run(`fan_${postId}_${i}`, `fan_${postId}_${i}@test.com`, 'x');
      fanIds.push(Number(info.lastInsertRowid));
    }
    const addVote = db.prepare('INSERT INTO votes (post_id, user_id, value) VALUES (?, ?, 1)');
    for (const f of fanIds) addVote.run(postId, f);
    for (const f of fanIds.slice(0, 6)) addVote.run(keepId, f);
    await api('POST', `/posts/${postId}/vote`, { token: r1.token, body: { value: 1 } }); // refreshes reputation
    const repBefore = (await api('GET', `/users/${author.username}`)).data.reputation;
    assert.equal(repBefore, 14); // 8 votes on the reported post + 6 on the other

    const hide = await api('POST', '/moderation/resolve', {
      token: m.token,
      body: { targetType: 'post', targetId: postId, action: 'hide', note: 'Misleading' },
    });
    assert.equal(hide.status, 200);

    // gone from the event page, gone from the queue, listed as hidden
    assert.ok(!ids((await api('GET', '/events/1/posts')).data).includes(postId));
    const queueAfter = (await api('GET', '/moderation/queue', { token: m.token })).data;
    assert.ok(!queueAfter.some((q) => q.targetId === postId && q.targetType === 'post'));
    const hidden = (await api('GET', '/moderation/hidden', { token: m.token })).data;
    assert.ok(hidden.some((h) => h.targetId === postId && h.targetType === 'post'));

    // hidden posts cannot be voted on, and cost the author reputation
    assert.equal((await api('POST', `/posts/${postId}/vote`, { token: r2.token, body: { value: 1 } })).status, 404);
    // the hidden post's votes stop counting (8 lost) and the penalty applies: 6 - 5
    assert.equal((await api('GET', `/users/${author.username}`)).data.reputation, 1);

    // the moderator's action is logged
    const logged = db
      .prepare("SELECT COUNT(*) AS n FROM moderation_actions WHERE target_type = 'post' AND target_id = ? AND action = 'hide'")
      .get(postId).n;
    assert.equal(logged, 1);
    const statuses = db.prepare('SELECT DISTINCT status FROM reports WHERE target_id = ? AND target_type = ?').all(postId, 'post');
    assert.deepEqual(statuses.map((s) => s.status), ['actioned']);

    // restore
    assert.equal((await api('POST', '/moderation/resolve', { token: m.token, body: { targetType: 'post', targetId: postId, action: 'restore' } })).status, 200);
    assert.ok(ids((await api('GET', '/events/1/posts')).data).includes(postId));
    assert.equal((await api('GET', `/users/${author.username}`)).data.reputation, 14);
    assert.equal((await api('POST', '/moderation/resolve', { token: m.token, body: { targetType: 'post', targetId: postId, action: 'restore' } })).status, 400);
  });

  test('dismissing a report keeps the post visible', async () => {
    const author = await newUser();
    const reporter = await newUser();
    const m = await moderator();
    const postId = await makeClaim(author, 'A perfectly fine claim');
    await report(reporter, 'post', postId, 'spam');

    const resolveBody = (action) => ({ token: m.token, body: { targetType: 'post', targetId: postId, action } });
    assert.equal((await api('POST', '/moderation/resolve', { token: m.token, body: { targetType: 'post', targetId: postId, action: 'explode' } })).status, 400);
    assert.equal((await api('POST', '/moderation/resolve', resolveBody('dismiss'))).status, 200);
    assert.ok(ids((await api('GET', '/events/1/posts')).data).includes(postId));
    // nothing left to dismiss
    assert.equal((await api('POST', '/moderation/resolve', resolveBody('dismiss'))).status, 400);
    assert.equal((await api('POST', '/moderation/resolve', { token: m.token, body: { targetType: 'post', targetId: 99999, action: 'hide' } })).status, 404);
  });

  test('hiding a question also hides its answers and blocks new answers', async () => {
    const author = await newUser();
    const m = await moderator();
    const q = await api('POST', '/events/1/posts', { token: author.token, body: { type: 'question', body: 'A question to be hidden?' } });
    const a = await api('POST', `/posts/${q.data.id}/answers`, { token: author.token, body: { body: 'An answer to it' } });
    assert.equal(a.status, 201);

    await api('POST', '/moderation/resolve', { token: m.token, body: { targetType: 'post', targetId: q.data.id, action: 'hide' } });
    const posts = (await api('GET', '/events/1/posts')).data;
    assert.ok(!ids(posts).includes(q.data.id));
    assert.ok(!posts.some((p) => p.answers.some((x) => x.id === a.data.id)));
    assert.equal((await api('POST', `/posts/${q.data.id}/answers`, { token: author.token, body: { body: 'Too late for this' } })).status, 404);
  });

  test('threads and comments can be reported and hidden too', async () => {
    const author = await newUser();
    const reporter = await newUser();
    const m = await moderator();
    const thread = await api('POST', '/communities/1/threads', { token: author.token, body: { title: 'A thread title', body: 'Thread text here' } });
    const comment = await api('POST', `/threads/${thread.data.id}/comments`, { token: author.token, body: { body: 'A rude comment' } });

    assert.equal((await report(reporter, 'comment', comment.data.id, 'harmful')).status, 201);
    await api('POST', '/moderation/resolve', { token: m.token, body: { targetType: 'comment', targetId: comment.data.id, action: 'hide' } });
    const afterComment = (await api('GET', `/threads/${thread.data.id}`)).data;
    assert.equal(afterComment.comments.length, 0);

    assert.equal((await report(reporter, 'thread', thread.data.id, 'spam')).status, 201);
    await api('POST', '/moderation/resolve', { token: m.token, body: { targetType: 'thread', targetId: thread.data.id, action: 'hide' } });
    assert.equal((await api('GET', `/threads/${thread.data.id}`)).status, 404);
    const community = (await api('GET', '/communities/1')).data;
    assert.ok(!community.threads.some((t) => t.id === thread.data.id));
  });
});

describe('communities, threads and comments', () => {
  test('list and view seeded communities', async () => {
    const list = (await api('GET', '/communities')).data;
    assert.equal(list.length >= 2, true);
    const c = (await api('GET', '/communities/1')).data;
    assert.equal(c.threads.length >= 1, true);
    assert.equal((await api('GET', '/communities/999')).status, 404);
    assert.equal((await api('GET', '/communities/abc')).status, 400);
  });

  test('create a community, a thread and a comment', async () => {
    const u = await newUser();
    assert.equal((await api('POST', '/communities', { body: { name: 'Health facts', description: 'Checking health claims.' } })).status, 401);
    assert.equal((await api('POST', '/communities', { token: u.token, body: { name: 'ab', description: 'Checking health claims.' } })).status, 400);

    const c = await api('POST', '/communities', { token: u.token, body: { name: 'Health facts', description: 'Checking health claims.' } });
    assert.equal(c.status, 201);
    assert.equal((await api('POST', '/communities', { token: u.token, body: { name: 'health FACTS', description: 'Checking health claims.' } })).status, 409);

    const bad = await api('POST', `/communities/${c.data.id}/threads`, { token: u.token, body: { title: 'Hi', body: 'Short title above' } });
    assert.equal(bad.status, 400);
    const t = await api('POST', `/communities/${c.data.id}/threads`, { token: u.token, body: { title: 'Is this study reliable?', body: 'Sharing a link to a new study.' } });
    assert.equal(t.status, 201);
    assert.equal((await api('POST', '/communities/999/threads', { token: u.token, body: { title: 'Is this study reliable?', body: 'Sharing a link to a new study.' } })).status, 404);

    assert.equal((await api('POST', `/threads/${t.data.id}/comments`, { body: { body: 'Nice question' } })).status, 401);
    assert.equal((await api('POST', `/threads/${t.data.id}/comments`, { token: u.token, body: { body: '' } })).status, 400);
    assert.equal((await api('POST', '/threads/999/comments', { token: u.token, body: { body: 'Nice question' } })).status, 404);
    const cm = await api('POST', `/threads/${t.data.id}/comments`, { token: u.token, body: { body: 'Check the sample size first.' } });
    assert.equal(cm.status, 201);

    const thread = (await api('GET', `/threads/${t.data.id}`)).data;
    assert.equal(thread.comments.length, 1);
    assert.equal(thread.community_name, 'Health facts');
    const community = (await api('GET', `/communities/${c.data.id}`)).data;
    assert.equal(community.threads[0].comment_count, 1);
  });
});

describe('moderator account from settings', () => {
  test('creates a working moderator, updates it on restart, and rejects bad settings', async () => {
    const settings = { username: 'boot_admin', email: 'Boot.Admin@Test.com', password: 'a-long-password-1' };
    bootstrapModerator(db, settings);

    const login = await api('POST', '/auth/login', { body: { email: 'boot.admin@test.com', password: settings.password } });
    assert.equal(login.status, 200);
    assert.equal(login.data.user.role, 'moderator');
    assert.equal((await api('GET', '/moderation/queue', { token: login.data.token })).status, 200);

    // running it again (a restart) updates the same account instead of creating a second one
    bootstrapModerator(db, { ...settings, password: 'another-long-password-2' });
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM users WHERE username = ?').get('boot_admin').n, 1);
    assert.equal((await api('POST', '/auth/login', { body: { email: 'boot.admin@test.com', password: settings.password } })).status, 401);
    assert.equal((await api('POST', '/auth/login', { body: { email: 'boot.admin@test.com', password: 'another-long-password-2' } })).status, 200);

    assert.throws(() => bootstrapModerator(db, { ...settings, password: 'short' }), /ADMIN_PASSWORD/);
    assert.throws(() => bootstrapModerator(db, { ...settings, username: 'x' }), /ADMIN_USERNAME/);
    assert.throws(() => bootstrapModerator(db, { username: 'amina', email: 'new@test.com', password: 'a-long-password-1' }), /belongs to another account/);
    assert.equal(bootstrapModerator(db, {}), null); // nothing configured: does nothing
  });
});
