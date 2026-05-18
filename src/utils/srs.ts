import { addDays } from 'date-fns';
import type { SRSCard } from '../types';

export function calculateNextReview(card: SRSCard, quality: 0 | 1 | 2 | 3): SRSCard {
  let { easeFactor, interval, repetitions } = card;

  if (quality < 2) {
    repetitions = 0;
    interval = quality === 0 ? 0.007 : 0.21; // ~10min or ~5h
  } else {
    repetitions += 1;
    if (repetitions === 1) interval = 1;
    else if (repetitions === 2) interval = 3;
    else interval = Math.round(interval * easeFactor);
  }

  easeFactor = Math.max(
    1.3,
    easeFactor + (0.1 - (3 - quality) * (0.08 + (3 - quality) * 0.02))
  );

  return {
    ...card,
    easeFactor,
    interval,
    repetitions,
    dueDate: addDays(new Date(), interval).toISOString(),
    lastReviewed: new Date().toISOString(),
    totalReviews: card.totalReviews + 1,
    successCount: quality >= 2 ? card.successCount + 1 : card.successCount,
  };
}

export function getDueCount(cards: SRSCard[]): number {
  const now = new Date();
  return cards.filter((c) => new Date(c.dueDate) <= now).length;
}

export function getNextDueCard(cards: SRSCard[]): SRSCard | null {
  const now = new Date();
  const due = cards.filter((c) => new Date(c.dueDate) <= now);
  if (due.length === 0) return null;
  return due.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())[0];
}
