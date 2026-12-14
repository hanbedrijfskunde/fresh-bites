import { describe, it, expect } from 'vitest';
import { buildFormulaValues, evaluateFormula, resolveJournal } from '../journalFormulas';
import { calculateVat } from '@/utils/vat';
import { getAccountById } from '@/data/accounts';

describe('journalFormulas', () => {
  it('buildFormulaValues fills excl, btw, incl and rest', () => {
    expect(buildFormulaValues(600, calculateVat(600, 21, 'incl'), 180)).toEqual({
      amount: 600,
      partial: 180,
      excl: 495.87,
      btw: 104.13,
      incl: 600,
      rest: 420,
    });
  });

  it('evaluateFormula rounds to whole cents', () => {
    expect(evaluateFormula('amount - partial', { amount: 490.5, partial: 230 })).toBe(260.5);
  });

  it('evaluateFormula rounds floating point noise to whole cents', () => {
    expect(evaluateFormula('amount * 0.35', { amount: 700 })).toBe(245);
  });

  it('evaluateFormula throws on a typo in the formula', () => {
    expect(() => evaluateFormula('exl', { amount: 100 })).toThrow(/exl/);
  });

  it('evaluateFormula throws on a value the item does not have', () => {
    expect(() => evaluateFormula('excl', { amount: 100 })).toThrow(/excl/);
  });

  it('resolveJournal leaves an empty side null', () => {
    const kas = getAccountById('kas')!;
    expect(
      resolveJournal([{ account: kas, debitFormula: 'amount', creditFormula: null }], {
        amount: 100,
      })
    ).toEqual([{ account: kas, debit: 100, credit: null }]);
  });
});
