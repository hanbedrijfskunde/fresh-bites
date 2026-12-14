import { useMemo } from 'react';
import { useSimulationStore } from './useSimulationStore';
import { OPENING_BALANCE } from '@/data/balance-sheet';
import { dayClosing } from '@/engine/LedgerEngine';
import type { DayClosing } from '@/types';

/** The day closing, derived from the correct answers of the generated werkdag. */
export function useDayClosing(): DayClosing | null {
  const simulation = useSimulationStore((s) => s.simulation);
  return useMemo(
    () => (simulation ? dayClosing(OPENING_BALANCE, simulation.transactions) : null),
    [simulation]
  );
}
