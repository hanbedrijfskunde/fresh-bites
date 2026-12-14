import { PRACTICE_ITEMS } from '@/data/practice-set';
import { resolvePracticeItem } from '@/engine/PracticeEngine';
import type { PracticeItem } from '@/types';

let resolved: PracticeItem[] | null = null;

/** The seven practice items, resolved once per page load. */
export function getPracticeItems(): PracticeItem[] {
  resolved ??= PRACTICE_ITEMS.map((template) => resolvePracticeItem(template, new Date()));
  return resolved;
}
