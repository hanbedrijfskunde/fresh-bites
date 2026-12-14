import { useEffect, useRef } from 'react';
import { Modal } from '@/components/common/Modal';
import { BALANCE_POSTS } from '@/data/balance-sheet';
import type { LedgerCard } from '@/types';
import { formatAmountCents } from '@/utils/formatters';

interface LedgerCardModalProps {
  card: LedgerCard;
  onClose: () => void;
  /** The element that opened the card; Safari and iOS do not focus a button on click, so activeElement is no fallback there. */
  opener?: HTMLElement | null;
}

const AMOUNT = 'whitespace-nowrap text-right tabular-nums';

/** The ledger card of one post. Focus moves to the heading and returns to the opener on close. */
export function LedgerCardModal({ card, onClose, opener: openerProp }: LedgerCardModalProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const opener = useRef<Element | null>(openerProp ?? document.activeElement);
  const name = BALANCE_POSTS.find((p) => p.id === card.postId)?.name ?? card.postId;

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    const from = opener.current;
    return () => {
      if (from instanceof HTMLElement) from.focus({ preventScroll: true });
    };
  }, []);

  return (
    <Modal isOpen onClose={onClose} size="md">
      <div className="space-y-4 p-4 sm:p-6">
        <h2 ref={headingRef} tabIndex={-1} className="text-xl font-semibold text-secondary-deep outline-none">
          {name}: mutaties vandaag
        </h2>
        <dl className="space-y-2 text-sm text-ink sm:text-base">
          <div className="flex justify-between gap-3 border-b border-bamboo pb-2">
            <dt>Beginsaldo</dt>
            <dd className={AMOUNT}>€ {formatAmountCents(card.openingCents)}</dd>
          </div>
          {card.lines.map((l, i) => (
            <div key={i} className="flex justify-between gap-3">
              <dt className="min-w-0">{l.label}</dt>
              <dd className={`${AMOUNT} shrink-0`}>
                <span className="mr-3 text-gray-600">{l.side}</span>€ {formatAmountCents(l.amountCents)}
              </dd>
            </div>
          ))}
          <div className="flex justify-between gap-3 border-t-2 border-bamboo pt-2 font-medium">
            <dt>Eindsaldo</dt>
            <dd className={AMOUNT}>€ {formatAmountCents(card.closingCents)}</dd>
          </div>
        </dl>
        <button type="button" onClick={onClose} className="btn btn-primary min-h-11 px-6">
          Sluiten
        </button>
      </div>
    </Modal>
  );
}
