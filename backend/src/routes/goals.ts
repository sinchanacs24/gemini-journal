import { Router } from 'express';
import { validateBody } from '../middleware/validate.js';
import { goalSchema, updateGoalSchema } from './schemas.js';
import * as controller from '../controllers/goals.controller.js';

export const goalsRouter = Router();

goalsRouter.get('/', controller.listGoals);
goalsRouter.post('/', validateBody(goalSchema), controller.createGoal);
goalsRouter.patch('/:id', validateBody(updateGoalSchema), controller.updateGoal);
goalsRouter.delete('/:id', controller.deleteGoal);
