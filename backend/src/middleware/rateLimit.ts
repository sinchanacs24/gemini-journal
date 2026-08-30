import type { NextFunction, Request, Response } from 'express';
import { tooMany } from '../utils/errors.js';
import { uidOf } from './auth.js';

/**
 * Fixed-window per-user limiter.
 *
 * Counters live in the instance's memory, so with several Cloud Run instances
 * the effective ceiling is limit x instances. That is deliberate: it needs no
 * Redis, costs nothing, and is enough to stop one account burning the Gemini
 * quota. Move the counter to Firestore or Memorystore if you need a hard global
 * cap.
 */
interface Window { count: number; resetAt: number }
const windows = new Map<string, Window>();

export function rateLimit(perMinute: number, bucket = 'api') {
  return (req: Request, _res: Response, next: NextFunction) => {
    let uid: string;
    try { uid = uidOf(req); } catch { return next(); }

    const key = `${bucket}:${uid}`;
    const now = Date.now();
    const w = windows.get(key);

    if (!w || now >= w.resetAt) {
      windows.set(key, { count: 1, resetAt: now + 60_000 });
      return next();
    }
    if (w.count >= perMinute) return next(tooMany());
    w.count += 1;
    return next();
  };
}

/** Keeps the map from growing without bound on a long-lived instance. */
setInterval(() => {
  const now = Date.now();
  for (const [k, w] of windows) if (now >= w.resetAt) windows.delete(k);
}, 60_000).unref?.();

export function __resetRateLimits() { windows.clear(); }
