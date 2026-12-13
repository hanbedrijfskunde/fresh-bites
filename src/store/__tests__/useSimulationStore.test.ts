import { beforeEach, describe, expect, it } from 'vitest';
import { WRONG, progressOf, resetStore, store, tx } from '@/test/store';

beforeEach(resetStore);

describe('submitAnswer', () => {
  it('keeps the transaction open after two wrong attempts', () => {
    store().submitAnswer(tx(0).id, WRONG);
    store().submitAnswer(tx(0).id, WRONG);
    expect(progressOf(0)).toMatchObject({ status: 'active', attempts: 2 });
    expect(store().userProgress!.currentTransactionIndex).toBe(0);
  });

  it('completes a transaction with 0 stars after the third wrong attempt', () => {
    for (let n = 0; n < 3; n++) store().submitAnswer(tx(0).id, WRONG);
    expect(progressOf(0)).toMatchObject({ status: 'completed', isCorrect: false, starsEarned: 0, attempts: 3 });
    expect(progressOf(1).status).toBe('active');
    expect(store().userProgress!.currentTransactionIndex).toBe(1);
  });

  it('completes the day after the third wrong attempt on the last transaction', () => {
    for (let i = 0; i < 5; i++) for (let n = 0; n < 3; n++) store().submitAnswer(tx(i).id, WRONG);
    expect(store().userProgress).toMatchObject({ status: 'completed', stars: 0 });
  });

  it('gives 1 star for a correct first attempt', () => {
    store().submitAnswer(tx(0).id, tx(0).correctAnswer);
    expect(progressOf(0).starsEarned).toBe(1);
    expect(store().userProgress!.stars).toBe(1);
  });

  it('does not mutate the previous progress objects', () => {
    const before = store().userProgress!;
    const beforeTx = before.transactionProgress[tx(0).id];
    store().submitAnswer(tx(0).id, WRONG);
    expect(beforeTx.attempts).toBe(0);
    expect(store().userProgress).not.toBe(before);
  });
});
