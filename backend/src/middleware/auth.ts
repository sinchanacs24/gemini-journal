import type { NextFunction, Request, Response } from 'express';
import { verifyIdToken } from '../config/firebase.js';
import { unauthorized } from '../utils/errors.js';
import { log } from '../utils/logger.js';
import { getStore } from '../services/store.js';

/**
 * Identity comes only from a verified Firebase ID token.
 *
 * Nothing in the request body, query string, or path is ever used to decide who
 * the caller is. A body containing {"uid": "someone-else"} is ignored: handlers
 * read req.user.uid, which is set here and nowhere else.
 */
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.header('authorization') ?? '';
  const [scheme, token] = header.split(' ');

  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    return next(unauthorized('Missing bearer token.'));
  }

  try {
    const decoded = await verifyIdToken(token);
    req.user = {
      uid: decoded.uid,
      email: decoded.email ?? null,
      name: (decoded.name as string | undefined) ?? null,
      picture: (decoded.picture as string | undefined) ?? null,
    };
    return next();
  } catch (err) {
    // The token itself is never logged.
    log.warn('token verification failed', { reason: (err as Error).name });
    return next(unauthorized('Your session has expired. Sign in again.'));
  }
}

/** Convenience accessor: throws rather than returning undefined. */
export function uidOf(req: Request): string {
  const uid = req.user?.uid;
  if (!uid) throw unauthorized();
  return uid;
}

/** Records the profile on first sight so users/{uid} exists for rules and export. */
export async function touchUser(req: Request, _res: Response, next: NextFunction) {
  try {
    if (req.user) {
      await getStore().touchUser(req.user.uid, { email: req.user.email, name: req.user.name });
    }
  } catch {
    // Never block a request because the profile write failed.
  }
  next();
}
