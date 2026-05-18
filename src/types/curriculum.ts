import type { CEFRLevel } from './user';

export interface GrammarPoint {
  id: string;
  title: string;
  explanationTr: string;
  examples: { es: string; tr: string }[];
  exercises: GrammarExercise[];
}

export interface GrammarExercise {
  id: string;
  type: 'fill-blank' | 'multiple-choice' | 'translate' | 'conjugate';
  question: string;
  answer: string;
  options?: string[];
}

export interface TextSegment {
  startMs: number;
  endMs: number;
  text: string;
  translation?: string;
}

export interface CanonicalText {
  id: string;
  unitId: string;
  title: string;
  audioUrl: string;
  transcript: string;
  translation: string;
  segments: TextSegment[];
  difficulty: 1 | 2 | 3 | 4 | 5;
  durationSeconds: number;
  speakerVoice: 'male-castellano' | 'female-castellano';
}

export interface VocabItem {
  id: string;
  es: string;
  tr: string;
  pos: 'noun' | 'verb' | 'adj' | 'adv' | 'pron' | 'prep' | 'conj' | 'interj';
  gender?: 'm' | 'f' | 'mf';
  pluralForm?: string;
  ipa: string;
  exampleEs: string;
  exampleTr: string;
  unitId: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  imageHint?: string;
  audioUrl?: string;
}

export interface SRSCard {
  vocabId: string;
  userId: string;
  easeFactor: number;
  interval: number;
  repetitions: number;
  dueDate: string;
  lastReviewed?: string;
  totalReviews: number;
  successCount: number;
}

export interface PassivePodcast {
  id: string;
  title: string;
  url: string;
  source: 'rtve' | 'newsslowspanish' | 'notesinspanish' | 'duolingo' | 'coffeebreak' | 'other';
  level: CEFRLevel;
  durationMinutes: number;
  embedType: 'iframe' | 'youtube' | 'audio-link';
  topic: string;
}

export interface WritingPrompt {
  id: string;
  level: CEFRLevel;
  prompt: string;
  promptTr: string;
  expectedLength: number;
  topics: string[];
  targetGrammar: string[];
}

export interface Unit {
  id: string;
  level: CEFRLevel;
  order: number;
  title: string;
  titleTr: string;
  description: string;
  descriptionTr: string;
  estimatedHours: number;
  vocabTarget: number;
  grammarPoints: GrammarPoint[];
  texts: CanonicalText[];
  vocabList: VocabItem[];
  podcasts: PassivePodcast[];
  writingPrompts: WritingPrompt[];
  memoryPalaceTheme: string;
}

export interface PassiveListeningSession {
  userId: string;
  startedAt: string;
  endedAt: string;
  durationMinutes: number;
  source: string;
  manual: boolean;
}

export interface DictationSentence {
  expectedEs: string;
  userInput: string;
  isCorrect: boolean;
  audioUrl: string;
  attemptsCount: number;
}

export interface DictationSession {
  id: string;
  userId: string;
  level: CEFRLevel;
  sentences: DictationSentence[];
  completedAt?: string;
  totalCorrect: number;
  totalAttempted: number;
}

export interface PronunciationAttempt {
  id: string;
  userId: string;
  textId: string;
  transcribed: string;
  expectedText: string;
  similarityScore: number;
  createdAt: string;
}
