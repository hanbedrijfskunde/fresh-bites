import { postForAccount } from '@/data/balance-sheet';
import { MAX_ATTEMPTS } from '@/utils/constants';
import type { Simulation, UserProgress } from '@/types';

/**
 * Whether a saved werkdag can be continued or reviewed with the current game.
 * Days from before the BTW content book no Te verrekenen BTW, and days from before the
 * three-attempts fix can hold a transaction that is not completed but out of attempts.
 */
export function canResumeDay(simulation: Simulation, userProgress: UserProgress): boolean {
  const booksBtw = simulation.transactions.some((t) =>
    t.correctAnswer.some((e) => postForAccount(e.account) === 'te_verrekenen_btw')
  );
  if (!booksBtw) return false;
  const stuck = Object.values(userProgress.transactionProgress).some(
    (p) => p.status !== 'completed' && p.attempts >= MAX_ATTEMPTS
  );
  return !stuck;
}
