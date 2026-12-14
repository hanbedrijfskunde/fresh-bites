import type {
  JournalEntry,
  ValidationResult,
  ValidationError,
  EntryMatchResult,
  BalanceCheck,
  GeneratedTransaction,
} from '@/types';
import { formatCurrency } from '@/utils/formatters';
import { calculateVat } from '@/utils/vat';

const rowAmount = (entry: JournalEntry): number => (entry.debit || 0) + (entry.credit || 0);
const sameAmount = (a: number, b: number): boolean => Math.abs(a - b) < 0.01;

export class ValidationEngine {
  /**
   * Validate user's journal entry against correct answer
   */
  public validate(
    userEntry: JournalEntry[],
    correctAnswer: JournalEntry[],
    transaction?: GeneratedTransaction
  ): ValidationResult {
    const errors: ValidationError[] = [];
    const entryMatches: EntryMatchResult[] = [];

    // Step 1: Check if entries are not empty
    if (userEntry.length === 0 || this.hasEmptyRows(userEntry)) {
      errors.push({
        type: 'EMPTY_ENTRY',
        message: 'Vul minimaal één regel in met rekening en bedrag.',
      });
    }

    // Step 2: Check balance
    const debitTotal = this.calculateTotal(userEntry, 'debit');
    const creditTotal = this.calculateTotal(userEntry, 'credit');
    const isBalanced = Math.abs(debitTotal - creditTotal) < 0.01; // Floating point tolerance

    const balanceCheck: BalanceCheck = {
      isBalanced,
      debitTotal,
      creditTotal,
    };

    if (!isBalanced) {
      errors.push({
        type: 'NOT_BALANCED',
        message: `Debet (${formatCurrency(debitTotal)}) is niet gelijk aan credit (${formatCurrency(creditTotal)}).`,
      });
    }

    // Step 3: Match entries
    const { matches, missingEntries, extraEntries } = this.matchEntries(userEntry, correctAnswer);

    entryMatches.push(...matches);

    if (missingEntries.length > 0) {
      errors.push({
        type: 'MISSING_ENTRY',
        message: `Je mist ${missingEntries.length} regel(s) in je journaalpost.`,
      });
    }

    if (extraEntries.length > 0) {
      errors.push({
        type: 'EXTRA_ENTRIES',
        message: `Je hebt ${extraEntries.length} regel(s) te veel.`,
      });
    }

    // Check individual incorrect entries
    const incorrectMatches = matches.filter((m) => !m.isCorrect);
    if (incorrectMatches.length > 0) {
      errors.push({
        type: 'INCORRECT_ENTRY',
        message: `${incorrectMatches.length} regel(s) zijn niet correct.`,
      });
    }

    // Step 4: Check for amount mismatch (if user used chat amount instead of receipt amount)
    if (transaction?.hasAmountMismatch && errors.length > 0) {
      if (this.usedChatAmount(userEntry, correctAnswer, transaction)) {
        // Add mismatch error at the beginning (highest priority)
        errors.unshift({
          type: 'AMOUNT_MISMATCH',
          message: this.mismatchMessage(transaction),
        });
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      balanceCheck,
      entryMatches,
    };
  }

  /**
   * Check if any rows are empty
   */
  private hasEmptyRows(entries: JournalEntry[]): boolean {
    return entries.some(
      (e) =>
        !e.account ||
        (e.debit === null && e.credit === null) ||
        (e.debit === 0 && e.credit === 0)
    );
  }

  /**
   * Calculate total for debit or credit side
   */
  private calculateTotal(entries: JournalEntry[], side: 'debit' | 'credit'): number {
    return entries.reduce((sum, entry) => {
      const value = side === 'debit' ? entry.debit : entry.credit;
      return sum + (value || 0);
    }, 0);
  }

  /**
   * Match user entries against correct answer
   */
  private matchEntries(
    userEntry: JournalEntry[],
    correctAnswer: JournalEntry[]
  ): {
    matches: EntryMatchResult[];
    missingEntries: JournalEntry[];
    extraEntries: JournalEntry[];
  } {
    const matches: EntryMatchResult[] = [];
    const unmatchedCorrect = [...correctAnswer];
    const unmatchedUser = [...userEntry];

    // Find exact matches
    for (let i = unmatchedUser.length - 1; i >= 0; i--) {
      const userRow = unmatchedUser[i];
      const matchIndex = unmatchedCorrect.findIndex((correct) => this.entriesMatch(userRow, correct));

      if (matchIndex !== -1) {
        matches.push({
          userEntry: userRow,
          expectedEntry: unmatchedCorrect[matchIndex],
          isCorrect: true,
          issues: [],
        });
        unmatchedCorrect.splice(matchIndex, 1);
        unmatchedUser.splice(i, 1);
      }
    }

    // Elke resterende regel telt maar op één manier mee: als foute regel
    // (gekoppeld aan een verwachte regel), als ontbrekend of als overbodig.

    // 1. Juiste rekening, fout bedrag of verkeerde kant
    for (let i = unmatchedUser.length - 1; i >= 0; i--) {
      const userRow = unmatchedUser[i];
      const index = unmatchedCorrect.findIndex((c) => c.account.id === userRow.account.id);
      if (index === -1) continue;

      const expected = unmatchedCorrect[index];
      const issues: string[] = [];
      if (Math.abs((userRow.debit || 0) - (expected.debit || 0)) >= 0.01) {
        issues.push('Verkeerd debetbedrag');
      }
      if (Math.abs((userRow.credit || 0) - (expected.credit || 0)) >= 0.01) {
        issues.push('Verkeerd creditbedrag');
      }
      matches.push({ userEntry: userRow, expectedEntry: expected, isCorrect: false, issues });
      unmatchedCorrect.splice(index, 1);
      unmatchedUser.splice(i, 1);
    }

    // 2. Verkeerde rekening: koppel aan een nog openstaande verwachte regel
    while (unmatchedUser.length > 0 && unmatchedCorrect.length > 0) {
      matches.push({
        userEntry: unmatchedUser.shift()!,
        expectedEntry: unmatchedCorrect.shift()!,
        isCorrect: false,
        issues: ['Verkeerde rekening'],
      });
    }

    // 3. Wat overblijft is ontbrekend (verwacht) of overbodig (ingevuld)
    return {
      matches,
      missingEntries: unmatchedCorrect,
      extraEntries: unmatchedUser,
    };
  }

  /**
   * Check if two journal entries match exactly
   */
  private entriesMatch(a: JournalEntry, b: JournalEntry): boolean {
    return (
      a.account.id === b.account.id &&
      Math.abs((a.debit || 0) - (b.debit || 0)) < 0.01 &&
      Math.abs((a.credit || 0) - (b.credit || 0)) < 0.01
    );
  }

  /**
   * Melding bij een bewust verschil tussen chat en bijlage. Bij BTW staat erbij
   * welk bedrag van de bijlage bedoeld is (excl. BTW of het totaal incl. BTW).
   */
  private mismatchMessage(transaction: GeneratedTransaction): string {
    const isReceipt = transaction.attachment?.filename?.toLowerCase().startsWith('kassabon');
    const vatNote =
      transaction.vat?.basis === 'excl'
        ? ' excl. BTW'
        : transaction.vat?.basis === 'incl'
          ? ' incl. BTW'
          : '';

    return `⚠️ Let op! Het bedrag in de chat (${formatCurrency(transaction.displayAmount!)}) komt niet overeen met het bedrag op de ${isReceipt ? 'kassabon' : 'factuur'} (${formatCurrency(transaction.actualAmount)}${vatNote}). Controleer altijd de bijgevoegde documenten! 📋`;
  }

  /**
   * Heeft de student een bedrag uit de chat gebruikt in plaats van de bijlage?
   * Een bedrag dat ook in de juiste uitwerking staat, telt niet mee: wie alleen
   * bijlagebedragen gebruikt, krijgt nooit de chatmelding.
   */
  private usedChatAmount(
    userEntry: JournalEntry[],
    correctAnswer: JournalEntry[],
    transaction: GeneratedTransaction
  ): boolean {
    const chatAmounts = this.chatAmounts(transaction);
    const correctAmounts = correctAnswer.map(rowAmount);

    return userEntry.some((entry) => {
      const amount = rowAmount(entry);
      return (
        chatAmounts.some((c) => sameAmount(amount, c)) &&
        !correctAmounts.some((c) => sameAmount(amount, c))
      );
    });
  }

  /**
   * Alle bedragen die je uit het chatbedrag kunt afleiden. Bij een gesplitste
   * aankoop (d1, d2) staat het chatbedrag zelf in geen enkele regel, maar de
   * excl., de BTW en de rest na de contante betaling wel.
   */
  private chatAmounts(transaction: GeneratedTransaction): number[] {
    const display = transaction.displayAmount!;
    if (!transaction.vat) return [display];

    const vat = calculateVat(display, transaction.vat.rate, transaction.vat.basis);
    const amounts = [display, vat.excl, vat.btw, vat.incl];
    const partial = transaction.generatedAmounts?.partial;
    if (partial !== undefined) amounts.push(vat.incl - partial);
    return amounts;
  }
}
