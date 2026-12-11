import React from 'react';
import { formatCurrency } from '@/utils/formatters';
import { JOURNAL_GRID } from './JournalRow';

interface BalanceIndicatorProps {
  debitTotal: number;
  creditTotal: number;
  isBalanced: boolean;
}

export const BalanceIndicator: React.FC<BalanceIndicatorProps> = ({
  debitTotal,
  creditTotal,
  isBalanced,
}) => {
  return (
    <div className="space-y-2">
      {/* Totals */}
      <div className={`${JOURNAL_GRID} text-sm font-semibold`}>
        <div className="hidden text-right text-gray-700 sm:block">Totaal</div>
        <div className="px-2 text-right text-ink tabular-nums">
          <span className="block text-xs text-gray-600 sm:hidden">Totaal debet</span>
          {formatCurrency(debitTotal)}
        </div>
        <div className="px-2 text-right text-ink tabular-nums">
          <span className="block text-xs text-gray-600 sm:hidden">Totaal credit</span>
          {formatCurrency(creditTotal)}
        </div>
      </div>

      {/* Balance indicator */}
      <div className="flex items-center justify-center gap-2 py-2">
        <span className="text-2xl" aria-hidden="true">⚖️</span>
        {isBalanced && debitTotal > 0 ? (
          <span className="rounded-full bg-success/10 px-3 py-1 text-success font-semibold">
            In balans ✓
          </span>
        ) : debitTotal > 0 || creditTotal > 0 ? (
          <span className="rounded-full bg-error/10 px-3 py-1 text-error font-semibold">
            Niet in balans ✗
          </span>
        ) : (
          <span className="text-gray-600">
            Vul bedragen in
          </span>
        )}
      </div>
    </div>
  );
};
