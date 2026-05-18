import type { UserId } from './user';

export interface AICorrection {
  original: string;
  corrected: string;
  explanationTr: string;
  category: 'grammar' | 'spelling' | 'vocabulary' | 'style';
}

export interface Letter {
  id: string;
  fromUserId: UserId;
  toUserId: UserId;
  subjectEs?: string;
  subjectTr?: string;
  bodyEs: string;
  bodyTr?: string;
  aiCorrections: AICorrection[];
  sentAt: string;
  readAt?: string;
  reply?: string;
  promptContext?: string;
}

export interface WritingEntry {
  id: string;
  userId: UserId;
  promptId?: string;
  text: string;
  correctedText?: string;
  feedback?: string;
  wordCount: number;
  createdAt: string;
  isLetter: boolean;
  letterToId?: UserId;
  imageUrl?: string;
}

export interface MemoryPalace {
  id: string;
  userId: UserId;
  name: string;
  description: string;
  rooms: PalaceRoom[];
}

export interface PalaceRoom {
  id: string;
  name: string;
  imageUrl?: string;
  positions: PalacePosition[];
}

export interface PalacePosition {
  id: string;
  label: string;
  vocabId: string;
  imageHint: string;
  memorability: 1 | 2 | 3 | 4 | 5;
}

export interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AIConversation {
  id: string;
  userId: UserId;
  type: 'daily-checkin' | 'weekly-checkin' | 'writing-feedback' | 'vocab-explain' | 'free-chat';
  messages: AIMessage[];
  createdAt: string;
  endedAt?: string;
}
