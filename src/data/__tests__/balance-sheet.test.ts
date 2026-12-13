import { describe, expect, it } from 'vitest';
import { ACCOUNTS, getAccountById } from '@/data/accounts';
import { BALANCE_POSTS, OPENING_BALANCE, postForAccount } from '@/data/balance-sheet';
import { TRANSACTION_POOLS } from '@/data/transaction-pools';
import { postMutations } from '@/engine/LedgerEngine';
import { buildFormulaValues, resolveJournal } from '@/engine/journalFormulas';
import type { AmountRange, BalancePostId, BalanceSide, TransactionPool, TransactionTemplate } from '@/types';
import { calculateVat } from '@/utils/vat';

type Outflow = Partial<Record<BalancePostId, number>>;

const rangeValues = ({ min, max, step }: AmountRange): number[] => {
  const values: number[] = [];
  for (let i = 0; min + i * step <= max + 1e-9; i++) values.push(min + i * step);
  return values;
};

/**
 * Per post, the largest outflow (cents) one workday can cause: activa max(0, -mutation),
 * passiva max(0, +mutation), resultaat left out. Summed over pools (one template per pool).
 * Candidates are a superset of what the generator picks, so this errs on the safe side.
 */
function worstCase(pools: TransactionPool[]): Outflow {
  const all = pools.flatMap((p) => p.templates);
  const sideOf = (id: BalancePostId) => BALANCE_POSTS.find((p) => p.id === id)!.side;
  const candidates = (t: TransactionTemplate): number[] => {
    if (!t.paysInvoiceOf) return rangeValues(t.amountRange);
    const ref = all.find((x) => x.id === t.paysInvoiceOf!.templateId)!;
    return rangeValues(ref.amountRange).map((v) =>
      ref.vat ? calculateVat(v, ref.vat.rate, ref.vat.basis).incl : v,
    );
  };
  const total: Outflow = {};
  for (const pool of pools) {
    const worstOfPool: Outflow = {};
    for (const t of pool.templates) {
      for (const amount of candidates(t)) {
        const vat = t.vat ? calculateVat(amount, t.vat.rate, t.vat.basis) : undefined;
        const base = vat ? vat.incl : amount;
        const partials = t.partialPaymentRange
          ? rangeValues(t.partialPaymentRange).map((pct) => Math.round((base * pct) / 100 / 10) * 10)
          : [undefined];
        for (const partial of partials) {
          const entries = resolveJournal(t.correctAnswerTemplate, buildFormulaValues(amount, vat, partial));
          for (const [id, m] of Object.entries(postMutations(entries)) as [BalancePostId, number][]) {
            if (id === 'resultaat') continue;
            const outflow = Math.max(0, sideOf(id) === 'activa' ? -m : m);
            worstOfPool[id] = Math.max(worstOfPool[id] ?? 0, outflow);
          }
        }
      }
    }
    for (const [id, v] of Object.entries(worstOfPool) as [BalancePostId, number][]) {
      total[id] = (total[id] ?? 0) + v;
    }
  }
  return total;
}

describe('balance sheet', () => {
  it('maps every account to an existing balance post', () => {
    for (const a of ACCOUNTS) expect(BALANCE_POSTS.map((p) => p.id)).toContain(postForAccount(a));
  });

  it('maps revenue and cost accounts to resultaat', () => {
    expect(postForAccount(getAccountById('omzet')!)).toBe('resultaat');
    expect(postForAccount(getAccountById('huurkosten')!)).toBe('resultaat');
    expect(postForAccount(getAccountById('eigen_vermogen')!)).toBe('eigen_vermogen');
  });

  it('opening balance totals € 25.000,00 on both sides', () => {
    const side = (s: BalanceSide) =>
      BALANCE_POSTS.filter((p) => p.side === s).reduce((t, p) => t + OPENING_BALANCE[p.id], 0);
    expect(side('activa')).toBe(2_500_000);
    expect(side('passiva')).toBe(2_500_000);
  });

  it('no post except resultaat drops below zero on any werkdag (TC-28)', () => {
    const worst = worstCase(TRANSACTION_POOLS);
    for (const p of BALANCE_POSTS.filter((p) => p.id !== 'resultaat')) {
      const outflow = worst[p.id] ?? 0;
      expect(
        outflow,
        `${p.name}: worst-case outflow ${outflow} cents exceeds opening balance ${OPENING_BALANCE[p.id]} cents`,
      ).toBeLessThanOrEqual(OPENING_BALANCE[p.id]);
    }
  });

  it('the worst case grows when a range widens', () => {
    const widened = TRANSACTION_POOLS.map((pool) =>
      pool.id !== 'pool_a'
        ? pool
        : {
            ...pool,
            templates: pool.templates.map((t) =>
              t.id === 'a1_voorraad_contant' ? { ...t, amountRange: { ...t.amountRange, max: 2000 } } : t,
            ),
          },
    );
    expect(worstCase(widened).kas!).toBeGreaterThan(150_000);
  });
});
