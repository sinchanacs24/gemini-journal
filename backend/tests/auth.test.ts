import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { auth } from './helpers.js';
import { createApp } from '../src/app.js';
import { setStore } from '../src/services/store.js';
import { createMemoryStore } from '../src/services/memoryStore.js';
import { __resetRateLimits } from '../src/middleware/rateLimit.js';

const app = createApp();

beforeEach(() => { setStore(createMemoryStore()); __resetRateLimits(); });

describe('authentication', () => {
  it('health check is public', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  const protectedRoutes: [string, string][] = [
    ['get', '/api/journals'],
    ['post', '/api/journals'],
    ['get', '/api/conversations'],
    ['post', '/api/conversations'],
    ['get', '/api/insights'],
    ['get', '/api/insights/stats'],
    ['post', '/api/insights/reflection'],
    ['get', '/api/goals'],
    ['get', '/api/account/me'],
    ['get', '/api/account/export'],
  ];

  it.each(protectedRoutes)('%s %s rejects a request with no token', async (method, path) => {
    const res = await (request(app) as never as Record<string, (p: string) => request.Test>)[method]!(path);
    expect(res.status).toBe(401);
  });

  it('rejects a malformed authorization header', async () => {
    expect((await request(app).get('/api/journals').set({ Authorization: 'token abc' })).status).toBe(401);
    expect((await request(app).get('/api/journals').set({ Authorization: 'Bearer' })).status).toBe(401);
  });

  it('rejects a token that fails verification', async () => {
    const res = await request(app).get('/api/journals').set(auth('invalid-token'));
    expect(res.status).toBe(401);
  });

  it('accepts a verified token and reports the identity from it', async () => {
    const res = await request(app).get('/api/account/me').set(auth('user-alice'));
    expect(res.status).toBe(200);
    expect(res.body.user.uid).toBe('user-alice');
  });

  it('never leaks a stack trace to the client', async () => {
    const res = await request(app).get('/api/journals/!!invalid!!').set(auth('user-alice'));
    expect(res.status).toBe(400);
    expect(JSON.stringify(res.body)).not.toMatch(/at .*\(/);
  });
});
