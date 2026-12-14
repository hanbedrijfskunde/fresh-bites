import { describe, it, expect } from 'vitest';
import { ValidationEngine } from '../ValidationEngine';
import type { JournalEntry, GeneratedTransaction, Account } from '@/types';

// Mock accounts for testing
const KAS: Account = { id: 'kas', name: 'Kas', type: 'activa', category: 'debit' };
const BANK: Account = { id: 'bank', name: 'Bank', type: 'activa', category: 'debit' };
const VOORRAAD: Account = { id: 'voorraad', name: 'Voorraad', type: 'activa', category: 'debit' };
const OMZET: Account = { id: 'omzet', name: 'Omzet', type: 'opbrengsten', category: 'credit' };
const CREDITEUREN: Account = { id: 'crediteuren', name: 'Crediteuren', type: 'passiva', category: 'credit' };
const BTW: Account = { id: 'te_verrekenen_btw', name: 'Te verrekenen BTW', type: 'passiva', category: 'credit' };
const INVENTARIS: Account = { id: 'inventaris', name: 'Inventaris', type: 'activa', category: 'debit' };
const OVERIGE_KOSTEN: Account = { id: 'overige_kosten', name: 'Overige kosten', type: 'kosten', category: 'debit' };

describe('ValidationEngine', () => {
  const validator = new ValidationEngine();

  describe('validate - basic validation', () => {
    it('should validate correct balanced entry', () => {
      const userEntry: JournalEntry[] = [
        { account: VOORRAAD, debit: 100, credit: null },
        { account: KAS, debit: null, credit: 100 },
      ];
      const correctAnswer: JournalEntry[] = [
        { account: VOORRAAD, debit: 100, credit: null },
        { account: KAS, debit: null, credit: 100 },
      ];

      const result = validator.validate(userEntry, correctAnswer);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject unbalanced entry', () => {
      const userEntry: JournalEntry[] = [
        { account: VOORRAAD, debit: 100, credit: null },
        { account: KAS, debit: null, credit: 50 }, // Wrong amount
      ];
      const correctAnswer: JournalEntry[] = [
        { account: VOORRAAD, debit: 100, credit: null },
        { account: KAS, debit: null, credit: 100 },
      ];

      const result = validator.validate(userEntry, correctAnswer);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual(
        expect.objectContaining({ type: 'NOT_BALANCED' })
      );
      expect(result.balanceCheck.debitTotal).toBe(100);
      expect(result.balanceCheck.creditTotal).toBe(50);
    });

    it('should reject empty entries', () => {
      const result = validator.validate([], [
        { account: KAS, debit: 100, credit: null },
      ]);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual(
        expect.objectContaining({ type: 'EMPTY_ENTRY' })
      );
    });

    it('should detect missing entries', () => {
      const userEntry: JournalEntry[] = [
        { account: VOORRAAD, debit: 100, credit: null },
        // Missing second entry
      ];
      const correctAnswer: JournalEntry[] = [
        { account: VOORRAAD, debit: 100, credit: null },
        { account: KAS, debit: null, credit: 100 },
      ];

      const result = validator.validate(userEntry, correctAnswer);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual(
        expect.objectContaining({ type: 'MISSING_ENTRY' })
      );
    });

    it('should detect extra entries', () => {
      const userEntry: JournalEntry[] = [
        { account: VOORRAAD, debit: 100, credit: null },
        { account: KAS, debit: null, credit: 100 },
        { account: BANK, debit: 50, credit: null }, // Extra
        { account: OMZET, debit: null, credit: 50 }, // Extra
      ];
      const correctAnswer: JournalEntry[] = [
        { account: VOORRAAD, debit: 100, credit: null },
        { account: KAS, debit: null, credit: 100 },
      ];

      const result = validator.validate(userEntry, correctAnswer);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual(
        expect.objectContaining({ type: 'EXTRA_ENTRIES' })
      );
    });

    it('should detect incorrect account', () => {
      const userEntry: JournalEntry[] = [
        { account: BANK, debit: 100, credit: null }, // Wrong account (should be VOORRAAD)
        { account: KAS, debit: null, credit: 100 },
      ];
      const correctAnswer: JournalEntry[] = [
        { account: VOORRAAD, debit: 100, credit: null },
        { account: KAS, debit: null, credit: 100 },
      ];

      const result = validator.validate(userEntry, correctAnswer);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual(
        expect.objectContaining({ type: 'INCORRECT_ENTRY' })
      );
    });

    it('should detect incorrect amount', () => {
      const userEntry: JournalEntry[] = [
        { account: VOORRAAD, debit: 150, credit: null }, // Wrong amount
        { account: KAS, debit: null, credit: 150 },
      ];
      const correctAnswer: JournalEntry[] = [
        { account: VOORRAAD, debit: 100, credit: null },
        { account: KAS, debit: null, credit: 100 },
      ];

      const result = validator.validate(userEntry, correctAnswer);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual(
        expect.objectContaining({ type: 'INCORRECT_ENTRY' })
      );
    });

    it('juiste rekeningen met foute bedragen tellen alleen als "niet correct", niet ook als gemist of te veel', () => {
      const userEntry: JournalEntry[] = [
        { account: VOORRAAD, debit: 490, credit: null },
        { account: BTW, debit: 44.1, credit: null },
        { account: CREDITEUREN, debit: null, credit: 534.1 },
      ];
      const correctAnswer: JournalEntry[] = [
        { account: VOORRAAD, debit: 500, credit: null },
        { account: BTW, debit: 45, credit: null },
        { account: CREDITEUREN, debit: null, credit: 545 },
      ];

      const result = validator.validate(userEntry, correctAnswer);
      expect(result.errors.map((e) => e.type)).toEqual(['INCORRECT_ENTRY']);
      expect(result.errors[0].message).toBe('3 regel(s) zijn niet correct.');
    });

    it('een vergeten BTW-regel telt als gemist, de foute regel als niet correct', () => {
      const userEntry: JournalEntry[] = [
        { account: VOORRAAD, debit: 500, credit: null },
        { account: CREDITEUREN, debit: null, credit: 500 },
      ];
      const correctAnswer: JournalEntry[] = [
        { account: VOORRAAD, debit: 500, credit: null },
        { account: BTW, debit: 45, credit: null },
        { account: CREDITEUREN, debit: null, credit: 545 },
      ];

      const result = validator.validate(userEntry, correctAnswer);
      const types = result.errors.map((e) => e.type);
      expect(types).toContain('MISSING_ENTRY');
      expect(types).toContain('INCORRECT_ENTRY');
      expect(types).not.toContain('EXTRA_ENTRIES');
      expect(result.errors.find((e) => e.type === 'MISSING_ENTRY')!.message).toContain('1 regel');
    });

    it('een overbodige regel telt alleen als te veel', () => {
      const userEntry: JournalEntry[] = [
        { account: VOORRAAD, debit: 100, credit: null },
        { account: KAS, debit: null, credit: 100 },
        { account: BANK, debit: 50, credit: null },
        { account: OMZET, debit: null, credit: 50 },
      ];
      const correctAnswer: JournalEntry[] = [
        { account: VOORRAAD, debit: 100, credit: null },
        { account: KAS, debit: null, credit: 100 },
      ];

      const result = validator.validate(userEntry, correctAnswer);
      expect(result.errors.map((e) => e.type)).toEqual(['EXTRA_ENTRIES']);
    });

    it('should detect swapped debit/credit', () => {
      const userEntry: JournalEntry[] = [
        { account: VOORRAAD, debit: null, credit: 100 }, // Swapped
        { account: KAS, debit: 100, credit: null },       // Swapped
      ];
      const correctAnswer: JournalEntry[] = [
        { account: VOORRAAD, debit: 100, credit: null },
        { account: KAS, debit: null, credit: 100 },
      ];

      const result = validator.validate(userEntry, correctAnswer);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual(
        expect.objectContaining({ type: 'INCORRECT_ENTRY' })
      );
    });
  });

  describe('validate - floating point tolerance', () => {
    it('should handle floating point precision issues', () => {
      const userEntry: JournalEntry[] = [
        { account: VOORRAAD, debit: 100.005, credit: null },
        { account: KAS, debit: null, credit: 100.005 },
      ];
      const correctAnswer: JournalEntry[] = [
        { account: VOORRAAD, debit: 100, credit: null },
        { account: KAS, debit: null, credit: 100 },
      ];

      const result = validator.validate(userEntry, correctAnswer);
      // Should be valid within tolerance of 0.01
      expect(result.balanceCheck.isBalanced).toBe(true);
    });

    it('should reject amounts outside tolerance', () => {
      const userEntry: JournalEntry[] = [
        { account: VOORRAAD, debit: 100.02, credit: null }, // Outside 0.01 tolerance
        { account: KAS, debit: null, credit: 100.02 },
      ];
      const correctAnswer: JournalEntry[] = [
        { account: VOORRAAD, debit: 100, credit: null },
        { account: KAS, debit: null, credit: 100 },
      ];

      const result = validator.validate(userEntry, correctAnswer);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual(
        expect.objectContaining({ type: 'INCORRECT_ENTRY' })
      );
    });
  });

  describe('validate - amount mismatch detection', () => {
    it('should detect when user used chat amount instead of receipt amount', () => {
      const userEntry: JournalEntry[] = [
        { account: VOORRAAD, debit: 350, credit: null }, // User used displayAmount
        { account: KAS, debit: null, credit: 350 },
      ];
      const correctAnswer: JournalEntry[] = [
        { account: VOORRAAD, debit: 400, credit: null }, // Actual amount
        { account: KAS, debit: null, credit: 400 },
      ];

      const transaction = {
        hasAmountMismatch: true,
        displayAmount: 350, // Chat shows 350
        actualAmount: 400,  // Receipt shows 400
      } as GeneratedTransaction;

      const result = validator.validate(userEntry, correctAnswer, transaction);
      expect(result.isValid).toBe(false);
      expect(result.errors[0].type).toBe('AMOUNT_MISMATCH');
      expect(result.errors[0].message).toContain('350');
      expect(result.errors[0].message).toContain('400');
    });

    it('noemt bij een factuur excl. BTW het subtotaal excl. BTW, in Nederlandse notatie', () => {
      const userEntry: JournalEntry[] = [
        { account: VOORRAAD, debit: 450, credit: null },
        { account: KAS, debit: null, credit: 450 },
      ];
      const correctAnswer: JournalEntry[] = [
        { account: VOORRAAD, debit: 500, credit: null },
        { account: KAS, debit: null, credit: 500 },
      ];
      const transaction = {
        hasAmountMismatch: true,
        displayAmount: 450,
        actualAmount: 500,
        vat: { rate: 9, basis: 'excl', excl: 500, btw: 45, incl: 545 },
      } as GeneratedTransaction;

      const result = validator.validate(userEntry, correctAnswer, transaction);
      expect(result.errors[0].type).toBe('AMOUNT_MISMATCH');
      expect(result.errors[0].message).toContain('excl. BTW');
      expect(result.errors[0].message).toContain('450,00');
      expect(result.errors[0].message).toContain('500,00');
    });

    it('should not show mismatch error if amounts are correct', () => {
      const userEntry: JournalEntry[] = [
        { account: VOORRAAD, debit: 400, credit: null }, // Correct amount
        { account: KAS, debit: null, credit: 400 },
      ];
      const correctAnswer: JournalEntry[] = [
        { account: VOORRAAD, debit: 400, credit: null },
        { account: KAS, debit: null, credit: 400 },
      ];

      const transaction = {
        hasAmountMismatch: true,
        displayAmount: 350,
        actualAmount: 400,
      } as GeneratedTransaction;

      const result = validator.validate(userEntry, correctAnswer, transaction);
      expect(result.isValid).toBe(true);
      expect(result.errors).not.toContainEqual(
        expect.objectContaining({ type: 'AMOUNT_MISMATCH' })
      );
    });

    describe('bij een gesplitste aankoop incl. BTW (d1 frituurpan, d2 reparatie)', () => {
      // Factuur: € 605 incl. 21% = € 500 excl. + € 105 BTW; € 180 contant, rest € 425.
      // Chat noemt € 645: € 533,06 excl. + € 111,94 BTW; rest 645 − 180 = € 465.
      const correctAnswer: JournalEntry[] = [
        { account: INVENTARIS, debit: 500, credit: null },
        { account: BTW, debit: 105, credit: null },
        { account: KAS, debit: null, credit: 180 },
        { account: CREDITEUREN, debit: null, credit: 425 },
      ];
      const transaction = {
        hasAmountMismatch: true,
        displayAmount: 645,
        actualAmount: 605,
        generatedAmounts: { amount: 605, partial: 180 },
        vat: { rate: 21, basis: 'incl', excl: 500, btw: 105, incl: 605 },
      } as GeneratedTransaction;

      it('wijst op de factuur als de student de hele post vanuit het chatbedrag rekent', () => {
        const userEntry: JournalEntry[] = [
          { account: INVENTARIS, debit: 533.06, credit: null },
          { account: BTW, debit: 111.94, credit: null },
          { account: KAS, debit: null, credit: 180 },
          { account: CREDITEUREN, debit: null, credit: 465 },
        ];

        const result = validator.validate(userEntry, correctAnswer, transaction);
        expect(result.errors[0].type).toBe('AMOUNT_MISMATCH');
        expect(result.errors[0].message).toContain('645,00');
        expect(result.errors[0].message).toContain('605,00');
      });

      it.each([
        ['excl. BTW', 0, { account: INVENTARIS, debit: 533.06, credit: null }],
        ['BTW', 1, { account: BTW, debit: 111.94, credit: null }],
        ['restschuld', 3, { account: CREDITEUREN, debit: null, credit: 465 }],
      ])('herkent een %s die uit het chatbedrag komt', (_label, row, chatRow) => {
        const userEntry = correctAnswer.map((entry, i) => (i === row ? chatRow : entry));

        const result = validator.validate(userEntry, correctAnswer, transaction);
        expect(result.errors[0].type).toBe('AMOUNT_MISMATCH');
      });

      it('geeft geen chatmelding als een factuurbedrag toevallig gelijk is aan een chatbedrag', () => {
        // Chat € 650 met € 150 contant: chat-rest 650 − 150 = € 500 = excl. op de factuur.
        // De student gebruikt alleen factuurbedragen, maar kiest de verkeerde rekening.
        const factuur: JournalEntry[] = [
          { account: INVENTARIS, debit: 500, credit: null },
          { account: BTW, debit: 105, credit: null },
          { account: KAS, debit: null, credit: 150 },
          { account: CREDITEUREN, debit: null, credit: 455 },
        ];
        const userEntry: JournalEntry[] = [
          { account: OVERIGE_KOSTEN, debit: 500, credit: null },
          ...factuur.slice(1),
        ];
        const coincidence = {
          ...transaction,
          displayAmount: 650,
          generatedAmounts: { amount: 605, partial: 150 },
        } as GeneratedTransaction;

        const result = validator.validate(userEntry, factuur, coincidence);
        expect(result.isValid).toBe(false);
        expect(result.errors).not.toContainEqual(
          expect.objectContaining({ type: 'AMOUNT_MISMATCH' })
        );
      });
    });
  });

  describe('validate - complex scenarios', () => {
    it('should validate multi-row entries correctly', () => {
      const userEntry: JournalEntry[] = [
        { account: BANK, debit: 500, credit: null },
        { account: KAS, debit: null, credit: 200 },
        { account: VOORRAAD, debit: null, credit: 300 },
      ];
      const correctAnswer: JournalEntry[] = [
        { account: BANK, debit: 500, credit: null },
        { account: KAS, debit: null, credit: 200 },
        { account: VOORRAAD, debit: null, credit: 300 },
      ];

      const result = validator.validate(userEntry, correctAnswer);
      expect(result.isValid).toBe(true);
      expect(result.balanceCheck.debitTotal).toBe(500);
      expect(result.balanceCheck.creditTotal).toBe(500);
    });

    it('should handle entries in different order', () => {
      const userEntry: JournalEntry[] = [
        { account: KAS, debit: null, credit: 100 },
        { account: VOORRAAD, debit: 100, credit: null },
      ];
      const correctAnswer: JournalEntry[] = [
        { account: VOORRAAD, debit: 100, credit: null },
        { account: KAS, debit: null, credit: 100 },
      ];

      const result = validator.validate(userEntry, correctAnswer);
      expect(result.isValid).toBe(true);
    });
  });
});
