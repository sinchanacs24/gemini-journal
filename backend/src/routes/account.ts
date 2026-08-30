import { Router } from 'express';
import { rateLimit } from '../middleware/rateLimit.js';
import * as controller from '../controllers/account.controller.js';

export const accountRouter = Router();

accountRouter.get('/me', controller.getMe);
// Export is expensive to build, so it gets its own tighter limit.
accountRouter.get('/export', rateLimit(6, 'export'), controller.exportData);
