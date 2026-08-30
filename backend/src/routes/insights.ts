import { Router } from 'express';
import { rateLimit } from '../middleware/rateLimit.js';
import { env } from '../config/env.js';
import * as controller from '../controllers/insights.controller.js';

export const insightsRouter = Router();

insightsRouter.get('/stats', controller.getStats);
insightsRouter.get('/', controller.getInsights);
insightsRouter.post(
  '/reflection',
  rateLimit(env.rateLimitGeminiPerMin, 'gemini'),
  controller.getReflection,
);
