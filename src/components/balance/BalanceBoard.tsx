import { BALANCE_POSTS } from '@/data/balance-sheet';
import { totals } from '@/engine/LedgerEngine';
import type { BalancePostId, BalanceSaldi, BalanceSide } from '@/types';
import { BalancePostRow } from './BalancePostRow';
import { BalanceTotals } from './BalanceTotals';

export interface BalanceBoardProps {
  title: string;
  saldi: BalanceSaldi;
  opening?: BalanceSaldi;
  mutated?: BalancePostId[];
}

const SIDES: { side: BalanceSide; caption: string }[] = [
  { side: 'activa', caption: 'Activa' },
  { side: 'passiva', caption: 'Passiva' },
];

const COL = 'w-[5.25rem] sm:w-24';
const HEAD = 'w-[5.25rem] px-1 pb-1 text-right text-xs font-normal text-gray-600 sm:w-24 sm:px-2 sm:text-sm';

export function BalanceBoard({ title, saldi, opening, mutated = [] }: BalanceBoardProps) {
  const end = totals(saldi);
  const start = opening ? totals(opening) : undefined;

  return (
    <section className="bamboo-frame-thin bg-paper p-2 sm:p-4">
      <h2 className="mb-2 text-lg font-medium text-secondary-deep">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {SIDES.map(({ side, caption }) => (
          <table key={side} className="w-full table-fixed border-collapse sm:table-auto">
            <caption className="pb-1 text-left text-sm font-medium text-secondary">{caption}</caption>
            <colgroup>
              <col />
              {opening && <col className={COL} />}
              <col className={COL} />
            </colgroup>
            <thead>
              <tr>
                <th scope="col">
                  <span className="sr-only">Post</span>
                </th>
                {opening && (
                  <th scope="col" className={HEAD}>
                    begin
                  </th>
                )}
                <th scope="col" className={HEAD}>
                  {opening ? 'eind' : <span className="sr-only">bedrag</span>}
                </th>
              </tr>
            </thead>
            <tbody>
              {BALANCE_POSTS.filter((p) => p.side === side)
                .sort((a, b) => a.order - b.order)
                .map((p) => (
                  <BalancePostRow
                    key={p.id}
                    name={p.name}
                    cents={saldi[p.id]}
                    openingCents={opening?.[p.id]}
                    mutated={mutated.includes(p.id)}
                  />
                ))}
            </tbody>
            <BalanceTotals cents={end[side]} openingCents={start?.[side]} />
          </table>
        ))}
      </div>
      {(end.activa === end.passiva || mutated.length > 0) && (
        <div className="mt-2 flex flex-wrap justify-between gap-x-4 text-sm">
          {end.activa === end.passiva && <p className="text-success">Activa = passiva ✓</p>}
          {mutated.length > 0 && (
            <p aria-hidden="true" className="text-gray-600">
              <span className="text-primary">●</span> gewijzigd vandaag
            </p>
          )}
        </div>
      )}
    </section>
  );
}
