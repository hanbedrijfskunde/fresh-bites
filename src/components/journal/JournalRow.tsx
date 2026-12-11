import React from 'react';
import { AccountDropdown } from './AccountDropdown';
import { AmountInput } from './AmountInput';
import type { JournalRowState } from '@/types';

interface JournalRowProps {
  row: JournalRowState;
  onChange: (field: keyof JournalRowState, value: string) => void;
  onRemove: () => void;
  canRemove: boolean;
}

/**
 * Column template shared by the header, every row and the totals, so they line up.
 * Phone: account on its own line, debit and credit below it. From sm: one line.
 * The last column holds the remove button, inside the board instead of over its frame.
 */
export const JOURNAL_GRID =
  'grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_2rem] gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_2rem]';

export const JournalRow: React.FC<JournalRowProps> = ({
  row,
  onChange,
  onRemove,
  canRemove,
}) => {
  return (
    <div className={`${JOURNAL_GRID} items-end`}>
      {/* Account Dropdown */}
      <div className="col-span-2 sm:col-span-1">
        <AccountDropdown
          value={row.accountId}
          onChange={(value) => onChange('accountId', value || '')}
        />
      </div>

      {/* Debet Amount */}
      <div className="col-start-1 row-start-2 sm:col-start-2 sm:row-start-1">
        <span aria-hidden="true" className="mb-1 block text-xs font-semibold text-gray-600 sm:hidden">
          Debet
        </span>
        <AmountInput
          value={row.debitValue}
          onChange={(value) => {
            onChange('debitValue', value);
            // Clear credit if debit is entered
            if (value && row.creditValue) {
              onChange('creditValue', '');
            }
          }}
          label="Debet"
          error={row.hasError}
        />
      </div>

      {/* Credit Amount */}
      <div className="col-start-2 row-start-2 sm:col-start-3 sm:row-start-1">
        <span aria-hidden="true" className="mb-1 block text-xs font-semibold text-gray-600 sm:hidden">
          Credit
        </span>
        <AmountInput
          value={row.creditValue}
          onChange={(value) => {
            onChange('creditValue', value);
            // Clear debit if credit is entered
            if (value && row.debitValue) {
              onChange('debitValue', '');
            }
          }}
          label="Credit"
          error={row.hasError}
        />
      </div>

      {/* Remove button */}
      <div className="col-start-3 row-start-1 flex h-full items-center justify-center sm:col-start-4">
        {canRemove && (
          <button
            onClick={onRemove}
            className="grid h-8 w-8 place-items-center rounded-full text-gray-500 hover:bg-error/10 hover:text-error transition-colors"
            aria-label="Verwijder regel"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};
