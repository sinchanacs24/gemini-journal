import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/errors.js';
import { log } from '../utils/logger.js';

export function notFoundHandler(_req: Request, _res: Response, next: NextFunction) {
  next(new HttpError(404, 'Not found.', 'not_found'));
}

/**
 * Users see a short message and a code. Stack traces stay in the server logs —
 * they are never serialised into a response.
 */
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    if (err.status >= 500) {
      log.error('request failed', { path: req.path, status: err.status, code: err.code });
    }
    res.status(err.status).json({ error: { message: err.message, code: err.code } });
    return;
  }

  /**
   * body-parser and other http-errors throwers mark their client errors with a
   * status and `expose: true`. Those are the caller's fault, not ours: answer
   * with the right 4xx and a fixed message rather than a 500 plus a stack.
   */
  const e = err as { status?: number; statusCode?: number; expose?: boolean; type?: string };
  const status = e?.status ?? e?.statusCode;
  if (typeof status === 'number' && status >= 400 && status < 500 && e.expose) {
    const message = status === 413
      ? 'That request was too large.'
      : 'That request could not be read.';
    log.warn('client error', { path: req.path, status, type: e.type });
    res.status(status).json({ error: { message, code: e.type ?? 'bad_request' } });
    return;
  }

  log.error('unhandled error', {
    path: req.path,
    method: req.method,
    name: (err as Error)?.name,
    stack: (err as Error)?.stack,
  });
  res.status(500).json({
    error: { message: 'Something went wrong on our end.', code: 'internal_error' },
  });
}
