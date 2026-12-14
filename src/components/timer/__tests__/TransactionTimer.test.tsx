import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render } from '@testing-library/react';
import { TransactionTimer } from '../TransactionTimer';
import { WRONG, progressOf, resetStore, store, tx } from '@/test/store';

const remaining = () => progressOf(1).timeRemaining ?? progressOf(1).timeLimit;

describe('TransactionTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetStore();
    // Complete transaction 0; transaction 1 is now active behind the final dialog
    for (let n = 0; n < 3; n++) store().submitAnswer(tx(0).id, WRONG);
    store().showModal({
      type: 'feedback',
      content: {
        isCorrect: false,
        showSolution: true,
        currentAttempt: 3,
        maxAttempts: 3,
        starsEarned: 0,
      } as never,
    });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('does not run the next clock behind a final feedback dialog, and resumes after closing', () => {
    const { unmount } = render(<TransactionTimer transactionId={tx(1).id} />);
    const start = remaining();
    act(() => void vi.advanceTimersByTime(3000));
    expect(remaining()).toBe(start);

    act(() => store().closeModal());
    act(() => void vi.advanceTimersByTime(3000));
    expect(remaining()).toBeLessThan(start);
    unmount();
  });

  it('keeps running behind a non-final dialog', () => {
    store().showModal({
      type: 'feedback',
      content: {
        isCorrect: false,
        showSolution: false,
        currentAttempt: 1,
        maxAttempts: 3,
        starsEarned: 0,
      } as never,
    });
    const { unmount } = render(<TransactionTimer transactionId={tx(1).id} />);
    const start = remaining();
    act(() => void vi.advanceTimersByTime(3000));
    expect(remaining()).toBeLessThan(start);
    unmount();
  });
});
