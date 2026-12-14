import { formatAmountCents } from '@/utils/formatters';

interface BalanceTotalsProps {
  cents: number;
  openingCents?: number;
}

const AMOUNT =
  'border-t-2 border-bamboo px-1 py-2 text-right text-sm tabular-nums sm:px-2 sm:text-base';

/** Totaalregel van één kant. De eerste cel is een rowheader, zodat een schermlezer "Totaal" bij het bedrag noemt. */
export function BalanceTotals({ cents, openingCents }: BalanceTotalsProps) {
  return (
    <tfoot>
      <tr>
        <th
          scope="row"
          className="border-t-2 border-bamboo px-1 py-2 text-left text-sm font-normal text-ink sm:px-2 sm:text-base"
        >
          Totaal
        </th>
        {openingCents !== undefined && (
          <td className={`${AMOUNT} text-gray-600`}>{formatAmountCents(openingCents)}</td>
        )}
        <td className={`${AMOUNT} text-ink`}>{formatAmountCents(cents)}</td>
      </tr>
    </tfoot>
  );
}
