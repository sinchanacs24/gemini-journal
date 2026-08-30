import type { NextFunction, Request, Response } from 'express';
import { ZodError, type ZodSchema } from 'zod';
import { badRequest } from '../utils/errors.js';

/** Replaces req.body with the parsed value, so handlers only see known fields. */
export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const first = err.errors[0];
        return next(badRequest(
          first ? `${first.path.join('.') || 'body'}: ${first.message}` : 'Invalid request body.',
        ));
      }
      next(err);
    }
  };
}

/** Document ids are Firestore ids from our own writes; anything else is rejected. */
export function validId(id: string | undefined): id is string {
  return !!id && /^[A-Za-z0-9_-]{1,128}$/.test(id);
}
