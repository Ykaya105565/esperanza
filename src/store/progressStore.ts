import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserId, UserProgress, CEFRLevel } from '../types';

const defaultProgress = (userId: UserId): UserProgress => ({
  userId,
  currentLevel: 'A1',
  unitProgress: {},
  totalMinutesActive: 0,
  totalMinutesPassive: 0,
  streakDays: 0,
  lastActiveDate: '',
  totalVocab: 0,
  totalLettersWritten: 0,
  achievements: [],
});

interface ProgressStore {
  progress: Record<UserId, UserProgress>;
  addActiveMinutes: (userId: UserId, minutes: number) => void;
  addPassiveMinutes: (userId: UserId, minutes: number) => void;
  updateUnitProgress: (userId: UserId, unitId: string, pct: number) => void;
  completeUnit: (userId: UserId, unitId: string) => void;
  incrementVocab: (userId: UserId, count?: number) => void;
  incrementLetters: (userId: UserId) => void;
  updateStreak: (userId: UserId) => void;
  setLevel: (userId: UserId, level: CEFRLevel) => void;
  getProgress: (userId: UserId) => UserProgress;
}

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set, get) => ({
      progress: {
        ozgur: defaultProgress('ozgur'),
        ozge: defaultProgress('ozge'),
      },
      addActiveMinutes: (userId, minutes) =>
        set((s) => ({
          progress: {
            ...s.progress,
            [userId]: {
              ...s.progress[userId],
              totalMinutesActive: s.progress[userId].totalMinutesActive + minutes,
            },
          },
        })),
      addPassiveMinutes: (userId, minutes) =>
        set((s) => ({
          progress: {
            ...s.progress,
            [userId]: {
              ...s.progress[userId],
              totalMinutesPassive: s.progress[userId].totalMinutesPassive + minutes,
            },
          },
        })),
      updateUnitProgress: (userId, unitId, pct) =>
        set((s) => {
          const existing = s.progress[userId].unitProgress[unitId] || {
            unitId,
            startedAt: new Date().toISOString(),
            completionPct: 0,
            textsCompleted: [],
            vocabLearned: 0,
            dictationsCompleted: 0,
            writingsCompleted: 0,
          };
          return {
            progress: {
              ...s.progress,
              [userId]: {
                ...s.progress[userId],
                unitProgress: {
                  ...s.progress[userId].unitProgress,
                  [unitId]: { ...existing, completionPct: pct },
                },
              },
            },
          };
        }),
      completeUnit: (userId, unitId) =>
        set((s) => {
          const existing = s.progress[userId].unitProgress[unitId];
          if (!existing) return s;
          return {
            progress: {
              ...s.progress,
              [userId]: {
                ...s.progress[userId],
                unitProgress: {
                  ...s.progress[userId].unitProgress,
                  [unitId]: {
                    ...existing,
                    completionPct: 100,
                    completedAt: new Date().toISOString(),
                  },
                },
              },
            },
          };
        }),
      incrementVocab: (userId, count = 1) =>
        set((s) => ({
          progress: {
            ...s.progress,
            [userId]: {
              ...s.progress[userId],
              totalVocab: s.progress[userId].totalVocab + count,
            },
          },
        })),
      incrementLetters: (userId) =>
        set((s) => ({
          progress: {
            ...s.progress,
            [userId]: {
              ...s.progress[userId],
              totalLettersWritten: s.progress[userId].totalLettersWritten + 1,
            },
          },
        })),
      updateStreak: (userId) =>
        set((s) => {
          const p = s.progress[userId];
          const today = new Date().toDateString();
          const lastActive = p.lastActiveDate ? new Date(p.lastActiveDate).toDateString() : '';
          const yesterday = new Date(Date.now() - 86400000).toDateString();
          let streakDays = p.streakDays;
          if (lastActive === today) return s;
          if (lastActive === yesterday) streakDays += 1;
          else streakDays = 1;
          return {
            progress: {
              ...s.progress,
              [userId]: {
                ...p,
                streakDays,
                lastActiveDate: new Date().toISOString(),
              },
            },
          };
        }),
      setLevel: (userId, level) =>
        set((s) => ({
          progress: {
            ...s.progress,
            [userId]: { ...s.progress[userId], currentLevel: level },
          },
        })),
      getProgress: (userId) => get().progress[userId],
    }),
    { name: 'esperanza:progress' }
  )
);
