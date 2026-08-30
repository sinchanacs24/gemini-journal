import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { env } from './config/env.js';
import { requireAuth, touchUser } from './middleware/auth.js';
import { rateLimit } from './middleware/rateLimit.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { journalsRouter } from './routes/journals.js';
import { conversationsRouter } from './routes/conversations.js';
import { insightsRouter } from './routes/insights.js';
import { goalsRouter } from './routes/goals.js';
import { accountRouter } from './routes/account.js';

export function createApp(frontendDist?: string) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true); // Cloud Run terminates TLS upstream.

  app.use(helmet({
    // The SPA is same-origin; the only external endpoints are Google's auth ones.
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        // Firebase popup sign-in loads Google's apis.js and gstatic bundles.
        scriptSrc: ["'self'", 'https://apis.google.com', 'https://www.gstatic.com'],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https://lh3.googleusercontent.com'],
        connectSrc: [
          "'self'",
          'https://identitytoolkit.googleapis.com',
          'https://securetoken.googleapis.com',
          'https://www.googleapis.com',
          'https://*.firebaseapp.com',
        ],
        // The sign-in popup and its helper iframe are hosted on these origins.
        frameSrc: [
          "'self'",
          'https://*.firebaseapp.com',
          'https://accounts.google.com',
          'https://apis.google.com',
        ],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false,
    // Firebase's sign-in popup posts its result back through window.opener.
    // The default 'same-origin' policy severs that reference and the popup
    // hangs on the auth handler with no way to return the token.
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  }));

  // Same-origin in production, so CORS only matters for the local Vite server.
  if (env.allowedOrigins.length) {
    app.use(cors({ origin: env.allowedOrigins, credentials: false }));
  }

  // Bounded body size: rejects oversized payloads before they reach a handler.
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', uptime: Math.round(process.uptime()) });
  });

  /**
   * Everything below requires a verified Firebase ID token. The auth middleware
   * is mounted on the whole /api tree rather than per-route, so a new route
   * cannot be added unprotected by accident.
   */
  const api = express.Router();
  api.use(requireAuth);
  api.use(rateLimit(env.rateLimitApiPerMin, 'api'));
  api.use(touchUser);

  api.use('/account', accountRouter);
  api.use('/journals', journalsRouter);
  api.use('/conversations', conversationsRouter);
  api.use('/insights', insightsRouter);
  api.use('/goals', goalsRouter);
  app.use('/api', api);

  // One Cloud Run service serves the built SPA and the API.
  if (frontendDist && existsSync(frontendDist)) {
    app.use(express.static(frontendDist, { maxAge: '1h', index: false }));
    app.get(/^\/(?!api\/).*/, (_req, res) => {
      res.sendFile(join(frontendDist, 'index.html'));
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
