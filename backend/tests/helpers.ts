import { vi } from 'vitest';

/**
 * Fake Firebase token verification.
 *
 * Tokens in tests are literally the uid. Real verification is Firebase's job;
 * what these tests check is that our handlers derive identity from the verified
 * token and from nothing else in the request.
 */
export const verifyIdToken = vi.fn(async (token: string) => {
  if (token.startsWith('invalid')) throw Object.assign(new Error('bad token'), { name: 'FirebaseAuthError' });
  return { uid: token, email: `${token}@example.com`, name: token, picture: null };
});

vi.mock('../src/config/firebase.js', () => ({
  verifyIdToken,
  db: () => { throw new Error('Firestore should not be reached in tests'); },
}));

export const geminiMock = {
  replyToConversation: vi.fn(async () => 'What part of that feels most unresolved?'),
  titleForConversation: vi.fn(async () => 'Thinking it through'),
  summariseConversation: vi.fn(async () => ({
    title: 'Thinking it through',
    summary: 'I worked out what was actually bothering me.',
    keyThoughts: ['One real problem, two loud ones'],
    decisions: ['Pick the storage model first'],
    actionItems: ['Write the decision as a question'],
    themes: ['clarity', 'decisions'],
    mood: 'good' as const,
    category: 'reflection' as const,
  })),
  generateReflection: vi.fn(async () => 'You keep returning to one decision. What is the smallest version of it?'),
};

vi.mock('../src/services/gemini.js', async () => {
  const actual = await vi.importActual<typeof import('../src/services/gemini.js')>('../src/services/gemini.js');
  return { ...actual, ...geminiMock };
});

export const auth = (uid: string) => ({ Authorization: `Bearer ${uid}` });
