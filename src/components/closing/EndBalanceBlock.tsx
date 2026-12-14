import { BalanceBoard } from '@/components/balance/BalanceBoard';
import type { DayClosing } from '@/types';

export function EndBalanceBlock({ day }: { day: DayClosing }) {
  return <BalanceBoard title="Balans einde dag" saldi={day.closing} opening={day.opening} mutated={day.mutatedPosts} />;
}
