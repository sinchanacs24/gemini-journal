import { Router } from 'express';
import { validateBody } from '../middleware/validate.js';
import { createJournalSchema, updateJournalSchema } from './schemas.js';
import * as controller from '../controllers/journals.controller.js';

/** Routing only. The work lives in the controller; auth is applied in app.ts. */
export const journalsRouter = Router();

journalsRouter.get('/', controller.listJournals);
journalsRouter.get('/:id', controller.getJournal);
journalsRouter.post('/', validateBody(createJournalSchema), controller.createJournal);
journalsRouter.patch('/:id', validateBody(updateJournalSchema), controller.updateJournal);
journalsRouter.delete('/:id', controller.deleteJournal);
