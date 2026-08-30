#!/usr/bin/env node
/**
 * Copies the repo-root .env into frontend/.env.
 *
 * Vite only reads .env files from its own root directory, but one shared
 * config file is much less error-prone than two that can drift. This runs
 * automatically before `npm run dev` and `npm run build`.
 *
 * frontend/.env is generated and gitignored — always edit the root .env.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const source = join(root, '.env');
const target = join(root, 'frontend', '.env');

if (!existsSync(source)) {
  console.log('sync-env: no .env at the repo root yet — copy .env.example to .env first.');
  process.exit(0);
}

const banner = '# GENERATED — do not edit. Edit the .env at the repo root instead.\n'
  + '# Recreated by scripts/sync-env.mjs before every dev run and build.\n\n';

const body = readFileSync(source, 'utf8');
const next = banner + body;

// Only write when something changed, so Vite does not restart needlessly.
if (!existsSync(target) || readFileSync(target, 'utf8') !== next) {
  writeFileSync(target, next);
  console.log('sync-env: frontend/.env updated from the root .env');
}