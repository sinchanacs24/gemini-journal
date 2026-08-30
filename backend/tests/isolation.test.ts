/**
 * The security test that matters most: user B must not be able to reach user A's
 * data by any route, id, body field, or query parameter.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { auth } from './helpers.js';
import { createApp } from '../src/app.js';
import { setStore } from '../src/services/store.js';
import { createMemoryStore } from '../src/services/memoryStore.js';
import { __resetRateLimits } from '../src/middleware/rateLimit.js';

const app = createApp();
const USER_A = 'user-alice';
const USER_B = 'user-bob';

let entryA: { id: string };
let convoA: { id: string };
let goalA: { id: string };

beforeEach(async () => {
  setStore(createMemoryStore());
  __resetRateLimits();

  const entry = await request(app).post('/api/journals').set(auth(USER_A))
    .send({ title: 'Alice private entry', summary: 'Only Alice should see this.' });
  entryA = entry.body.entry;

  const convo = await request(app).post('/api/conversations').set(auth(USER_A))
    .send({ message: 'Something on my mind.' });
  convoA = convo.body.conversation;

  const goal = await request(app).post('/api/goals').set(auth(USER_A))
    .send({ title: 'Ship the project' });
  goalA = goal.body.goal;
});

describe('user B cannot reach user A data', () => {
  it('cannot read A journal entry by its real document id', async () => {
    const res = await request(app).get(`/api/journals/${entryA.id}`).set(auth(USER_B));
    expect(res.status).toBe(404);
    expect(JSON.stringify(res.body)).not.toContain('Alice private entry');
  });

  it('cannot update A journal entry', async () => {
    const res = await request(app).patch(`/api/journals/${entryA.id}`).set(auth(USER_B))
      .send({ title: 'Hijacked' });
    expect(res.status).toBe(404);

    const check = await request(app).get(`/api/journals/${entryA.id}`).set(auth(USER_A));
    expect(check.body.entry.title).toBe('Alice private entry');
  });

  it('cannot delete A journal entry', async () => {
    expect((await request(app).delete(`/api/journals/${entryA.id}`).set(auth(USER_B))).status).toBe(404);
    expect((await request(app).get(`/api/journals/${entryA.id}`).set(auth(USER_A))).status).toBe(200);
  });

  it('does not include A entries when B lists or searches', async () => {
    const list = await request(app).get('/api/journals').set(auth(USER_B));
    expect(list.body.entries).toHaveLength(0);

    const search = await request(app).get('/api/journals?q=Alice').set(auth(USER_B));
    expect(search.body.entries).toHaveLength(0);
  });

  it('ignores a uid supplied in the request body', async () => {
    // B claims to be A. Identity must come from the token, not the payload.
    const created = await request(app).post('/api/journals').set(auth(USER_B))
      .send({ uid: USER_A, userId: USER_A, title: 'Written as Bob' });
    expect(created.status).toBe(201);

    const aList = await request(app).get('/api/journals').set(auth(USER_A));
    expect(aList.body.entries.map((e: { title: string }) => e.title)).not.toContain('Written as Bob');

    const bList = await request(app).get('/api/journals').set(auth(USER_B));
    expect(bList.body.entries.map((e: { title: string }) => e.title)).toContain('Written as Bob');
  });

  it('ignores a uid supplied as a query parameter', async () => {
    const res = await request(app).get(`/api/journals?uid=${USER_A}&userId=${USER_A}`).set(auth(USER_B));
    expect(res.body.entries).toHaveLength(0);
  });

  it('cannot read or delete A conversation', async () => {
    expect((await request(app).get(`/api/conversations/${convoA.id}`).set(auth(USER_B))).status).toBe(404);
    expect((await request(app).delete(`/api/conversations/${convoA.id}`).set(auth(USER_B))).status).toBe(404);
    expect((await request(app).get(`/api/conversations/${convoA.id}`).set(auth(USER_A))).status).toBe(200);
  });

  it('cannot append a message to A conversation', async () => {
    const res = await request(app).post(`/api/conversations/${convoA.id}/messages`)
      .set(auth(USER_B)).send({ message: 'Injecting into someone else thread' });
    expect(res.status).toBe(404);
  });

  it('cannot summarise A conversation', async () => {
    const res = await request(app).post(`/api/conversations/${convoA.id}/summary`).set(auth(USER_B));
    expect(res.status).toBe(404);
  });

  it('cannot modify A goal', async () => {
    expect((await request(app).patch(`/api/goals/${goalA.id}`).set(auth(USER_B))
      .send({ progress: 100 })).status).toBe(404);
  });

  it('exports only the caller own data', async () => {
    const res = await request(app).get('/api/account/export').set(auth(USER_B));
    expect(res.status).toBe(200);
    expect(res.body.journalEntries).toHaveLength(0);
    expect(res.body.conversations).toHaveLength(0);
    expect(res.body.profile.uid).toBe(USER_B);
    expect(JSON.stringify(res.body)).not.toContain('Alice private entry');
  });

  it('computes B statistics from B data only', async () => {
    const res = await request(app).get('/api/insights/stats').set(auth(USER_B));
    expect(res.body.stats.totalJournals).toBe(0);
    expect(res.body.stats.totalConversations).toBe(0);
    expect(res.body.stats.currentStreak).toBe(0);
  });
});
