import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { auth, geminiMock } from './helpers.js';
import { createApp } from '../src/app.js';
import { setStore } from '../src/services/store.js';
import { createMemoryStore } from '../src/services/memoryStore.js';
import { __resetRateLimits } from '../src/middleware/rateLimit.js';

const app = createApp();
const U = auth('user-alice');

beforeEach(() => { setStore(createMemoryStore()); __resetRateLimits(); });

describe('journal CRUD', () => {
  it('creates, reads, updates and deletes an entry', async () => {
    const created = await request(app).post('/api/journals').set(U)
      .send({ title: 'Finding clarity', summary: 'It helped to write it down.', themes: ['clarity'] });
    expect(created.status).toBe(201);
    const id = created.body.entry.id;

    expect((await request(app).get(`/api/journals/${id}`).set(U)).body.entry.title).toBe('Finding clarity');

    const patched = await request(app).patch(`/api/journals/${id}`).set(U).send({ favorite: true });
    expect(patched.body.entry.favorite).toBe(true);

    expect((await request(app).delete(`/api/journals/${id}`).set(U)).status).toBe(204);
    expect((await request(app).get(`/api/journals/${id}`).set(U)).status).toBe(404);
  });

  it('rejects an entry with no title', async () => {
    expect((await request(app).post('/api/journals').set(U).send({ summary: 'no title' })).status).toBe(400);
  });

  it('rejects an over-long title', async () => {
    const res = await request(app).post('/api/journals').set(U).send({ title: 'x'.repeat(500) });
    expect(res.status).toBe(400);
  });

  it('rejects an invalid mood or category', async () => {
    expect((await request(app).post('/api/journals').set(U)
      .send({ title: 'ok', mood: 'euphoric' })).status).toBe(400);
    expect((await request(app).post('/api/journals').set(U)
      .send({ title: 'ok', category: 'crypto' })).status).toBe(400);
  });

  it('strips unknown fields rather than storing them', async () => {
    const res = await request(app).post('/api/journals').set(U)
      .send({ title: 'ok', isAdmin: true, uid: 'someone-else' });
    expect(res.body.entry.isAdmin).toBeUndefined();
    expect(res.body.entry.uid).toBeUndefined();
  });

  it('filters by category, mood and favourite', async () => {
    await request(app).post('/api/journals').set(U).send({ title: 'A', category: 'career', mood: 'good' });
    await request(app).post('/api/journals').set(U).send({ title: 'B', category: 'ideas', favorite: true });

    expect((await request(app).get('/api/journals?category=career').set(U)).body.entries).toHaveLength(1);
    expect((await request(app).get('/api/journals?mood=good').set(U)).body.entries).toHaveLength(1);
    expect((await request(app).get('/api/journals?favorite=true').set(U)).body.entries).toHaveLength(1);
  });

  it('searches title, summary and themes', async () => {
    await request(app).post('/api/journals').set(U)
      .send({ title: 'Architecture', summary: 'storage model', themes: ['decisions'] });
    expect((await request(app).get('/api/journals?q=architect').set(U)).body.entries).toHaveLength(1);
    expect((await request(app).get('/api/journals?q=storage').set(U)).body.entries).toHaveLength(1);
    expect((await request(app).get('/api/journals?q=decisions').set(U)).body.entries).toHaveLength(1);
    expect((await request(app).get('/api/journals?q=nothing').set(U)).body.entries).toHaveLength(0);
  });
});

describe('conversations and summaries', () => {
  it('starts a conversation and keeps multi-turn context', async () => {
    const started = await request(app).post('/api/conversations').set(U)
      .send({ message: 'I am overwhelmed by this project.' });
    expect(started.status).toBe(201);
    expect(started.body.conversation.messages).toHaveLength(2);

    const id = started.body.conversation.id;
    const next = await request(app).post(`/api/conversations/${id}/messages`).set(U)
      .send({ message: 'Mostly the architecture decision.' });
    expect(next.body.conversation.messages).toHaveLength(4);

    // The whole transcript is what gets sent, which is what makes it multi-turn.
    const lastCall = geminiMock.replyToConversation.mock.calls.at(-1)!;
    expect(lastCall[0]).toHaveLength(3);
  });

  it('generates a validated summary draft', async () => {
    const started = await request(app).post('/api/conversations').set(U).send({ message: 'Thinking.' });
    const res = await request(app)
      .post(`/api/conversations/${started.body.conversation.id}/summary`).set(U);
    expect(res.status).toBe(200);
    expect(res.body.draft.title).toBeTruthy();
    expect(Array.isArray(res.body.draft.actionItems)).toBe(true);
  });

  it('links a saved entry back to its conversation', async () => {
    const started = await request(app).post('/api/conversations').set(U).send({ message: 'Thinking.' });
    const convoId = started.body.conversation.id;

    const entry = await request(app).post('/api/journals').set(U)
      .send({ title: 'From a chat', conversationId: convoId });
    expect(entry.body.entry.conversationId).toBe(convoId);

    const convo = await request(app).get(`/api/conversations/${convoId}`).set(U);
    expect(convo.body.conversation.journalEntryId).toBe(entry.body.entry.id);
  });

  it('rejects an empty or oversized message', async () => {
    expect((await request(app).post('/api/conversations').set(U).send({ message: '' })).status).toBe(400);
    expect((await request(app).post('/api/conversations').set(U)
      .send({ message: 'x'.repeat(20_000) })).status).toBe(400);
  });
});

describe('goals', () => {
  it('creates, updates and deletes a goal', async () => {
    const created = await request(app).post('/api/goals').set(U)
      .send({ title: 'Finish the ideathon build', progress: 10 });
    expect(created.status).toBe(201);

    const id = created.body.goal.id;
    expect((await request(app).patch(`/api/goals/${id}`).set(U).send({ progress: 60 }))
      .body.goal.progress).toBe(60);
    expect((await request(app).delete(`/api/goals/${id}`).set(U)).status).toBe(204);
  });

  it('rejects progress outside 0-100', async () => {
    expect((await request(app).post('/api/goals').set(U)
      .send({ title: 'x', progress: 250 })).status).toBe(400);
  });
});
