#!/usr/bin/env node
/**
 * Project-wide static checks that a unit test cannot express.
 *
 * Run with `npm run verify`. Exits non-zero on failure, so it works as a CI
 * gate or a pre-commit hook. The unit and integration suites live in
 * backend/tests and run with `npm test`.
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
let failures = 0;

const check = (name, fn) => {
  try {
    const detail = fn();
    console.log(`  PASS  ${name}${detail ? ` — ${detail}` : ''}`);
  } catch (err) {
    failures += 1;
    console.error(`  FAIL  ${name} — ${err.message}`);
  }
};

/** Every file under dir, recursively, skipping build output and dependencies. */
function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (['node_modules', 'dist', '.git', 'raster', 'generated'].includes(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const sourceFiles = [...walk(join(root, 'frontend/src')), ...walk(join(root, 'backend/src'))];
const read = (p) => readFileSync(p, 'utf8');

console.log('\nGemini Journal — project verification\n');

check('required top-level files exist', () => {
  const required = [
    'package.json', 'README.md', 'LICENSE', 'Dockerfile', '.dockerignore',
    'cloudbuild.yaml', '.env.example', '.gitignore',
    'firebase/firestore.rules', 'firebase/firestore.indexes.json', 'firebase/firebase.json',
    'scripts/setup-gcloud.sh', 'scripts/deploy.sh', 'scripts/deploy-rules.sh',
    'frontend/package.json', 'frontend/vite.config.ts', 'frontend/src/App.tsx',
    'frontend/src/main.tsx', 'backend/package.json', 'backend/src/server.ts',
  ];
  const missing = required.filter((f) => !existsSync(join(root, f)));
  if (missing.length) throw new Error(`missing: ${missing.join(', ')}`);
  return `${required.length} present`;
});

check('no external image hosts', () => {
  const bad = sourceFiles.filter((f) =>
    /unsplash|pexels|placeholder\.com|picsum|via\.placeholder/i.test(read(f)));
  if (bad.length) throw new Error(`external images in ${bad.join(', ')}`);
  return 'all artwork is local';
});

check('no credentials committed', () => {
  const pattern = /(AIza[0-9A-Za-z_-]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|"private_key":)/;
  const scan = [...sourceFiles, join(root, '.env.example'), join(root, 'cloudbuild.yaml')];
  const bad = scan.filter((f) => existsSync(f) && pattern.test(read(f)));
  if (bad.length) throw new Error(`possible credential in ${bad.join(', ')}`);
  return 'none found';
});

check('.env is gitignored', () => {
  const ignore = read(join(root, '.gitignore'));
  if (!/^\.env$/m.test(ignore)) throw new Error('.env is not ignored');
  if (!/serviceAccount/i.test(ignore)) throw new Error('service-account keys are not ignored');
  return '.env and key files excluded';
});

check('Gemini key never reaches the frontend', () => {
  const leaks = walk(join(root, 'frontend/src'))
    .filter((f) => /GEMINI_API_KEY|geminiApiKey|secretmanager/i.test(read(f)));
  if (leaks.length) throw new Error(`frontend references the key in ${leaks.join(', ')}`);
  return 'server-side only';
});

check('no TODO or placeholder text left', () => {
  const bad = sourceFiles.filter((f) => /\b(TODO|FIXME)\b|lorem ipsum/i.test(read(f)));
  if (bad.length) throw new Error(`placeholders in ${bad.join(', ')}`);
  return 'clean';
});

check('every frontend asset import resolves', () => {
  const registry = join(root, 'frontend/src/assets/index.ts');
  const src = read(registry);
  const imports = [...src.matchAll(/from '(\.\/[^']+)'/g)].map((m) => m[1]);
  const missing = imports.filter((p) => !existsSync(join(root, 'frontend/src/assets', p)));
  if (missing.length) throw new Error(`unresolved: ${missing.join(', ')}`);
  if (imports.length === 0) throw new Error('no assets imported');
  return `${imports.length} assets`;
});

check('every sidebar link has a route', () => {
  const nav = [...read(join(root, 'frontend/src/layouts/AppLayout.tsx'))
    .matchAll(/to: '([^']+)'/g)].map((m) => m[1].replace(/^\//, ''));
  const app = read(join(root, 'frontend/src/App.tsx'));
  const routes = [...app.matchAll(/path="([^"]+)"/g)].map((m) => m[1]);
  const missing = nav.filter((p) => p !== '' && !routes.includes(p));
  if (missing.length) throw new Error(`no route for: ${missing.join(', ')}`);
  return `${nav.length} links matched`;
});

check('Firestore rules deny cross-user access', () => {
  const rules = read(join(root, 'firebase/firestore.rules'));
  if (!/request\.auth\.uid == uid/.test(rules)) throw new Error('no uid ownership check');
  if (!/match \/\{document=\*\*\} \{\s*allow read, write: if false;/.test(rules)) {
    throw new Error('no catch-all deny rule');
  }
  return 'ownership + catch-all deny present';
});

check('container listens on process.env.PORT', () => {
  const env = read(join(root, 'backend/src/config/env.ts'));
  if (!/process\.env\.PORT/.test(env)) throw new Error('PORT is not read');
  const dockerfile = read(join(root, 'Dockerfile'));
  if (!/backend\/dist\/server\.js/.test(dockerfile)) throw new Error('Dockerfile CMD is wrong');
  return 'Cloud Run ready';
});

// Only meaningful when checking a distribution archive — locally these
// directories are supposed to exist. Run `npm run verify -- --packaging`.
if (process.argv.includes('--packaging')) {
  check('no build output or dependencies staged', () => {
    const bad = ['node_modules', 'frontend/dist', 'backend/dist']
      .filter((d) => existsSync(join(root, d)));
    if (bad.length) throw new Error(`present: ${bad.join(', ')}`);
    return 'source only';
  });
}

console.log(
  failures === 0
    ? '\nAll checks passed.\n'
    : `\n${failures} check(s) failed.\n`,
);
process.exit(failures === 0 ? 0 : 1);
