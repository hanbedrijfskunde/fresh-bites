import React, { useEffect, useRef } from 'react';
import { BALANCE_POSTS, postForAccount } from '@/data/balance-sheet';
import { explainMark } from '@/engine/PracticeEngine';
import type { MarkCheck, PracticeFeedbackStage } from '@/engine/PracticeEngine';
import { formatCurrency } from '@/utils/formatters';
import type { Account, PracticeItem } from '@/types';

interface PracticeFeedbackProps {
  item: PracticeItem;
  stage: PracticeFeedbackStage;
  check: MarkCheck;
  onNext: () => void;
}

const HEADINGS: Record<PracticeFeedbackStage, string> = {
  correct: '✅ Goed!',
  solution: 'Dit is de uitwerking.',
  hint1: 'Nog niet goed.',
  per_post: 'Nog niet goed.',
};

function missingText(count: number): string {
  return count === 1 ? 'Er mist nog een post' : `Er missen nog ${count} posten`;
}

/** Each revenue or cost account once, in journal order. */
function resultAccounts(item: PracticeItem): Account[] {
  const accounts: Account[] = [];
  for (const line of item.journal) {
    if (postForAccount(line.account) === 'resultaat' && !accounts.some((a) => a.id === line.account.id)) {
      accounts.push(line.account);
    }
  }
  return accounts;
}

export const PracticeFeedback: React.FC<PracticeFeedbackProps> = ({ item, stage, check, onNext }) => {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, [stage]);

  const isFinal = stage === 'correct' || stage === 'solution';
  const headingColor = stage === 'correct' ? 'text-success' : stage === 'solution' ? 'text-secondary-deep' : 'text-error';

  return (
    <section aria-label="Feedback" className="space-y-3 rounded-2xl bg-paper p-4 shadow-sm">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className={`text-lg font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary ${headingColor}`}
      >
        {HEADINGS[stage]}
      </h2>

      {stage === 'per_post' && check.missingCount > 0 && (
        <p className="text-ink">{missingText(check.missingCount)}</p>
      )}

      {isFinal && (
        <>
          <ul className="space-y-1 text-ink">
            {BALANCE_POSTS.filter((post) => item.expectedMarks[post.id]).map((post) => {
              const mark = item.expectedMarks[post.id]!;
              return <li key={post.id}>{`${post.name}: ${mark}. ${explainMark(post.id, mark)}`}</li>;
            })}
          </ul>

          <p className="text-ink">{item.keyPoint}</p>

          <div>
            <h3 className="mb-1 font-semibold text-secondary-deep">Zo schrijf je dit op</h3>
            <table className="w-full text-sm text-ink">
              <thead>
                <tr className="text-left">
                  <th scope="col" className="py-1 pr-2 font-semibold">Rekening</th>
                  <th scope="col" className="py-1 px-2 text-right font-semibold">Debet</th>
                  <th scope="col" className="py-1 pl-2 text-right font-semibold">Credit</th>
                </tr>
              </thead>
              <tbody>
                {item.journal.map((line, i) => (
                  <tr key={i}>
                    <td className="py-1 pr-2">{line.account.name}</td>
                    <td className="py-1 px-2 text-right tabular-nums">{line.debit ? formatCurrency(line.debit) : ''}</td>
                    <td className="py-1 pl-2 text-right tabular-nums">{line.credit ? formatCurrency(line.credit) : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {resultAccounts(item).map((account) => (
            <p key={account.id} className="text-ink">{`${account.name} telt op de balans mee in Resultaat vandaag.`}</p>
          ))}

          <button type="button" onClick={onNext} className="btn btn-primary min-h-11">
            Volgende
          </button>
        </>
      )}
    </section>
  );
};
