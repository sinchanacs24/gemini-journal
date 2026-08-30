import type { NextFunction, Request, Response } from 'express';
import { uidOf } from '../middleware/auth.js';
import { validId } from '../middleware/validate.js';
import { getStore } from '../services/store.js';
import {
  replyToConversation, summariseConversation, titleForConversation,
} from '../services/gemini.js';
import { badRequest, notFound } from '../utils/errors.js';
import type { ChatMessage } from '../types/index.js';

/** Loads a conversation scoped to the caller. Throws rather than returning null. */
async function load(uid: string, id: string | undefined) {
  if (!validId(id)) throw badRequest('Invalid conversation id.');
  const convo = await getStore().getConversation(uid, id);
  if (!convo) throw notFound('That conversation does not exist.');
  return convo;
}

export async function listConversations(req: Request, res: Response, next: NextFunction) {
  try {
    const list = await getStore().listConversations(uidOf(req));
    // The list view only needs a preview, so full transcripts stay on the server.
    res.json({
      conversations: list.map(({ messages, ...c }) => ({
        ...c,
        lastMessage: messages.at(-1)?.text.slice(0, 160) ?? '',
      })),
    });
  } catch (err) { next(err); }
}

export async function getConversation(req: Request, res: Response, next: NextFunction) {
  try { res.json({ conversation: await load(uidOf(req), req.params.id) }); }
  catch (err) { next(err); }
}

export async function startConversation(req: Request, res: Response, next: NextFunction) {
  try {
    const uid = uidOf(req);
    const now = new Date().toISOString();
    const userMsg: ChatMessage = { role: 'user', text: req.body.message, createdAt: now };

    const [reply, title] = await Promise.all([
      replyToConversation([userMsg]),
      titleForConversation(req.body.message),
    ]);

    const messages: ChatMessage[] = [
      userMsg,
      { role: 'model', text: reply, createdAt: new Date().toISOString() },
    ];

    const convo = await getStore().createConversation(uid, {
      title, messages, messageCount: messages.length,
      journalEntryId: null, createdAt: now, updatedAt: now,
    });
    res.status(201).json({ conversation: convo });
  } catch (err) { next(err); }
}

export async function sendMessage(req: Request, res: Response, next: NextFunction) {
  try {
    const uid = uidOf(req);
    const convo = await load(uid, req.params.id);

    const userMsg: ChatMessage = {
      role: 'user', text: req.body.message, createdAt: new Date().toISOString(),
    };

    // The whole transcript goes to Gemini — this is what makes it multi-turn.
    const history = [...convo.messages, userMsg];
    const reply = await replyToConversation(history);

    const messages = [
      ...history,
      { role: 'model' as const, text: reply, createdAt: new Date().toISOString() },
    ];
    const updated = await getStore().updateConversation(uid, convo.id, {
      messages, messageCount: messages.length,
    });
    res.json({ conversation: updated, reply });
  } catch (err) { next(err); }
}

/** Ends a conversation: returns a draft for the person to edit before saving. */
export async function summariseForReview(req: Request, res: Response, next: NextFunction) {
  try {
    const uid = uidOf(req);
    const convo = await load(uid, req.params.id);
    if (convo.messages.length === 0) throw badRequest('There is nothing to summarise yet.');
    res.json({ draft: await summariseConversation(convo.messages) });
  } catch (err) { next(err); }
}

export async function deleteConversation(req: Request, res: Response, next: NextFunction) {
  try {
    const uid = uidOf(req);
    if (!validId(req.params.id)) throw badRequest('Invalid conversation id.');
    const removed = await getStore().deleteConversation(uid, req.params.id);
    if (!removed) throw notFound('That conversation does not exist.');
    res.status(204).end();
  } catch (err) { next(err); }
}
