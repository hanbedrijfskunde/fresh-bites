import React from 'react';
import type { TransactionProgress, TransactionStatus } from '@/types';

interface ProgressBarProps {
  currentIndex: number;
  totalTransactions: number;
  transactionProgress: Record<string, TransactionProgress>;
  transactionIds: string[];
}

const STATUS_LABEL: Record<TransactionStatus, string> = {
  completed: 'Voltooid',
  active: 'Bezig',
  locked: 'Vergrendeld',
};

const BULB_STYLE: Record<TransactionStatus, string> = {
  // Lit bulb, warm glow
  completed:
    'bg-[#FFD36E] text-ink shadow-[0_0_0_3px_rgba(255,211,110,.25),0_0_18px_4px_rgba(255,190,80,.55)]',
  // Coral bulb, slowly glowing: this is where you are
  active: 'bg-primary-light text-ink animate-glow',
  // Unlit glass
  locked: 'bg-white/10 text-bulb/80 ring-1 ring-inset ring-white/25',
};

/** Wire that droops between the bulbs. Coordinates: each bulb owns 100 units. */
function wirePath(count: number): string {
  const width = count * 100;
  let d = 'M0,0 Q25,12 50,3';
  for (let i = 0; i < count - 1; i++) {
    const from = i * 100 + 50;
    d += ` Q${from + 50},16 ${from + 100},3`;
  }
  d += ` Q${width - 25},12 ${width},0`;
  return d;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  currentIndex,
  totalTransactions,
  transactionProgress,
  transactionIds,
}) => {
  return (
    <footer className="bg-secondary-deep text-bulb">
      <div className="max-w-7xl mx-auto px-4 pt-3 pb-4 sm:px-6">
        <p className="text-sm font-medium">
          Transactie {currentIndex + 1} van {totalTransactions}
        </p>

        {/* String lights: one bulb per transaction */}
        <ol
          className="relative mt-1 grid"
          style={{ gridTemplateColumns: `repeat(${transactionIds.length}, minmax(0, 1fr))` }}
          aria-label="Voortgang per transactie"
        >
          <svg
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-4 w-full overflow-visible"
            viewBox={`0 0 ${transactionIds.length * 100} 16`}
            preserveAspectRatio="none"
          >
            <path
              d={wirePath(transactionIds.length)}
              fill="none"
              stroke="#0A2A2E"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {transactionIds.map((id, index) => {
            const status = transactionProgress[id]?.status ?? 'locked';
            const label = STATUS_LABEL[status];
            const bulb = BULB_STYLE[status];

            return (
              <li key={id} className="relative z-10 flex flex-col items-center">
                <span aria-hidden="true" className="h-2 w-3 rounded-t-sm bg-[#0A2A2E]" />
                <span
                  className={`grid h-9 w-9 place-items-center rounded-full text-sm font-bold transition-colors duration-500 ${bulb}`}
                  title={`Transactie ${index + 1}: ${label}`}
                  aria-label={`Transactie ${index + 1}: ${label}`}
                  aria-current={status === 'active' ? 'step' : undefined}
                >
                  {index + 1}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </footer>
  );
};
