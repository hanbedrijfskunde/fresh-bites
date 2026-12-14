import React from 'react';
import { canCheck } from '@/engine/PracticeEngine';
import type { BalanceMarks } from '@/types';

interface PracticeActionBarProps {
  marks: BalanceMarks;
  /** A final verdict (correct or solution) is showing: only the counter stays. */
  final: boolean;
  hintsLeft: boolean;
  onHint: () => void;
  onCheck: () => void;
}

const WHY_DISABLED_ID = 'practice-check-why';

export const PracticeActionBar: React.FC<PracticeActionBarProps> = ({ marks, final, hintsLeft, onHint, onCheck }) => {
  const values = Object.values(marks);
  const debet = values.filter((m) => m === 'debet').length;
  const credit = values.filter((m) => m === 'credit').length;
  const checkable = canCheck(marks);

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold tabular-nums text-ink">{`${debet} debet · ${credit} credit`}</p>

      {!final && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={onHint} disabled={!hintsLeft} className="btn btn-hint min-h-11">
            💡 Hint
          </button>
          <button
            type="button"
            onClick={onCheck}
            disabled={!checkable}
            aria-describedby={checkable ? undefined : WHY_DISABLED_ID}
            className="btn btn-primary min-h-11"
          >
            Controleer
          </button>
        </div>
      )}

      {!final && !checkable && (
        <p id={WHY_DISABLED_ID} className="text-sm text-gray-700">
          Elke transactie heeft een debet- én een creditkant.
        </p>
      )}
    </div>
  );
};
