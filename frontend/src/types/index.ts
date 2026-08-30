export type Mood = 'great' | 'good' | 'neutral' | 'low' | 'stressed' | 'mixed';
export const MOODS: Mood[] = ['great', 'good', 'neutral', 'low', 'stressed', 'mixed'];

export type Category =
  | 'reflection' | 'goals' | 'career' | 'personal'
  | 'ideas' | 'productivity' | 'gratitude' | 'night';
export const CATEGORIES: Category[] = [
  'reflection', 'goals', 'career', 'personal',
  'ideas', 'productivity', 'gratitude', 'night',
];

export const MOOD_LABEL: Record<Mood, string> = {
  great: 'Great', good: 'Good', neutral: 'Neutral',
  low: 'Low', stressed: 'Stressed', mixed: 'Mixed',
};

export interface ChatMessage { role: 'user' | 'model'; text: string; createdAt: string }

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  messageCount: number;
  journalEntryId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationSummaryRow extends Omit<Conversation, 'messages'> {
  lastMessage: string;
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

export interface Goal {
  id: string;
  title: string;
  description: string;
  targetDate: string | null;
  progress: number;
  createdAt: string;
  updatedAt: string;
}

export interface Stats {
  totalJournals: number;
  totalConversations: number;
  currentStreak: number;
  longestStreak: number;
  entriesThisWeek: number;
  entriesThisMonth: number;
  weeklyGoal: number;
}

export interface Insights {
  stats: Stats;
  themes: { theme: string; count: number; share: number }[];
  categories: { category: string; count: number; share: number }[];
  moodSeries: { date: string; score: number; mood: Mood }[];
  repeatedTopics: { theme: string; count: number; lastSeen: string }[];
  actionItems: { total: number; done: number; open: string[] };
  consistency: { date: string; count: number }[];
  reflectionPatterns: {
    averageWords: number;
    commonHour: number | null;
    entriesWithDecisions: number;
  };
}
