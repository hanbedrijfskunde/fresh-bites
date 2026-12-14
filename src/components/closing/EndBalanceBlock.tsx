import { BalanceBoard } from '@/components/balance/BalanceBoard';
import type { BalancePostId, DayClosing } from '@/types';

export function EndBalanceBlock({ day, onOpenPost }: { day: DayClosing; onOpenPost?: (id: BalancePostId, opener?: HTMLElement) => void }) {
  return (
    <BalanceBoard
      title="Balans einde dag"
      saldi={day.closing}
      opening={day.opening}
      mutated={day.mutatedPosts}
      onOpenPost={onOpenPost}
    />
  );
}
