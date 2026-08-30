import { initializeApp, applicationDefault, getApps, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import { env } from './env.js';

let ready = false;

/**
 * On Cloud Run this uses the service account attached to the service
 * (Application Default Credentials) — no key file is ever downloaded.
 * Locally it falls back to GOOGLE_APPLICATION_CREDENTIALS.
 */
function ensureApp() {
  if (ready || getApps().length) { ready = true; return; }
  const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (keyPath && !env.isProd) {
    const sa = JSON.parse(readFileSync(keyPath, 'utf8'));
    initializeApp({ credential: cert(sa), projectId: sa.project_id });
  } else {
    initializeApp({
      credential: applicationDefault(),
      ...(env.projectId ? { projectId: env.projectId } : {}),
    });
  }
  ready = true;
}

export function db() {
  ensureApp();
  return getFirestore();
}

/**
 * Verifies a Firebase ID token. `checkRevoked` means a signed-out or disabled
 * account stops working immediately rather than at token expiry.
 */
export async function verifyIdToken(idToken: string) {
  ensureApp();
  return getAuth().verifyIdToken(idToken, true);
}
