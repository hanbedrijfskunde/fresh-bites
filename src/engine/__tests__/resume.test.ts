import { beforeEach, describe, expect, it } from 'vitest';
import { canResumeDay } from '@/engine/resume';
import { MAX_ATTEMPTS } from '@/utils/constants';
import { WRONG, resetStore, store, tx } from '@/test/store';
import type { Simulation, UserProgress } from '@/types';

function without(simulation: Simulation, accountId: string): Simulation {
  return {
    ...simulation,
    transactions: simulation.transactions.map((t) => ({
      ...t,
      correctAnswer: t.correctAnswer.filter((e) => e.account.id !== accountId),
    })),
  };
}

describe('canResumeDay', () => {
  beforeEach(() => resetStore());

  it('accepts a day generated with the current generator', () => {
    expect(canResumeDay(store().simulation!, store().userProgress!)).toBe(true);
  });

  it('accepts a completed current day', () => {
    for (let i = 0; i < 5; i++) for (let n = 0; n < 3; n++) store().submitAnswer(tx(i).id, WRONG);
    expect(store().userProgress!.status).toBe('completed');
    expect(canResumeDay(store().simulation!, store().userProgress!)).toBe(true);
  });

  it('rejects a day from before the BTW content (no transaction books Te verrekenen BTW)', () => {
    expect(canResumeDay(without(store().simulation!, 'te_verrekenen_btw'), store().userProgress!)).toBe(false);
  });

  it('rejects a day stuck on a transaction that is not completed but has MAX_ATTEMPTS attempts', () => {
    const progress = store().userProgress!;
    const id = tx(0).id;
    const stuck: UserProgress = {
      ...progress,
      transactionProgress: {
        ...progress.transactionProgress,
        [id]: { ...progress.transactionProgress[id], attempts: MAX_ATTEMPTS, status: 'active' },
      },
    };
    expect(canResumeDay(store().simulation!, stuck)).toBe(false);
  });

  it('accepts a completed transaction that has MAX_ATTEMPTS attempts', () => {
    store().submitAnswer(tx(0).id, WRONG);
    store().submitAnswer(tx(0).id, WRONG);
    store().submitAnswer(tx(0).id, WRONG);
    expect(canResumeDay(store().simulation!, store().userProgress!)).toBe(true);
  });
});
