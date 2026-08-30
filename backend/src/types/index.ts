export type Mood = 'great' | 'good' | 'neutral' | 'low' | 'stressed' | 'mixed';
export const MOODS: Mood[] = ['great', 'good', 'neutral', 'low', 'stressed', 'mixed'];

export type Category =
  | 'reflection' | 'goals' | 'career' | 'personal'
  | 'ideas' | 'productivity' | 'gratitude' | 'night';
export const CATEGORIES: Category[] = [
  'reflection', 'goals', 'career', 'personal',
  'ideas', 'productivity', 'gratitude', 'night',
];

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  messageCount: number;
  journalEntryId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ActionItem { text: string; done: boolean }

export interface JournalEntry {
  id: string;
  title: string;
  summary: string;
  keyThoughts: string[];
  decisions: string[];
  actionItems: ActionItem[];
  themes: string[];
  mood: Mood;
  category: Category;
  favorite: boolean;
  conversationId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  targetDate: string | null;
  progress: number;
  createdAt: string;
  updatedAt: string;
}

/** What Gemini is asked to return when summarising a conversation. */
export interface DraftSummary {
  title: string;
  summary: string;
  keyThoughts: string[];
  decisions: string[];
  actionItems: string[];
  themes: string[];
  mood: Mood;
  category: Category;
}

/** The authenticated caller. Only ever built from a verified Firebase ID token. */
export interface AuthUser {
  uid: string;
  email: string | null;
  name: string | null;
  picture: string | null;
}
