import { describe, expect, it } from 'vitest';
import { getAccountById } from '@/data/accounts';
import { OPENING_BALANCE } from '@/data/balance-sheet';
import { TRANSACTION_POOLS } from '@/data/transaction-pools';
import { applyEntries, dayClosing, expectedMarks, postMutations, totals } from '@/engine/LedgerEngine';
import { journalFor, PRD_DAY } from '@/test/journals';
import { calculateVat } from '@/utils/vat';

const E = (id: string, debit: number | null, credit: number | null) => ({
  account: getAccountById(id)!,
  debit,
  credit,
});

describe('LedgerEngine', () => {
  it('puts revenue and cost accounts on resultaat', () => {
    expect(postMutations([E('huurkosten', 150, null), E('bank', null, 150)])).toEqual({
      resultaat: 15000,
      bank: -15000,
    });
  });

  it('leaves out posts that net to zero', () => {
    expect(postMutations([E('bank', 100, null), E('bank', null, 100)])).toEqual({});
  });

  it('keeps activa equal to passiva and has a debet and a credit mark for every werkdag template', () => {
    for (const t of TRANSACTION_POOLS.flatMap((p) => p.templates)) {
      const pct = t.partialPaymentRange?.min;
      const incl = t.vat ? calculateVat(t.amountRange.min, t.vat.rate, t.vat.basis).incl : t.amountRange.min;
      const entries = journalFor(
        t.id,
        t.amountRange.min,
        pct ? Math.round((incl * pct) / 1000) * 10 : undefined
      );
      const after = totals(applyEntries(OPENING_BALANCE, entries));
      expect(after.activa, t.id).toBe(after.passiva);
      expect(Object.values(expectedMarks(entries)).sort(), t.id).toEqual(
        expect.arrayContaining(['credit', 'debet'])
      );
    }
  });

  it('reproduces the day closing of PRD §5.6.2', () => {
    const day = dayClosing(OPENING_BALANCE, PRD_DAY);
    expect(day.closing).toEqual({
      inventaris: 1_849_587, voorraad: 96_697, debiteuren: 80_000, bank: 433_150, kas: 92_000,
      eigen_vermogen: 2_320_000, resultaat: 20_000, crediteuren: 162_000, te_verrekenen_btw: 49_434,
    });
    expect(totals(day.closing)).toEqual({ activa: 2_551_434, passiva: 2_551_434 });
    expect(day.incomeStatement).toEqual({
      lines: [
        { accountId: 'omzet', name: 'Omzet', kind: 'opbrengst', amountCents: 35_000 },
        { accountId: 'huurkosten', name: 'Huurkosten', kind: 'kosten', amountCents: 15_000 },
      ],
      resultCents: 20_000,
    });
    expect(day.closing.resultaat).toBe(day.incomeStatement.resultCents);
    expect(day.mutatedPosts).toEqual([
      'inventaris', 'voorraad', 'debiteuren', 'bank', 'kas', 'resultaat', 'crediteuren', 'te_verrekenen_btw',
    ]);
  });

  it('gives a negative result on a loss day', () => {
    const day = dayClosing(OPENING_BALANCE, [{ correctAnswer: [E('huurkosten', 250, null), E('bank', null, 250)] }]);
    expect(day.incomeStatement.resultCents).toBe(-25_000);
    expect(day.closing.resultaat).toBe(-25_000);
    expect(totals(day.closing).activa).toBe(totals(day.closing).passiva);
  });

  it('applyEntries does not throw on a negative saldo', () => {
    expect(applyEntries({ ...OPENING_BALANCE, kas: 0 }, [E('bank', 10, null), E('kas', null, 10)]).kas).toBe(-1000);
  });
});
