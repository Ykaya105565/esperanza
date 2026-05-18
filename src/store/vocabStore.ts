import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserId, VocabItem, SRSCard } from '../types';
import { calculateNextReview } from '../utils/srs';
import { addDays } from 'date-fns';

interface VocabStore {
  learned: Record<UserId, VocabItem[]>;
  srsCards: Record<UserId, SRSCard[]>;
  addVocab: (userId: UserId, item: VocabItem) => void;
  removeVocab: (userId: UserId, vocabId: string) => void;
  isLearned: (userId: UserId, vocabId: string) => boolean;
  getDueCards: (userId: UserId) => SRSCard[];
  reviewCard: (userId: UserId, vocabId: string, quality: 0 | 1 | 2 | 3) => void;
  initCardIfNeeded: (userId: UserId, vocabId: string) => void;
}

const defaultCard = (vocabId: string, userId: string): SRSCard => ({
  vocabId,
  userId,
  easeFactor: 2.5,
  interval: 1,
  repetitions: 0,
  dueDate: new Date().toISOString(),
  totalReviews: 0,
  successCount: 0,
});

export const useVocabStore = create<VocabStore>()(
  persist(
    (set, get) => ({
      learned: { ozgur: [], ozge: [] },
      srsCards: { ozgur: [], ozge: [] },
      addVocab: (userId, item) =>
        set((s) => {
          if (s.learned[userId].some((v) => v.id === item.id)) return s;
          const card = defaultCard(item.id, userId);
          return {
            learned: {
              ...s.learned,
              [userId]: [...s.learned[userId], item],
            },
            srsCards: {
              ...s.srsCards,
              [userId]: [...s.srsCards[userId], card],
            },
          };
        }),
      removeVocab: (userId, vocabId) =>
        set((s) => ({
          learned: {
            ...s.learned,
            [userId]: s.learned[userId].filter((v) => v.id !== vocabId),
          },
          srsCards: {
            ...s.srsCards,
            [userId]: s.srsCards[userId].filter((c) => c.vocabId !== vocabId),
          },
        })),
      isLearned: (userId, vocabId) =>
        get().learned[userId].some((v) => v.id === vocabId),
      getDueCards: (userId) => {
        const now = new Date();
        return get().srsCards[userId].filter((c) => new Date(c.dueDate) <= now);
      },
      reviewCard: (userId, vocabId, quality) =>
        set((s) => {
          const cards = s.srsCards[userId];
          const idx = cards.findIndex((c) => c.vocabId === vocabId);
          if (idx === -1) return s;
          const updated = calculateNextReview(cards[idx], quality);
          const newCards = [...cards];
          newCards[idx] = updated;
          return { srsCards: { ...s.srsCards, [userId]: newCards } };
        }),
      initCardIfNeeded: (userId, vocabId) =>
        set((s) => {
          if (s.srsCards[userId].some((c) => c.vocabId === vocabId)) return s;
          return {
            srsCards: {
              ...s.srsCards,
              [userId]: [...s.srsCards[userId], defaultCard(vocabId, userId)],
            },
          };
        }),
    }),
    { name: 'esperanza:vocab' }
  )
);
