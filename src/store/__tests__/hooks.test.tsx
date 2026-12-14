import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { resetStore, store } from '@/test/store';
import { usePracticeBalance } from '@/store/hooks';
import { OPENING_BALANCE } from '@/data/balance-sheet';

beforeEach(resetStore);

describe('usePracticeBalance', () => {
  it('has no previous while the current item is open, and gets one after a correct check', () => {
    act(() => store().startPractice());
    const { result } = renderHook(() => usePracticeBalance());
    expect(result.current.previous).toBeUndefined();

    act(() => {
      ['bank', 'kas', 'kas'].forEach((id) => store().togglePracticeMark(id as 'bank' | 'kas'));
      store().checkPracticeItem();
    });
    expect(result.current.previous).toEqual(OPENING_BALANCE);
    expect(result.current.saldi.bank).toBe(460_000);
    expect(result.current.saldi.kas).toBe(100_000);
  });
});
