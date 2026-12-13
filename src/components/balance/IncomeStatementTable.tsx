import type { IncomeStatement } from '@/types';
import { formatAmountCents } from '@/utils/formatters';

const NAME = 'min-h-11 px-1 py-2 text-left text-sm font-normal text-ink sm:px-2 sm:text-base';
const AMOUNT = 'px-1 py-2 text-right text-sm tabular-nums text-ink sm:px-2 sm:text-base';

export function IncomeStatementTable({ statement }: { statement: IncomeStatement }) {
  const loss = statement.resultCents < 0;
  return (
    <div className="bamboo-frame-thin bg-paper p-2 sm:p-4">
      <h2 id="income-statement-title" className="mb-2 text-lg font-medium text-secondary-deep">
        Resultatenrekening vandaag
      </h2>
      <table aria-labelledby="income-statement-title" className="w-full border-collapse">
        <tbody>
          {statement.lines.map((l) => (
            <tr key={l.accountId}>
              <th scope="row" className={NAME}>
                {l.name}
              </th>
              <td className={AMOUNT}>{formatAmountCents(l.kind === 'kosten' ? -l.amountCents : l.amountCents)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" className={`${NAME} border-t-2 border-bamboo`}>
              {loss ? 'Verlies vandaag' : 'Resultaat vandaag'}
            </th>
            <td className={`${AMOUNT} border-t-2 border-bamboo`}>{formatAmountCents(statement.resultCents)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
