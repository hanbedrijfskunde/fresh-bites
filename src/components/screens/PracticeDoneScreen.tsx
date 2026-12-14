import { useEffect } from 'react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { getPracticeItems } from '@/store/practiceItems';
import { practiceBalance } from '@/engine/PracticeEngine';
import { BALANCE_POSTS, OPENING_BALANCE } from '@/data/balance-sheet';
import { BalanceBoard } from '@/components/balance/BalanceBoard';

export function PracticeDoneScreen() {
  const progress = useSimulationStore((s) => s.practiceProgress);
  const goToScreen = useSimulationStore((s) => s.goToScreen);
  const resetPractice = useSimulationStore((s) => s.resetPractice);
  useEffect(() => {
    if (!progress) goToScreen('welcome');
  }, [progress, goToScreen]);
  if (!progress) return null;

  const items = getPracticeItems();
  const saldi = practiceBalance(items, progress);
  const mutated = BALANCE_POSTS.map((p) => p.id).filter((id) => saldi[id] !== OPENING_BALANCE[id]);
  const firstTry = items.filter((it) => {
    const p = progress.items[it.id];
    return p?.status === 'solved' && p.attempts === 1;
  }).length;

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-3 py-6 sm:px-6">
      <h1 className="font-display text-[2.75rem] leading-tight text-secondary-deep">Oefenen klaar!</h1>
      <p className="text-lg font-semibold text-ink">{`${firstTry} van de ${items.length} opgaven in één keer goed`}</p>
      <BalanceBoard title="Balans FreshBites" saldi={saldi} opening={OPENING_BALANCE} mutated={mutated} />
      <p className="text-ink">
        In de werkdag schrijf je zelf de journaalpost. De posten die je net aanwees, zijn de rekeningen die je nodig
        hebt.
      </p>
      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" onClick={resetPractice} className="btn btn-secondary min-h-11 px-6 py-3">
          Opnieuw oefenen
        </button>
        <button type="button" onClick={() => goToScreen('welcome')} className="btn btn-primary min-h-11 px-6 py-3">
          Start werkdag
        </button>
      </div>
    </main>
  );
}
