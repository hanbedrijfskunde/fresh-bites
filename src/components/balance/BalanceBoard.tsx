import { useState } from 'react';
import { BALANCE_POSTS } from '@/data/balance-sheet';
import { totals } from '@/engine/LedgerEngine';
import type { BalanceMarks, BalancePostId, BalanceSaldi, BalanceSide } from '@/types';
import { formatAmountCents } from '@/utils/formatters';
import { BalancePostButton } from './BalancePostButton';
import { BalancePostRow } from './BalancePostRow';
import { BalanceTotals } from './BalanceTotals';

export interface BalanceBoardProps {
  title: string;
  saldi: BalanceSaldi;
  opening?: BalanceSaldi;
  mutated?: BalancePostId[];
  /** Marks per post; shown as the word DEBET/CREDIT, also without onToggle. */
  marks?: BalanceMarks;
  /** With onToggle the posts become buttons (practice phase). */
  onToggle?: (id: BalancePostId) => void;
  /** Posts that were marked wrong: red border and "klopt niet" in the accessible name. */
  wrong?: BalancePostId[];
  /** Balance before this item: changed posts show "oud → nieuw" and the difference. */
  previous?: BalanceSaldi;
  /** Table mode: changed posts become buttons that open their ledger card. */
  onOpenPost?: (id: BalancePostId, opener?: HTMLElement) => void;
}

const SIDES: { side: BalanceSide; caption: string }[] = [
  { side: 'activa', caption: 'Activa' },
  { side: 'passiva', caption: 'Passiva' },
];

const COL = 'w-[5.25rem] sm:w-24';
const COL_CHANGE = 'w-36';
const HEAD = 'px-1 pb-1 text-right text-xs font-normal text-gray-600 sm:px-2 sm:text-sm';

const postsOf = (side: BalanceSide) =>
  BALANCE_POSTS.filter((p) => p.side === side).sort((a, b) => a.order - b.order);

export function BalanceBoard({
  title,
  saldi,
  opening,
  mutated = [],
  marks = {},
  onToggle,
  wrong = [],
  previous,
  onOpenPost,
}: BalanceBoardProps) {
  const [lastToggled, setLastToggled] = useState<BalancePostId>();
  const end = totals(saldi);
  const start = opening ? totals(opening) : undefined;

  return (
    <section className="bamboo-frame-thin bg-paper p-2 sm:p-4">
      <h2 className="mb-2 text-lg font-medium text-secondary-deep">{title}</h2>
      {onToggle && (
        <div
          role="note"
          className="mb-3 space-y-1 rounded-lg border-l-4 border-secondary bg-lagoon-wash px-3 py-2 text-sm text-ink sm:text-base"
        >
          <p className="font-semibold">
            Wijs alleen de posten aan die door deze transactie veranderen. Je vult geen bedrag in.
          </p>
          <p>
            Klik 1× voor <span className="font-semibold text-secondary-deep">DEBET</span>, 2× voor{' '}
            <span className="font-semibold text-primary">CREDIT</span>, 3× om de post weer leeg te
            maken.
          </p>
        </div>
      )}
      {onToggle && (
        <p role="status" aria-live="polite" className="sr-only">
          {lastToggled &&
            `${BALANCE_POSTS.find((p) => p.id === lastToggled)?.name}: ${marks[lastToggled] ?? 'niks'}`}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {SIDES.map(({ side, caption }) =>
          onToggle ? (
            <div key={side}>
              <h3 className="pb-1 text-sm font-medium text-secondary">{caption}</h3>
              <ul className="space-y-1">
                {postsOf(side).map((p) => (
                  <li key={p.id}>
                    <BalancePostButton
                      name={p.name}
                      cents={saldi[p.id]}
                      previousCents={previous?.[p.id]}
                      mark={marks[p.id]}
                      wrong={wrong.includes(p.id)}
                      onToggle={() => {
                        setLastToggled(p.id);
                        onToggle(p.id);
                      }}
                    />
                  </li>
                ))}
              </ul>
              <p className="mt-1 flex justify-between border-t-2 border-bamboo px-2 py-2 text-sm tabular-nums text-ink sm:text-base">
                <span>Totaal</span>
                <span>{formatAmountCents(end[side])}</span>
              </p>
            </div>
          ) : (
            <table key={side} className="w-full table-fixed border-collapse sm:table-auto">
              <caption className="pb-1 text-left text-sm font-medium text-secondary">
                {caption}
              </caption>
              <colgroup>
                <col />
                {opening && <col className={COL} />}
                <col className={previous ? COL_CHANGE : COL} />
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
                {postsOf(side).map((p) => (
                  <BalancePostRow
                    key={p.id}
                    name={p.name}
                    cents={saldi[p.id]}
                    openingCents={opening?.[p.id]}
                    mutated={mutated.includes(p.id)}
                    mark={marks[p.id]}
                    previousCents={previous?.[p.id]}
                    onOpen={onOpenPost && ((opener) => onOpenPost(p.id, opener))}
                  />
                ))}
              </tbody>
              <BalanceTotals cents={end[side]} openingCents={start?.[side]} />
            </table>
          )
        )}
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
