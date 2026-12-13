import { formatAmountCents } from '@/utils/formatters';

interface BalancePostRowProps {
  name: string;
  cents: number;
  openingCents?: number;
  mutated?: boolean;
}

const AMOUNT = 'w-[5.25rem] px-1 py-2 text-right text-sm tabular-nums sm:w-24 sm:px-2 sm:text-base';

export function BalancePostRow({ name, cents, openingCents, mutated = false }: BalancePostRowProps) {
  return (
    <tr className={mutated ? 'bg-bulb/60' : undefined}>
      <th scope="row" className="min-h-11 px-1 py-2 text-left text-sm font-normal text-ink sm:px-2 sm:text-base">
        {mutated && (
          <span aria-hidden="true" className="mr-1 text-primary">
            ●
          </span>
        )}
        {name}
        {mutated && <span className="sr-only"> gewijzigd vandaag</span>}
      </th>
      {openingCents !== undefined && <td className={`${AMOUNT} text-gray-600`}>{formatAmountCents(openingCents)}</td>}
      <td className={`${AMOUNT} text-ink`}>{formatAmountCents(cents)}</td>
    </tr>
  );
}
