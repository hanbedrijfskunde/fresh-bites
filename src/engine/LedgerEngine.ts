import { ACCOUNTS } from '@/data/accounts';
import { BALANCE_POSTS, postForAccount } from '@/data/balance-sheet';
import type {
  BalanceMarks,
  BalancePostId,
  BalanceSaldi,
  BalanceSide,
  DayClosing,
  GeneratedTransaction,
  IncomeStatement,
  IncomeStatementLine,
  JournalEntry,
  LedgerCard,
  LedgerCardLine,
} from '@/types';
import { toCents } from '@/utils/vat';

const sideOf = (id: BalancePostId): BalanceSide => BALANCE_POSTS.find((p) => p.id === id)!.side;

/** Signed net mutation per post in cents: + = debet, − = credit. Posts that net to zero are left out. */
export function postMutations(entries: JournalEntry[]): Partial<Record<BalancePostId, number>> {
  const net: Partial<Record<BalancePostId, number>> = {};
  for (const e of entries) {
    const post = postForAccount(e.account);
    net[post] = (net[post] ?? 0) + toCents(e.debit ?? 0) - toCents(e.credit ?? 0);
  }
  for (const id of Object.keys(net) as BalancePostId[]) {
    if (net[id] === 0) delete net[id];
  }
  return net;
}

/** The marks a student must set: the side of each post's net mutation. */
export function expectedMarks(entries: JournalEntry[]): BalanceMarks {
  const marks: BalanceMarks = {};
  for (const [id, cents] of Object.entries(postMutations(entries)) as [BalancePostId, number][]) {
    marks[id] = cents > 0 ? 'debet' : 'credit';
  }
  return marks;
}

/** New saldi after one journal entry. Activa grow with debet, passiva with credit. */
export function applyEntries(saldi: BalanceSaldi, entries: JournalEntry[]): BalanceSaldi {
  const next = { ...saldi };
  for (const [id, cents] of Object.entries(postMutations(entries)) as [BalancePostId, number][]) {
    next[id] += sideOf(id) === 'activa' ? cents : -cents;
  }
  return next;
}

export function totals(saldi: BalanceSaldi): { activa: number; passiva: number } {
  let activa = 0;
  let passiva = 0;
  for (const post of BALANCE_POSTS) {
    if (post.side === 'activa') activa += saldi[post.id];
    else passiva += saldi[post.id];
  }
  return { activa, passiva };
}

/** Revenue first, then costs, each in ACCOUNTS order; zero lines dropped. */
export function incomeStatement(transactions: JournalEntry[][]): IncomeStatement {
  const net = new Map<string, number>(); // debet − credit, in cents
  for (const entries of transactions) {
    for (const e of entries) {
      net.set(e.account.id, (net.get(e.account.id) ?? 0) + toCents(e.debit ?? 0) - toCents(e.credit ?? 0));
    }
  }
  const linesOf = (type: 'opbrengsten' | 'kosten'): IncomeStatementLine[] =>
    ACCOUNTS.filter((a) => a.type === type).flatMap((a) => {
      const debetNet = net.get(a.id) ?? 0;
      const amountCents = type === 'opbrengsten' ? -debetNet : debetNet;
      if (amountCents === 0) return [];
      return [{ accountId: a.id, name: a.name, kind: type === 'opbrengsten' ? 'opbrengst' : 'kosten', amountCents }];
    });
  const revenue = linesOf('opbrengsten');
  const costs = linesOf('kosten');
  const sum = (lines: IncomeStatementLine[]) => lines.reduce((s, l) => s + l.amountCents, 0);
  return { lines: [...revenue, ...costs], resultCents: sum(revenue) - sum(costs) };
}

/** Only reads correctAnswer, never the student's input (PRD §5.6.1). */
export function dayClosing(
  opening: BalanceSaldi,
  transactions: Pick<GeneratedTransaction, 'correctAnswer'>[]
): DayClosing {
  let closing = opening;
  const touched = new Set<BalancePostId>();
  for (const t of transactions) {
    for (const id of Object.keys(postMutations(t.correctAnswer)) as BalancePostId[]) touched.add(id);
    closing = applyEntries(closing, t.correctAnswer);
  }
  return {
    opening,
    closing,
    mutatedPosts: BALANCE_POSTS.map((p) => p.id).filter((id) => touched.has(id)),
    incomeStatement: incomeStatement(transactions.map((t) => t.correctAnswer)),
  };
}

/** One line per journal line on postId: `${prefix} · ${label}`, or `${prefix} · ${account.name}` on 'resultaat'. */
export function ledgerCard(
  postId: BalancePostId,
  opening: BalanceSaldi,
  transactions: { prefix: string; label: string; entries: JournalEntry[] }[]
): LedgerCard {
  const lines: LedgerCardLine[] = [];
  let closing = opening;
  for (const t of transactions) {
    for (const e of t.entries) {
      if (postForAccount(e.account) !== postId) continue;
      const debitCents = toCents(e.debit ?? 0);
      const creditCents = toCents(e.credit ?? 0);
      if (debitCents === 0 && creditCents === 0) continue;
      lines.push({
        label: `${t.prefix} · ${postId === 'resultaat' ? e.account.name : t.label}`,
        side: debitCents > 0 ? 'debet' : 'credit',
        amountCents: debitCents > 0 ? debitCents : creditCents,
      });
    }
    closing = applyEntries(closing, t.entries);
  }
  return { postId, openingCents: opening[postId], lines, closingCents: closing[postId] };
}
