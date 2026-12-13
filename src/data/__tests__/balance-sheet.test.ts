import { describe, expect, it } from 'vitest';
import { ACCOUNTS, getAccountById } from '@/data/accounts';
import { BALANCE_POSTS, OPENING_BALANCE, postForAccount } from '@/data/balance-sheet';
import type { BalanceSide } from '@/types';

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
});
