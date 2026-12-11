import { describe, it, expect } from 'vitest';
import { SimulationGenerator } from '@/engine/SimulationGenerator';
import { TRANSACTION_POOLS } from '../transaction-pools';
import { ACCOUNTS } from '../accounts';
import { DEFAULT_CONFIG } from '@/utils/constants';
import { formatCurrency } from '@/utils/formatters';
import { calculateVat } from '@/utils/vat';
import type { GeneratedTransaction, TransactionPool, TransactionTemplate } from '@/types';

const SEEDS = Array.from({ length: 60 }, (_, i) => `seed-${i}`);
const ALL_TEMPLATES = TRANSACTION_POOLS.flatMap((pool) => pool.templates);
const VAT_TEMPLATES = ALL_TEMPLATES.filter((t) => t.vat);

/** Genereer één template met veel seeds, zodat het hele bedragbereik voorbijkomt. */
function generateMany(template: TransactionTemplate): GeneratedTransaction[] {
  const pool: TransactionPool = {
    id: template.poolId,
    timeSlot: '09:00',
    label: 'test',
    templates: [template],
  };
  return SEEDS.map(
    (seed) =>
      new SimulationGenerator(seed).generateSimulation('student', [pool], DEFAULT_CONFIG)
        .transactions[0]
  );
}

const amountsOf = (tx: GeneratedTransaction) =>
  tx.correctAnswer.map((entry) => (entry.debit ?? 0) + (entry.credit ?? 0));

const dutch = (amount: number) =>
  amount.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

describe('rekeningschema', () => {
  it('bevat de rekening "Te verrekenen BTW"', () => {
    expect(ACCOUNTS.find((a) => a.id === 'te_verrekenen_btw')?.name).toBe('Te verrekenen BTW');
  });
});

describe.each(ALL_TEMPLATES.map((t) => [t.id, t] as const))('%s', (_id, template) => {
  const transactions = generateMany(template);

  it('de uitwerking is in balans', () => {
    for (const tx of transactions) {
      const debit = tx.correctAnswer.reduce((s, e) => s + (e.debit ?? 0), 0);
      const credit = tx.correctAnswer.reduce((s, e) => s + (e.credit ?? 0), 0);
      expect(Math.round(debit * 100), tx.message).toBe(Math.round(credit * 100));
    }
  });

  it('bedragen in de uitwerking zijn hele centen', () => {
    for (const tx of transactions) {
      for (const amount of amountsOf(tx)) {
        expect(Math.abs(amount * 100 - Math.round(amount * 100))).toBeLessThan(1e-6);
      }
    }
  });

  it('hints bevatten geen onvervangen {placeholders}', () => {
    for (const tx of transactions) {
      for (const hint of tx.hints) expect(hint.text).not.toMatch(/[{}]/);
    }
  });

  it('de laatste hint (volledige uitwerking) noemt elk bedrag uit de uitwerking', () => {
    for (const tx of transactions) {
      const solution = tx.hints.find((h) => h.level === 3)!.text;
      for (const amount of amountsOf(tx)) expect(solution).toContain(dutch(amount));
    }
  });

  if (template.attachment?.type === 'html') {
    it('elk bedrag uit de uitwerking staat op de bijlage', () => {
      for (const tx of transactions) {
        const html = tx.attachment!.htmlContent!;
        for (const amount of amountsOf(tx)) expect(html).toContain(formatCurrency(amount));
      }
    });
  }
});

describe.each(VAT_TEMPLATES.map((t) => [t.id, t] as const))('BTW in %s', (_id, template) => {
  const transactions = generateMany(template);
  const isSale = template.vat!.basis === 'excl' && template.poolId === 'pool_b';

  it('"BTW x% over excl" klopt ook vooruit gerekend, voor elk bedrag in het bereik', () => {
    // Een student controleert: excl × tarief = BTW. Bij terugrekenen uit een
    // incl.-bedrag kan dat door afronding 1 cent afwijken; dat mag niet.
    const { min, max, step } = template.amountRange;
    for (let amount = min; amount <= max; amount += step) {
      const vat = calculateVat(amount, template.vat!.rate, template.vat!.basis);
      const forward = Math.round((Math.round(vat.excl * 100) * vat.rate) / 100);
      expect(forward, `bedrag ${amount}`).toBe(Math.round(vat.btw * 100));
    }
  });

  it('boekt de BTW op "Te verrekenen BTW" aan de juiste kant', () => {
    for (const tx of transactions) {
      const row = tx.correctAnswer.find((e) => e.account.id === 'te_verrekenen_btw');
      expect(row, tx.message).toBeDefined();
      const amount = isSale ? row!.credit : row!.debit;
      expect(amount).toBe(tx.vat!.btw);
      expect(isSale ? row!.debit : row!.credit).toBeNull();
    }
  });
});

