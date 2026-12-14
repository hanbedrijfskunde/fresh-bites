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
}

const AMOUNT = 'px-1 py-2 text-right text-sm tabular-nums sm:px-2 sm:text-base';

export function BalancePostRow({
  name,
  cents,
  openingCents,
  mutated = false,
  mark,
  previousCents,
}: BalancePostRowProps) {
  return (
    <tr className={mutated ? 'bg-bulb/60' : undefined}>
      <th
        scope="row"
        className="px-1 py-2 text-left text-sm font-normal text-ink sm:px-2 sm:text-base"
      >
        {mutated && (
          <span aria-hidden="true" className="mr-1 text-primary">
            ●
          </span>
        )}
        {name}
        {mutated && <span className="sr-only"> gewijzigd vandaag</span>}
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
