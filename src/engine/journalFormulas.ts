import type { FormulaString, JournalEntry, JournalEntryTemplate } from '@/types';
import { fromCents, toCents, type VatBreakdown } from '@/utils/vat';

// `type`, not `interface`: it must stay assignable to the Record<string, number | undefined> of fillHints.
export type FormulaValues = {
  amount: number;
  partial?: number;
  excl?: number;
  btw?: number;
  incl?: number;
  rest?: number;
};

/**
 * Alle bedragen die formules en hints mogen gebruiken.
 * `rest` = incl (of amount zonder BTW) min partial, in hele centen.
 */
export function buildFormulaValues(
  amount: number,
  vat?: VatBreakdown,
  partial?: number
): FormulaValues {
  return {
    amount,
    partial,
    excl: vat?.excl,
    btw: vat?.btw,
    incl: vat?.incl,
    rest:
      partial !== undefined
        ? fromCents(toCents(vat?.incl ?? amount) - toCents(partial))
        : undefined,
  };
}

/**
 * Evaluate formula string with values, rounded to whole cents.
 */
export function evaluateFormula(formula: FormulaString, values: FormulaValues): number {
  let expression = formula;

  // Replace variable names with their values
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined) {
      const regex = new RegExp(`\\b${key}\\b`, 'g');
      expression = expression.replace(regex, value.toString());
    }
  }

  try {
    // Safely evaluate simple arithmetic expressions
    // This handles: "amount", "partial", "amount - partial"
    // eslint-disable-next-line no-eval
    const result = eval(expression);
    // Afronden op hele centen, zodat bijv. 490.5 - 230 geen zwevendekommaruis geeft
    return typeof result === 'number' ? fromCents(toCents(result)) : 0;
  } catch (error) {
    console.error('Formula evaluation error:', formula, error);
    return 0;
  }
}

/**
 * Resolve journal entry templates into concrete journal entries.
 */
export function resolveJournal(
  templates: JournalEntryTemplate[],
  values: FormulaValues
): JournalEntry[] {
  return templates.map((template) => ({
    account: template.account,
    debit: template.debitFormula ? evaluateFormula(template.debitFormula, values) : null,
    credit: template.creditFormula ? evaluateFormula(template.creditFormula, values) : null,
  }));
}
