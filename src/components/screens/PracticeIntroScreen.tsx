import { useEffect, useRef, useState } from 'react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { RulesCard } from '@/components/balance/RulesCard';

const CARDS = [
  {
    title: 'De balans is een foto.',
    body: (
      <p>
        Links staat wat FreshBites bezit: de activa. Rechts staat hoe dat betaald is: met het eigen vermogen van Fatima
        en met schulden. Links en rechts zijn altijd even groot.
      </p>
    ),
  },
  {
    title: 'Elke transactie heeft twee kanten.',
    body: (
      <p>
        Bij dubbel boekhouden boek je elke transactie aan de debetkant én aan de creditkant, met gelijke bedragen.
        Daarom verandert een transactie altijd minstens twee posten, en blijft de balans in evenwicht.
      </p>
    ),
  },
  { title: 'Debet en credit.', body: <RulesCard /> },
];

export function PracticeIntroScreen() {
  const skipPracticeIntro = useSimulationStore((s) => s.skipPracticeIntro);
  const [index, setIndex] = useState(0);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const card = CARDS[index];
  const isLast = index === CARDS.length - 1;

  // After "Volgende", screen-reader users land on the new card instead of on a button that has disappeared.
  useEffect(() => {
    if (index > 0) titleRef.current?.focus();
  }, [index]);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-5 px-3 py-6 sm:px-6">
      <section className="bamboo-frame-thin flex flex-col gap-4 bg-paper p-5 text-ink">
        <h1 ref={titleRef} tabIndex={-1} className="text-2xl font-bold text-secondary-deep focus:outline-none">
          {card.title}
        </h1>
        {card.body}
      </section>
      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" onClick={skipPracticeIntro} className="btn btn-secondary min-h-11 px-6 py-3">
          Overslaan
        </button>
        {isLast ? (
          <button type="button" onClick={skipPracticeIntro} className="btn btn-primary min-h-11 px-6 py-3">
            Begin met oefenen
          </button>
        ) : (
          <button type="button" onClick={() => setIndex(index + 1)} className="btn btn-primary min-h-11 px-6 py-3">
            Volgende
          </button>
        )}
      </div>
    </main>
  );
}
