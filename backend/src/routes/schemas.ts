import { z } from 'zod';
import { CATEGORIES, MOODS } from '../types/index.js';

/** Limits are generous for real writing but bounded so one request cannot blow up memory. */
export const LIMITS = {
  message: 8_000,
  title: 120,
  summary: 8_000,
  listItem: 300,
  listLength: 12,
  goalDescription: 1_000,
};

const trimmed = (max: number) => z.string().trim().min(1).max(max);
const shortList = z.array(z.string().trim().min(1).max(LIMITS.listItem)).max(LIMITS.listLength);

export const createConversationSchema = z.object({
  message: trimmed(LIMITS.message),
});

export const sendMessageSchema = z.object({
  message: trimmed(LIMITS.message),
});

export const actionItemSchema = z.object({
  text: trimmed(LIMITS.listItem),
  done: z.boolean().default(false),
});

export const createJournalSchema = z.object({
  title: trimmed(LIMITS.title),
  summary: z.string().trim().max(LIMITS.summary).default(''),
  keyThoughts: shortList.default([]),
  decisions: shortList.default([]),
  actionItems: z.array(actionItemSchema).max(LIMITS.listLength).default([]),
  themes: shortList.default([]),
  mood: z.enum(MOODS as [string, ...string[]]).default('neutral'),
  category: z.enum(CATEGORIES as [string, ...string[]]).default('reflection'),
  favorite: z.boolean().default(false),
  conversationId: z.string().max(128).nullable().default(null),
});

export const updateJournalSchema = createJournalSchema.partial();

export const goalSchema = z.object({
  title: trimmed(LIMITS.title),
  description: z.string().trim().max(LIMITS.goalDescription).default(''),
  targetDate: z.string().datetime().nullable().default(null),
  progress: z.number().int().min(0).max(100).default(0),
});

export const updateGoalSchema = goalSchema.partial();
