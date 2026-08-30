import { Router } from 'express';
import { validateBody } from '../middleware/validate.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { createConversationSchema, sendMessageSchema } from './schemas.js';
import { env } from '../config/env.js';
import * as controller from '../controllers/conversations.controller.js';

export const conversationsRouter = Router();

/** Gemini-backed routes carry a tighter per-user limit than the rest of the API. */
const gemini = () => rateLimit(env.rateLimitGeminiPerMin, 'gemini');

conversationsRouter.get('/', controller.listConversations);
conversationsRouter.get('/:id', controller.getConversation);
conversationsRouter.post(
  '/', gemini(), validateBody(createConversationSchema), controller.startConversation,
);
conversationsRouter.post(
  '/:id/messages', gemini(), validateBody(sendMessageSchema), controller.sendMessage,
);
conversationsRouter.post('/:id/summary', gemini(), controller.summariseForReview);
conversationsRouter.delete('/:id', controller.deleteConversation);
