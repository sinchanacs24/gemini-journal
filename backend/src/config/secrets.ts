import { SecretManagerServiceClient } from '@google-cloud/secret-manager';
import { env } from './env.js';
import { log } from '../utils/logger.js';

/**
 * Gemini credentials come from Secret Manager in production and never touch
 * disk, the repo, or any response body. The value is cached in memory for the
 * life of the container so each request does not pay for a Secret Manager call.
 *
 * The secret itself is never logged, returned by an endpoint, or included in an
 * error message.
 */
let cached: string | null = null;
let client: SecretManagerServiceClient | null = null;

export async function getGeminiApiKey(): Promise<string> {
  if (cached) return cached;

  if (env.secretSource === 'env') {
    if (env.isProd) throw new Error('SECRET_SOURCE=env is not allowed in production');
    if (!env.geminiApiKeyEnv) {
      throw new Error('GEMINI_API_KEY is empty. Set it in .env for local development.');
    }
    cached = env.geminiApiKeyEnv;
    log.info('gemini key loaded', { source: 'env' });
    return cached;
  }

  if (!env.geminiSecretName) throw new Error('GEMINI_SECRET_NAME is not set');
  client ??= new SecretManagerServiceClient();
  const [version] = await client.accessSecretVersion({ name: env.geminiSecretName });
  const value = version.payload?.data?.toString();
  if (!value) throw new Error('Secret Manager returned an empty payload');

  cached = value.trim();
  log.info('gemini key loaded', { source: 'secret-manager' });
  return cached;
}

/** Test seam. Not exported through any route. */
export function __setCachedKeyForTests(v: string | null) { cached = v; }
