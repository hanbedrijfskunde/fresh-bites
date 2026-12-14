import type { Mark } from '@/types';
import { formatAmountCents } from '@/utils/formatters';
import { PostChange } from './PostChange';

interface BalancePostButtonProps {
  name: string;
  cents: number;
  previousCents?: number;
  mark?: Mark;
  wrong?: boolean;
  onToggle: () => void;
}

const MARK_COLOUR: Record<Mark, string> = { debet: 'text-secondary-deep', credit: 'text-primary' };

/** Tri-state post: one button, accessible name "Bank, € 4.100,00, debet". The mark is a word, colour is extra. */
export function BalancePostButton({
  name,
  cents,
  previousCents,
  mark,
  wrong = false,
  onToggle,
}: BalancePostButtonProps) {
  const label = `${name}, € ${formatAmountCents(cents)}, ${mark ?? 'niks'}${wrong ? ', klopt niet' : ''}`;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onToggle}
      className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border-2 px-2 py-1 text-left text-sm text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary sm:text-base ${
        wrong
          ? 'border-error'
          : mark
            ? 'border-bamboo bg-bulb/60'
            : 'border-bamboo/40 hover:bg-lagoon-wash'
      }`}
    >
      <span className="min-w-0 flex-1">
        <span className="block">{name}</span>
        {mark && <span className={`block text-xs ${MARK_COLOUR[mark]}`}>{mark.toUpperCase()}</span>}
        {wrong && <span className="block text-xs font-semibold text-error">klopt niet</span>}
      </span>
      <span className="shrink-0 text-right tabular-nums">
        <PostChange cents={cents} previous={previousCents} />
      </span>
    </button>
  );
}
