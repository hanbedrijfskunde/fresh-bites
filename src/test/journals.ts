import { TRANSACTION_POOLS } from '@/data/transaction-pools';
import { buildFormulaValues, resolveJournal } from '@/engine/journalFormulas';
import type { JournalEntry } from '@/types';
import { calculateVat } from '@/utils/vat';

/** The werkdag journal of one template, as the generator builds it. */
export function journalFor(templateId: string, amount: number, partial?: number): JournalEntry[] {
  const template = TRANSACTION_POOLS.flatMap((p) => p.templates).find((t) => t.id === templateId);
  if (!template) throw new Error(`Unknown template: ${templateId}`);
  const vat = template.vat ? calculateVat(amount, template.vat.rate, template.vat.basis) : undefined;
  return resolveJournal(template.correctAnswerTemplate, buildFormulaValues(amount, vat, partial));
}

/** The example day of PRD §5.6.2. */
export const PRD_DAY: { correctAnswer: JournalEntry[] }[] = [
  journalFor('a1_voorraad_contant', 400),
  journalFor('b1_verkoop_factuur', 350),
  journalFor('c1_huur', 150),
  journalFor('d1_inventaris_split', 600, 180),
  journalFor('e1_klant_betaalt', 381.5),
].map((correctAnswer) => ({ correctAnswer }));
