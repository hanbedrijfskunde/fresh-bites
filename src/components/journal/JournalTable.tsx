import React, { useState } from 'react';
import { JournalRow, JOURNAL_GRID } from './JournalRow';
import { BalanceIndicator } from './BalanceIndicator';
import { ActionBar } from './ActionBar';
import { useSimulationStore } from '@/store/useSimulationStore';
import { getAccountById } from '@/data/accounts';
import { describeMarks } from '@/engine/PracticeEngine';
import { expectedMarks } from '@/engine/LedgerEngine';
import { parseAmount } from '@/utils/formatters';
import type { JournalRowState, JournalEntry } from '@/types';
import { MIN_JOURNAL_ROWS, MAX_JOURNAL_ROWS, MAX_ATTEMPTS } from '@/utils/constants';

interface JournalTableProps {
  transactionId: string;
}

export const JournalTable: React.FC<JournalTableProps> = ({ transactionId }) => {
  const { simulation, userProgress, submitAnswer, showModal } = useSimulationStore();

  const [rows, setRows] = useState<JournalRowState[]>([
    { id: '1', accountId: null, debitValue: '', creditValue: '', hasError: false },
    { id: '2', accountId: null, debitValue: '', creditValue: '', hasError: false },
  ]);

  const transaction = simulation?.transactions.find((t) => t.id === transactionId);
  const progress = userProgress?.transactionProgress[transactionId];

  // Calculate balance
  const debitTotal = rows.reduce((sum, r) => sum + (parseAmount(r.debitValue) || 0), 0);
  const creditTotal = rows.reduce((sum, r) => sum + (parseAmount(r.creditValue) || 0), 0);
  const isBalanced = Math.abs(debitTotal - creditTotal) < 0.01 && debitTotal > 0;

  const canSubmit = isBalanced && rows.some((r) => r.accountId !== null);

  const handleAddRow = () => {
    if (rows.length < MAX_JOURNAL_ROWS) {
      setRows([
        ...rows,
        {
          id: Date.now().toString(),
          accountId: null,
          debitValue: '',
          creditValue: '',
          hasError: false,
        },
      ]);
    }
  };

  const handleRemoveRow = (id: string) => {
    if (rows.length > MIN_JOURNAL_ROWS) {
      setRows(rows.filter((r) => r.id !== id));
    }
  };

  const handleRowChange = (id: string, field: keyof JournalRowState, value: string) => {
    setRows(rows.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const handleSubmit = () => {
    if (useSimulationStore.getState().activeModal.type !== 'none') return;
    if (!canSubmit || !transaction) return;

    // Convert rows to JournalEntry format
    const entries: JournalEntry[] = rows
      .filter((r) => r.accountId)
      .map((r) => ({
        account: getAccountById(r.accountId!)!,
        debit: parseAmount(r.debitValue),
        credit: parseAmount(r.creditValue),
      }));

    const result = submitAnswer(transactionId, entries);

    // Show feedback modal
    const isCorrect = result.isValid;
    const after = useSimulationStore.getState().userProgress?.transactionProgress[transactionId];
    const currentAttempt = after?.attempts ?? 0;
    const showSolution = !isCorrect && currentAttempt >= MAX_ATTEMPTS;

    showModal({
      type: 'feedback',
      content: {
        isCorrect,
        message: isCorrect
          ? transaction.feedbackCorrect.message
          : transaction.feedbackIncorrect.message,
        characterQuote: isCorrect ? transaction.feedbackCorrect.characterQuote : undefined,
        starsEarned: after?.starsEarned ?? 0,
        currentAttempt,
        maxAttempts: MAX_ATTEMPTS,
        showSolution,
        solution: showSolution ? transaction.correctAnswer : undefined,
        validationResult: result,
        balanceLine:
          isCorrect || showSolution
            ? describeMarks(expectedMarks(transaction.correctAnswer))
            : undefined,
      },
    });
  };

  return (
    <div className="bamboo-frame-thin bg-paper shadow-board p-5 sm:p-6">
      <h2 className="font-display text-[1.75rem] leading-tight text-secondary-deep mb-4">
        Jouw journaalpost
      </h2>

      <div className="space-y-3">
        {/* Column headers */}
        <div className={`${JOURNAL_GRID} hidden text-sm font-semibold text-gray-600 sm:grid`}>
          <div className="px-2">Rekening</div>
          <div className="px-2 text-right">Debet</div>
          <div className="px-2 text-right">Credit</div>
        </div>

        {/* Rows */}
        {rows.map((row) => (
          <JournalRow
            key={row.id}
            row={row}
            onChange={(field, value) => handleRowChange(row.id, field, value)}
            onRemove={() => handleRemoveRow(row.id)}
            canRemove={rows.length > MIN_JOURNAL_ROWS}
          />
        ))}

        {/* Add row button */}
        {rows.length < MAX_JOURNAL_ROWS && (
          <button
            onClick={handleAddRow}
            className="mt-2 rounded-full px-3 py-1.5 text-sm font-semibold text-primary hover:bg-bulb/60 hover:text-primary-dark transition-colors"
          >
            + Regel toevoegen
          </button>
        )}
      </div>

      {/* Balance indicator */}
      <div className="mt-6 pt-4 border-t-2 border-dashed border-gray-200">
        <BalanceIndicator
          debitTotal={debitTotal}
          creditTotal={creditTotal}
          isBalanced={isBalanced}
        />
      </div>

      {/* Action bar */}
      <ActionBar
        transactionId={transactionId}
        canSubmit={canSubmit}
        onSubmit={handleSubmit}
        attempts={progress?.attempts || 0}
      />
    </div>
  );
};
