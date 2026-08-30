/** Errors that are safe to show a user. Anything else becomes a generic 500. */
export class HttpError extends Error {
  constructor(public status: number, message: string, public code = 'error') {
    super(message);
    this.name = 'HttpError';
  }
}

export const badRequest = (m = 'That request was not valid.') => new HttpError(400, m, 'bad_request');
export const unauthorized = (m = 'Sign in to continue.') => new HttpError(401, m, 'unauthorized');
export const notFound = (m = 'Not found.') => new HttpError(404, m, 'not_found');
export const tooMany = (m = 'Too many requests. Try again in a minute.') => new HttpError(429, m, 'rate_limited');
export const upstream = (m = 'Gemini could not be reached. Try again.') => new HttpError(502, m, 'upstream_error');
