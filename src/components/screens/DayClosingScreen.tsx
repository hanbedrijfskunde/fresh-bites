import { useEffect, useState } from 'react';
import { LedgerCardModal } from '@/components/balance/LedgerCardModal';
import { getPoolByTemplateId } from '@/data/transaction-pools';
import { ledgerCard } from '@/engine/LedgerEngine';
import type { BalancePostId } from '@/types';
import { useSimulationStore } from '@/store/useSimulationStore';
import { useDayClosing } from '@/store/hooks';
import { FatimaClosingMessage } from '@/components/closing/FatimaClosingMessage';
import { IncomeStatementBlock } from '@/components/closing/IncomeStatementBlock';
import { EndBalanceBlock } from '@/components/closing/EndBalanceBlock';
import { ResultLinkBlock } from '@/components/closing/ResultLinkBlock';
import { StockFootnoteBlock } from '@/components/closing/StockFootnoteBlock';

export function DayClosingScreen() {
  const day = useDayClosing();
  const goToScreen = useSimulationStore((s) => s.goToScreen);
  const transactions = useSimulationStore((s) => s.simulation?.transactions);
  const [opened, setOpened] = useState<{ id: BalancePostId; opener: HTMLElement | null } | null>(null);
  const openPost = opened?.id ?? null;
  const hasDay = day !== null;
  useEffect(() => {
    if (!hasDay) goToScreen('welcome');
  }, [hasDay, goToScreen]);
  if (!day) return null;

  const card =
    openPost && transactions
      ? ledgerCard(
          openPost,
          day.opening,
          transactions.map((t) => {
            const pool = getPoolByTemplateId(t.templateId);
            return { prefix: pool?.timeSlot ?? '', label: pool?.label ?? '', entries: t.correctAnswer };
          })
        )
      : null;

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-3 py-6 sm:px-6">
      <h1 className="font-display text-[2.75rem] leading-tight text-secondary-deep">Dagafsluiting</h1>
      <FatimaClosingMessage />
      <IncomeStatementBlock day={day} />
      <EndBalanceBlock day={day} onOpenPost={(id, opener) => setOpened({ id, opener: opener ?? null })} />
      <ResultLinkBlock />
      <StockFootnoteBlock />
      <button type="button" onClick={() => goToScreen('end')} className="btn btn-primary min-h-11 self-end px-6 py-3">
        Naar je resultaten
      </button>
      {card && <LedgerCardModal card={card} opener={opened?.opener} onClose={() => setOpened(null)} />}
    </main>
  );
}
