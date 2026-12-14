import { BALANCE_POSTS } from '@/data/balance-sheet';
import type { BalanceMarks, BalancePostId, Mark } from '@/types';

/** niks → debet → credit → niks */
export function nextMark(current: Mark | undefined): Mark | undefined {
  if (current === undefined) return 'debet';
  if (current === 'debet') return 'credit';
  return undefined;
}

/** Returns a new object; never mutates `marks`. */
export function toggleMark(marks: BalanceMarks, id: BalancePostId): BalanceMarks {
  const { [id]: current, ...rest } = marks;
  const next = nextMark(current);
  return next === undefined ? rest : { ...rest, [id]: next };
}

/** At least one debet and one credit (PRD US-22). */
export function canCheck(marks: BalanceMarks): boolean {
  const values = Object.values(marks);
  return values.includes('debet') && values.includes('credit');
}

const BEZIT: Record<Mark, string> = { debet: 'Bezit neemt toe.', credit: 'Bezit neemt af.' };

/** PRD §5.5.5: one fixed sentence per post and mark. */
const EXPLANATIONS: Record<BalancePostId, Record<Mark, string>> = {
  inventaris: BEZIT,
  voorraad: BEZIT,
  debiteuren: BEZIT,
  bank: BEZIT,
  kas: BEZIT,
  crediteuren: { debet: 'Schuld neemt af.', credit: 'Schuld neemt toe.' },
  te_verrekenen_btw: {
    debet: 'De btw-schuld wordt kleiner (btw op inkoop).',
    credit: 'De btw-schuld wordt groter (btw op verkoop).',
  },
  eigen_vermogen: { debet: 'Eigen vermogen neemt af.', credit: 'Eigen vermogen neemt toe.' },
  resultaat: {
    debet: 'Kosten maken het resultaat lager.',
    credit: 'Een opbrengst maakt het resultaat hoger.',
  },
};

/** The fixed sentence per post and mark from PRD §5.5.5, e.g. ('bank', 'credit') → 'Bezit neemt af.' */
export function explainMark(id: BalancePostId, mark: Mark): string {
  return EXPLANATIONS[id][mark];
}

export interface MarkCheck {
  isCorrect: boolean;
  wrong: BalancePostId[]; // marked with another side than expected, or marked where "niks" was expected
  missingCount: number; // expected posts left on "niks"; ids stay hidden until the solution
}

export function checkMarks(student: BalanceMarks, expected: BalanceMarks): MarkCheck {
  const wrong: BalancePostId[] = [];
  let missingCount = 0;
  for (const { id } of BALANCE_POSTS) {
    const given = student[id];
    const wanted = expected[id];
    if (given === wanted) continue;
    if (given === undefined) missingCount++;
    else wrong.push(id);
  }
  return { isCorrect: wrong.length === 0 && missingCount === 0, wrong, missingCount };
}

export type PracticeFeedbackStage = 'correct' | 'hint1' | 'per_post' | 'solution';

/** correct → 'correct'; otherwise attempt 1 → 'hint1', 2 → 'per_post', ≥ 3 → 'solution'. */
export function feedbackStage(check: MarkCheck, attempt: number): PracticeFeedbackStage {
  if (check.isCorrect) return 'correct';
  if (attempt <= 1) return 'hint1';
  if (attempt === 2) return 'per_post';
  return 'solution';
}
