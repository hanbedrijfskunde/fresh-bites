import { describe, it, expect } from 'vitest';
import { PRACTICE_ITEMS } from '../practice-set';
import { practiceBalance, resolvePracticeItem } from '@/engine/PracticeEngine';
import { toCents } from '@/utils/vat';
import type { BalanceMarks, PracticeProgress } from '@/types';

const DATE = new Date('2026-12-14T09:00:00');
const ITEMS = PRACTICE_ITEMS.map((t) => resolvePracticeItem(t, DATE));
const MARKS: BalanceMarks[] = [
  { bank: 'debet', kas: 'credit' },
  { crediteuren: 'debet', bank: 'credit' },
  { resultaat: 'debet', bank: 'credit' },
  { voorraad: 'debet', te_verrekenen_btw: 'debet', crediteuren: 'credit' },
  { kas: 'debet', resultaat: 'credit', te_verrekenen_btw: 'credit' },
  { debiteuren: 'debet', resultaat: 'credit', te_verrekenen_btw: 'credit' },
  { bank: 'debet', eigen_vermogen: 'credit' },
];
const euros = (msg: string) =>
  [...msg.matchAll(/€\s?(\d{1,3}(?:\.\d{3})*(?:,\d{2})?)/g)].map((m) =>
    Number(m[1].replace(/\./g, '').replace(',', '.'))
  );

it('has the seven items of PRD §6.3 in order', () => {
  expect(PRACTICE_ITEMS.map((t) => t.id)).toEqual([
    'o1_kas_naar_bank',
    'o2_betaling_leverancier',
    'o3_huur',
    'o4_inkoop_op_rekening',
    'o5_verkoop_contant',
    'o6_verkoop_op_rekening',
    'o7_storting_eigen_vermogen',
  ]);
});

describe.each(ITEMS.map((item, i) => [item.id, item, MARKS[i]] as const))(
  '%s',
  (_id, item, marks) => {
    it('is balanced', () => {
      const sum = (k: 'debit' | 'credit') =>
        item.journal.reduce((t, e) => t + toCents(e[k] ?? 0), 0);
      expect(sum('debit')).toBe(sum('credit'));
    });
    it('names only amounts that are on the attachment', () => {
      const allowed = [
        item.amount,
        item.vatBreakdown?.excl,
        item.vatBreakdown?.btw,
        item.vatBreakdown?.incl,
      ];
      for (const e of euros(item.message)) expect(allowed).toContain(e);
    });
    it('expects the marks of PRD §6.3', () => expect(item.expectedMarks).toEqual(marks));
    it('has two hints and a key point', () => {
      expect(item.hints).toHaveLength(2);
      expect(item.keyPoint).not.toBe('');
    });
    it('renders its attachment exactly when it has one', () =>
      expect(Boolean(item.attachmentHtml)).toBe(Boolean(item.attachment)));
  }
);

it('the balance after O7 matches PRD §6.3', () => {
  const items = Object.fromEntries(
    ITEMS.map((i) => [i.id, { attempts: 1, hintsShown: 0, status: 'solved' } as const])
  );
  expect(practiceBalance(ITEMS, { introSeen: true, currentIndex: 7, items })).toEqual({
    inventaris: 1_800_000,
    voorraad: 100_000,
    debiteuren: 134_500,
    bank: 597_000,
    kas: 127_250,
    eigen_vermogen: 2_520_000,
    resultaat: 60_000,
    crediteuren: 115_600,
    te_verrekenen_btw: 63_150,
  });
});

it('practiceBalance only counts items that are solved or show the solution', () => {
  const progress = {
    introSeen: true,
    currentIndex: 1,
    items: {
      o1_kas_naar_bank: { attempts: 1, hintsShown: 0, status: 'solved' },
      o2_betaling_leverancier: { attempts: 1, hintsShown: 1, status: 'open' },
    },
  } as PracticeProgress;
  expect(practiceBalance(ITEMS, progress)).toMatchObject({
    bank: 460_000,
    kas: 100_000,
    crediteuren: 120_000,
  });
});
