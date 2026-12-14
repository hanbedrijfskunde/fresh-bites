import { formatAmountCents } from '@/utils/formatters';

/** Amount of a post; when it differs from `previous`: "oud → nieuw" in one text node and the difference below it. */
export function PostChange({ cents, previous }: { cents: number; previous?: number }) {
  if (previous === undefined || previous === cents) return <>{formatAmountCents(cents)}</>;
  const diff = cents - previous;
  return (
    <>
      <span className="block">{`${formatAmountCents(previous)} → ${formatAmountCents(cents)}`}</span>
      <span className="block text-xs text-gray-600">
        {`${diff > 0 ? '+' : '−'} ${formatAmountCents(Math.abs(diff))}`}
      </span>
    </>
  );
}
