import { beforeEach, describe, expect, it } from 'vitest';
import { describeMarks } from '@/engine/PracticeEngine';
import { expectedMarks } from '@/engine/LedgerEngine';
import { resetStore, store, tx } from '@/test/store';

beforeEach(resetStore);

describe('handleTimerExpire', () => {
  it('shows the solution with the balance line', () => {
    store().handleTimerExpire(tx(0).id);
    const modal = store().activeModal;
    expect(modal.type).toBe('feedback');
    const content = modal.content as { showSolution: boolean; balanceLine?: string };
    expect(content.showSolution).toBe(true);
    expect(content.balanceLine).toBe(describeMarks(expectedMarks(tx(0).correctAnswer)));
    expect(content.balanceLine).toBeTruthy();
  });
});
