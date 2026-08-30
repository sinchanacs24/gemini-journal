import { afterEach, describe, expect, it, vi } from 'vitest';

/** The key must never come from an env var in production. */
describe('secret configuration', () => {
  afterEach(() => { vi.resetModules(); vi.unstubAllEnvs(); });

  it('rejects SECRET_SOURCE=env in production', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('SECRET_SOURCE', 'env');
    vi.stubEnv('GEMINI_API_KEY', 'should-not-be-used');
    const { getGeminiApiKey } = await import('../src/config/secrets.js');
    await expect(getGeminiApiKey()).rejects.toThrow(/not allowed in production/);
  });

  it('reads the env key in local development', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('SECRET_SOURCE', 'env');
    vi.stubEnv('GEMINI_API_KEY', 'local-dev-key');
    const { getGeminiApiKey } = await import('../src/config/secrets.js');
    await expect(getGeminiApiKey()).resolves.toBe('local-dev-key');
  });

  it('fails a production boot that is missing the secret name', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('SECRET_SOURCE', 'secret-manager');
    vi.stubEnv('GEMINI_SECRET_NAME', '');
    const { assertProductionConfig } = await import('../src/config/env.js');
    expect(() => assertProductionConfig()).toThrow(/GEMINI_SECRET_NAME/);
  });

  it('fails a production boot that still has GEMINI_API_KEY set', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('SECRET_SOURCE', 'secret-manager');
    vi.stubEnv('GEMINI_SECRET_NAME', 'projects/p/secrets/s/versions/latest');
    vi.stubEnv('GEMINI_API_KEY', 'leaked');
    const { assertProductionConfig } = await import('../src/config/env.js');
    expect(() => assertProductionConfig()).toThrow(/must not be set in production/);
  });
});
