import './config/loadEnv.js';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { createApp } from './app.js';
import { env, assertProductionConfig } from './config/env.js';
import { setStore } from './services/store.js';
import { createFirestoreStore } from './services/firestoreStore.js';
import { log } from './utils/logger.js';

const here = dirname(fileURLToPath(import.meta.url));
// dist/server.js -> ../../frontend/dist
const frontendDist = process.env.FRONTEND_DIST ?? resolve(here, '../../frontend/dist');

try {
  assertProductionConfig();
} catch (err) {
  log.error('startup aborted', { reason: (err as Error).message });
  process.exit(1);
}

setStore(createFirestoreStore());

const app = createApp(frontendDist);

// Cloud Run supplies PORT; binding to it is what makes the container healthy.
const server = app.listen(env.port, () => {
  log.info('server listening', {
    port: env.port, env: env.nodeEnv, keySource: env.secretSource, model: env.geminiModel,
  });
});

for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.on(signal, () => {
    log.info('shutting down', { signal });
    server.close(() => process.exit(0));
  });
}
