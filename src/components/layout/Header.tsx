import React from 'react';
import { StarRating } from './StarRating';
import { TransactionTimer } from '../timer/TransactionTimer';
import type { GeneratedTransaction } from '@/types';

interface HeaderProps {
  currentTransaction?: GeneratedTransaction;
  stars: number;
}

export const Header: React.FC<HeaderProps> = ({ currentTransaction, stars }) => {
  return (
    <header className="sticky top-0 z-20 bg-secondary text-bulb">
      <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          {/* Wordmark, styled like the marquee sign on the truck */}
          <div className="flex items-baseline gap-3">
            <h1 className="wordmark text-[2rem] sm:text-[2.25rem]">FreshBites</h1>
            <p className="hidden text-sm text-bulb/85 sm:block">Boekhoudsimulatie</p>
          </div>

          {/* Stars, timer and time of day */}
          <div className="flex items-center gap-4 sm:gap-6">
            <StarRating stars={stars} maxStars={5} />
            {currentTransaction && (
              <>
                <TransactionTimer transactionId={currentTransaction.id} />
                <div className="rounded-full bg-secondary-deep/60 px-3 py-1 text-sm font-medium tabular-nums">
                  {currentTransaction.timeSlot}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Truck paint job: teal flank ending in a coral wave */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-full h-4">
        <div className="wave-down absolute inset-x-0 top-1 h-3 text-primary-light" />
        <div className="wave-down absolute inset-x-0 top-0 h-3 text-secondary" />
      </div>
    </header>
  );
};
