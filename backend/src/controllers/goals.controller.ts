import type { NextFunction, Request, Response } from 'express';
import { uidOf } from '../middleware/auth.js';
import { validId } from '../middleware/validate.js';
import { getStore } from '../services/store.js';
import { badRequest, notFound } from '../utils/errors.js';

export async function listGoals(req: Request, res: Response, next: NextFunction) {
  try { res.json({ goals: await getStore().listGoals(uidOf(req)) }); }
  catch (err) { next(err); }
}

export async function createGoal(req: Request, res: Response, next: NextFunction) {
  try {
    const now = new Date().toISOString();
    const goal = await getStore().createGoal(uidOf(req), {
      ...req.body, createdAt: now, updatedAt: now,
    });
    res.status(201).json({ goal });
  } catch (err) { next(err); }
}

export async function updateGoal(req: Request, res: Response, next: NextFunction) {
  try {
    if (!validId(req.params.id)) throw badRequest('Invalid goal id.');
    const goal = await getStore().updateGoal(uidOf(req), req.params.id, req.body);
    if (!goal) throw notFound('That goal does not exist.');
    res.json({ goal });
  } catch (err) { next(err); }
}

export async function deleteGoal(req: Request, res: Response, next: NextFunction) {
  try {
    if (!validId(req.params.id)) throw badRequest('Invalid goal id.');
    const removed = await getStore().deleteGoal(uidOf(req), req.params.id);
    if (!removed) throw notFound('That goal does not exist.');
    res.status(204).end();
  } catch (err) { next(err); }
}
