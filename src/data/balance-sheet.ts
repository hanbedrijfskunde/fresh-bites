import type { Account, BalancePost, BalancePostId, BalanceSaldi } from '@/types';

export const BALANCE_POSTS: BalancePost[] = [
  { id: 'inventaris',        name: 'Inventaris',        side: 'activa',  order: 1 },
  { id: 'voorraad',          name: 'Voorraad',          side: 'activa',  order: 2 },
  { id: 'debiteuren',        name: 'Debiteuren',        side: 'activa',  order: 3 },
  { id: 'bank',              name: 'Bank',              side: 'activa',  order: 4 },
  { id: 'kas',               name: 'Kas',               side: 'activa',  order: 5 },
  { id: 'eigen_vermogen',    name: 'Eigen vermogen',    side: 'passiva', order: 1 },
  { id: 'resultaat',         name: 'Resultaat vandaag', side: 'passiva', order: 2 },
  { id: 'crediteuren',       name: 'Crediteuren',       side: 'passiva', order: 3 },
  { id: 'te_verrekenen_btw', name: 'Te verrekenen BTW', side: 'passiva', order: 4 },
];

/** Revenue and cost accounts land on 'resultaat'; every other account shares its id with its post. */
export function postForAccount(account: Account): BalancePostId {
  if (account.type === 'opbrengsten' || account.type === 'kosten') return 'resultaat';
  return account.id as BalancePostId; // a unit test asserts this cast holds for every account
}

/** PRD §5.7, in cents. Both sides total 2_500_000 (€ 25.000,00). */
export const OPENING_BALANCE: BalanceSaldi = {
  inventaris: 1_800_000, voorraad: 60_000, debiteuren: 80_000, bank: 410_000, kas: 150_000,
  eigen_vermogen: 2_320_000, resultaat: 0, crediteuren: 120_000, te_verrekenen_btw: 60_000,
};
