import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Loads the repo-root .env into process.env for local development.
 *
 * Must be imported before anything that reads process.env — config/env.ts
 * captures its values at module load, so ordering matters.
 *
 * On Cloud Run there is no .env file: the environment is set on the service and
 * secrets come from Secret Manager, so this quietly does nothing there.
 */
const here = dirname(fileURLToPath(import.meta.url));

const candidates = [
  resolve(process.cwd(), '.env'),        // running from the repo root
  resolve(process.cwd(), '../.env'),     // running from backend/
  resolve(here, '../../../.env'),        // src/config -> repo root
  resolve(here, '../../.env'),           // dist/config -> repo root
];

const found = candidates.find(existsSync);

if (found && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(found);
}