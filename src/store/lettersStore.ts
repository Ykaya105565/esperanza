import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Letter, WritingEntry, UserId } from '../types';

interface LettersStore {
  letters: Letter[];
  writings: Record<UserId, WritingEntry[]>;
  addLetter: (letter: Letter) => void;
  markRead: (letterId: string) => void;
  getInbox: (userId: UserId) => Letter[];
  getSent: (userId: UserId) => Letter[];
  addWriting: (userId: UserId, entry: WritingEntry) => void;
  getWritings: (userId: UserId) => WritingEntry[];
}

export const useLettersStore = create<LettersStore>()(
  persist(
    (set, get) => ({
      letters: [],
      writings: { ozgur: [], ozge: [] },
      addLetter: (letter) =>
        set((s) => ({ letters: [...s.letters, letter] })),
      markRead: (letterId) =>
        set((s) => ({
          letters: s.letters.map((l) =>
            l.id === letterId ? { ...l, readAt: new Date().toISOString() } : l
          ),
        })),
      getInbox: (userId) =>
        get().letters.filter((l) => l.toUserId === userId).sort(
          (a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime()
        ),
      getSent: (userId) =>
        get().letters.filter((l) => l.fromUserId === userId).sort(
          (a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime()
        ),
      addWriting: (userId, entry) =>
        set((s) => ({
          writings: {
            ...s.writings,
            [userId]: [entry, ...s.writings[userId]],
          },
        })),
      getWritings: (userId) => get().writings[userId],
    }),
    { name: 'esperanza:letters' }
  )
);
