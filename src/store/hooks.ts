import { useMemo } from 'react';
import { useSimulationStore } from './useSimulationStore';
import { OPENING_BALANCE } from '@/data/balance-sheet';
import { practiceBalance } from '@/engine/PracticeEngine';
import { getPracticeItems } from './practiceItems';
import { dayClosing } from '@/engine/LedgerEngine';
import type { BalanceSaldi, DayClosing } from '@/types';

/** The day closing, derived from the correct answers of the generated werkdag. */
export function useDayClosing(): DayClosing | null {
  const simulation = useSimulationStore((s) => s.simulation);
  return useMemo(
    () => (simulation ? dayClosing(OPENING_BALANCE, simulation.transactions) : null),
    [simulation]
  );
}

/**
 * The practice balance. `previous` is the same calculation with the current item left open, and is
 * only present once that item has a final verdict, so the screen can show what the item changed.
 */
export function usePracticeBalance(): { saldi: BalanceSaldi; previous?: BalanceSaldi } {
  const progress = useSimulationStore((s) => s.practiceProgress);
  return useMemo(() => {
    const items = getPracticeItems();
    if (!progress) return { saldi: OPENING_BALANCE };
    const saldi = practiceBalance(items, progress);
    const current = items[progress.currentIndex];
    const status = current && progress.items[current.id]?.status;
    if (status !== 'solved' && status !== 'solution_shown') return { saldi };
    const previous = practiceBalance(items, {
      ...progress,
      items: { ...progress.items, [current.id]: { ...progress.items[current.id], status: 'open' } },
    });
    return { saldi, previous };
  }, [progress]);
}
