import { getAccountById } from '@/data/accounts';
import { useSimulationStore } from '@/store/useSimulationStore';
import type { JournalEntry } from '@/types';

export const WRONG: JournalEntry[] = [
  { account: getAccountById('kas')!, debit: 1, credit: null },
  { account: getAccountById('bank')!, debit: null, credit: 1 },
];
export const store = () => useSimulationStore.getState();
export const tx = (i: number) => store().simulation!.transactions[i];
export const progressOf = (i: number) => store().userProgress!.transactionProgress[tx(i).id];
export function resetStore(): void {
  localStorage.clear();
  store().resetSimulation();
  useSimulationStore.setState({ practiceProgress: null, practiceMarks: {}, practiceFeedback: null });
  store().initializeSimulation('test', 'seed-1');
}
