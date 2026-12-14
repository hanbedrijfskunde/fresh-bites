import type { Mark } from '@/types';
import { formatAmountCents } from '@/utils/formatters';
import { PostChange } from './PostChange';

interface BalancePostRowProps {
  name: string;
  cents: number;
  openingCents?: number;
  mutated?: boolean;
  mark?: Mark;
  previousCents?: number;
  /** Makes a changed post a button that opens its ledger card. */
  onOpen?: (opener: HTMLElement) => void;
}

const AMOUNT = 'px-1 py-2 text-right text-sm tabular-nums sm:px-2 sm:text-base';

export function BalancePostRow({
  name,
  cents,
  openingCents,
  mutated = false,
  mark,
  previousCents,
  onOpen,
}: BalancePostRowProps) {
  return (
    <tr className={mutated ? 'bg-bulb/60' : undefined}>
      <th
        scope="row"
        className={`px-1 text-left text-sm font-normal text-ink sm:px-2 sm:text-base ${mutated && onOpen ? 'py-0' : 'py-2'}`}
      >
        {mutated && !onOpen && (
          <span aria-hidden="true" className="mr-1 text-primary">
            ●
          </span>
        )}
        {mutated && onOpen ? (
          <button
            type="button"
            onClick={(e) => onOpen(e.currentTarget)}
            aria-label={`${name}, begin € ${formatAmountCents(openingCents ?? 0)}, eind € ${formatAmountCents(cents)}, bekijk mutaties`}
            className="inline-flex min-h-11 items-center text-left underline decoration-dotted underline-offset-4"
          >
            <span>
              <span aria-hidden="true" className="mr-1 text-primary">
                ●
              </span>
              {name}
            </span>
          </button>
        ) : (
          name
        )}
        {mutated && !onOpen && <span className="sr-only"> gewijzigd vandaag</span>}
        {mark && ' '}
        {mark && <span className="ml-2 text-xs">{mark.toUpperCase()}</span>}
      </th>
      {openingCents !== undefined && (
        <td className={`${AMOUNT} text-gray-600`}>{formatAmountCents(openingCents)}</td>
      )}
      <td className={`${AMOUNT} text-ink`}>
        <PostChange cents={cents} previous={previousCents} />
      </td>
    </tr>
  );
}
