import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { auth } from './helpers.js';
import { createApp } from '../src/app.js';
import { setStore } from '../src/services/store.js';
import { createMemoryStore } from '../src/services/memoryStore.js';
import { __resetRateLimits } from '../src/middleware/rateLimit.js';

const app = createApp();

beforeEach(() => { setStore(createMemoryStore()); __resetRateLimits(); });

describe('rate limiting', () => {
  it('limits one user without affecting another', async () => {
    const limit = Number(process.env.RATE_LIMIT_GEMINI_PER_MIN ?? 12);
    let blocked = false;

    for (let i = 0; i < limit + 3; i++) {
      const res = await request(app).post('/api/conversations').set(auth('heavy-user'))
        .send({ message: 'hello' });
      if (res.status === 429) { blocked = true; break; }
    }
    expect(blocked).toBe(true);

    const other = await request(app).post('/api/conversations').set(auth('quiet-user'))
      .send({ message: 'hello' });
    expect(other.status).toBe(201);
  });

  it('rejects a body larger than the limit', async () => {
    const res = await request(app).post('/api/journals').set(auth('user-alice'))
      .send({ title: 'ok', summary: 'x'.repeat(400_000) });
    expect([400, 413]).toContain(res.status);
  });
});
