export type UserId = 'ozgur' | 'ozge';
export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface UserProfile {
  id: UserId;
  displayName: string;
  fullName: string;
  themeColor: 'terracotta' | 'olive';
  cefrLevel: CEFRLevel;
  joinedAt: string;
  dailyGoalMinutes: number;
  avatar?: string;
}

export interface Achievement {
  id: string;
  unlockedAt: string;
}

export interface UserProgress {
  userId: UserId;
  currentLevel: CEFRLevel;
  unitProgress: Record<string, UnitProgress>;
  totalMinutesActive: number;
  totalMinutesPassive: number;
  streakDays: number;
  lastActiveDate: string;
  totalVocab: number;
  totalLettersWritten: number;
  achievements: Achievement[];
}

export interface UnitProgress {
  unitId: string;
  startedAt: string;
  completedAt?: string;
  completionPct: number;
  textsCompleted: string[];
  vocabLearned: number;
  dictationsCompleted: number;
  writingsCompleted: number;
}

export interface SharedGoal {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  metric: 'vocab' | 'minutes' | 'units' | 'letters' | 'streak';
  target: number;
  ozgurProgress: number;
  ozgeProgress: number;
  status: 'active' | 'completed' | 'failed';
}

export interface LeaderboardEntry {
  metric: 'weekly_minutes' | 'weekly_vocab' | 'weekly_letters' | 'streak';
  ozgur: number;
  ozge: number;
  weekStartDate: string;
}

export interface WeeklyTask {
  id: string;
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  type: 'active-listen' | 'passive-listen' | 'reading-aloud' | 'writing' | 'vocab' | 'letter' | 'review';
  title: string;
  description: string;
  estimatedMinutes: number;
  targetItem?: string;
  completed: boolean;
  completedAt?: string;
}

export interface WeeklyPlan {
  weekStartDate: string;
  userId: UserId;
  tasks: WeeklyTask[];
  generatedAt: string;
  aiGenerated: boolean;
}