describe('koppeling bericht ↔ bijlage ↔ uitwerking (volledige simulaties)', () => {
  const simulations = Array.from({ length: 200 }, (_, i) =>
    new SimulationGenerator(`koppeling-${i}`).generateSimulation(
      'student',
      TRANSACTION_POOLS,
      DEFAULT_CONFIG
    )
  );
  const transactions = simulations.flatMap((s) => s.transactions);

  it('het bedrag in het bericht is het bedrag van de bijlage, tenzij er bewust een verschil is', () => {
    for (const tx of transactions) {
      if (tx.hasAmountMismatch) {
        const difference = Math.abs(tx.displayAmount! - tx.actualAmount);
        expect([10, 20, 30, 40, 50]).toContain(difference);
        expect(tx.message).toContain(`€${tx.displayAmount}`);
      } else {
        expect(tx.displayAmount).toBeUndefined();
        expect(tx.message).toContain(`€${tx.actualAmount}`);
      }
      // Bij BTW-transacties is het berichtbedrag het excl.- of incl.-bedrag van de bijlage
      if (tx.vat) expect(tx.actualAmount).toBe(tx.vat[tx.vat.basis]);
    }
  });

  it('bij een bewust verschil volgen bijlage en uitwerking de bijlage, niet het appje', () => {
    const mismatches = transactions.filter((tx) => tx.hasAmountMismatch);
    expect(mismatches.length).toBeGreaterThan(0);

    for (const tx of mismatches) {
      expect(tx.attachment?.htmlContent).toContain(formatCurrency(tx.actualAmount));
      expect(tx.attachment?.htmlContent).not.toContain(formatCurrency(tx.displayAmount!));
      expect(amountsOf(tx)).not.toContain(tx.displayAmount);
    }
  });

  it('een contant deelbedrag in het bericht staat ook op de factuur en in de uitwerking', () => {
    for (const tx of transactions.filter((t) => t.generatedAmounts.partial !== undefined)) {
      const partial = tx.generatedAmounts.partial!;
      expect(tx.message).toContain(`€${partial}`);
      expect(tx.attachment?.htmlContent).toContain(formatCurrency(partial));
      expect(amountsOf(tx)).toContain(partial);
    }
  });

  it('elke simulatie heeft één of twee bewuste verschillen', () => {
    for (const simulation of simulations) {
      const count = simulation.transactions.filter((tx) => tx.hasAmountMismatch).length;
      expect(count).toBeGreaterThanOrEqual(1);
      expect(count).toBeLessThanOrEqual(2);
    }
  });
});

describe('b1_verkoop_factuur', () => {
  const template = ALL_TEMPLATES.find((t) => t.id === 'b1_verkoop_factuur')!;

  it('het bericht noemt geen specificatie van de order, alleen het bedrag', () => {
    for (const tx of generateMany(template)) {
      expect(tx.message).not.toMatch(/broodjes|salade|koffie/i);
      const shownAmount = tx.displayAmount ?? tx.actualAmount;
      expect(tx.message.split(String(shownAmount)).length - 1).toBe(1);
    }
  });

  it('boekt Debiteuren incl. BTW, Omzet excl. BTW en Te verrekenen BTW', () => {
    for (const tx of generateMany(template)) {
      const byAccount = Object.fromEntries(tx.correctAnswer.map((e) => [e.account.id, e]));
      expect(byAccount.debiteuren.debit).toBe(tx.vat!.incl);
      expect(byAccount.omzet.credit).toBe(tx.vat!.excl);
      expect(byAccount.te_verrekenen_btw.credit).toBe(tx.vat!.btw);
      expect(tx.vat!.excl).toBe(tx.actualAmount);
    }
  });
});
