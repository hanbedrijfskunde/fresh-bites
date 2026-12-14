import React from 'react';
import { StarRating } from '../layout/StarRating';
import { useSimulationStore } from '@/store/useSimulationStore';
import { ScoringEngine } from '@/engine/ScoringEngine';
import { formatPercentage } from '@/utils/formatters';
import truck960 from '@/assets/freshbites-truck-960.webp';
import truck1600 from '@/assets/freshbites-truck-1600.webp';
import truck2560 from '@/assets/freshbites-truck-2560.webp';

const TRUCK_SRCSET = `${truck960} 960w, ${truck1600} 1600w, ${truck2560} 2560w`;

export const EndScreen: React.FC = () => {
  const { simulation, userProgress, resetSimulation, goToScreen } = useSimulationStore();

  if (!simulation || !userProgress) {
    return null;
  }

  const scorer = new ScoringEngine();
  const performance = scorer.getPerformanceLevel(userProgress.stars);

  // Calculate statistics
  const totalTransactions = simulation.transactions.length;
  const completedTransactions = Object.values(userProgress.transactionProgress).filter(
    (p) => p.isCorrect
  ).length;
  const firstTryCorrect = Object.values(userProgress.transactionProgress).filter(
    (p) => p.isCorrect && p.attempts === 1
  ).length;
  const hintsUsed = Object.values(userProgress.transactionProgress).reduce(
    (sum, p) => sum + p.hintsUsed,
    0
  );

  const handleRestart = () => {
    resetSimulation();
    goToScreen('welcome');
  };

  return (
    <main className="relative isolate min-h-[100svh] flex items-center justify-center p-4 py-10">
      {/* Same truck, end of the day: sunset glow over the scene */}
      <img
        src={truck1600}
        srcSet={TRUCK_SRCSET}
        sizes="100vw"
        alt=""
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[60%_35%]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-primary-light/70 via-primary/45 to-secondary-deep/85 mix-blend-multiply"
      />

      <div className="bamboo-frame bg-paper shadow-board p-7 md:p-11 max-w-3xl w-full animate-board-in">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-3" aria-hidden="true">🌺</div>
          <h1 className="font-display text-[2.75rem] leading-tight text-secondary-deep mb-1">
            Dag voltooid!
          </h1>
          <p className="text-xl text-gray-600">Goed gedaan bij FreshBites</p>
        </div>

        {/* Stars */}
        <div className="flex justify-center mb-8">
          <div className="rounded-full bg-secondary px-8 py-4 text-bulb">
            <StarRating stars={userProgress.stars} maxStars={5} size="lg" showCount={true} />
          </div>
        </div>

        {/* Eindcontrole Message */}
        <div className="bg-lagoon-wash rounded-2xl rounded-tl-md p-6 mb-8">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl" aria-hidden="true">👩‍💼</span>
            <h2 className="text-xl font-semibold text-secondary-deep">Fatima</h2>
          </div>
          <p className="text-gray-700 italic">
            "Einde van de dag! Bedankt voor je hulp vandaag. De administratie is helemaal
            up-to-date dankzij jou. Goed gedaan! 🎉"
          </p>
        </div>

        {/* Performance Level */}
        <div className={`text-center mb-8 p-4 rounded-2xl ${
          performance.level === 'excellent' ? 'bg-success/10 text-success' :
          performance.level === 'good' ? 'bg-primary/10 text-primary' :
          performance.level === 'pass' ? 'bg-hint/10 text-hint' :
          'bg-gray-100 text-gray-700'
        }`}>
          <p className="text-lg font-semibold">{performance.message}</p>
        </div>

        {/* Statistics */}
        <div className="bg-gray-100 rounded-2xl p-6 mb-8">
          <h2 className="text-lg font-semibold text-secondary-deep mb-4">📊 Jouw resultaten</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Transacties correct:</p>
              <p className="text-2xl font-bold text-ink tabular-nums">
                {completedTransactions} / {totalTransactions}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Eerste poging correct:</p>
              <p className="text-2xl font-bold text-ink tabular-nums">
                {firstTryCorrect} / {totalTransactions}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Hints gebruikt:</p>
              <p className="text-2xl font-bold text-ink tabular-nums">{hintsUsed}</p>
            </div>
            <div>
              <p className="text-gray-600">Score eerste poging:</p>
              <p className="text-2xl font-bold text-ink tabular-nums">
                {formatPercentage(firstTryCorrect, totalTransactions)}
              </p>
            </div>
          </div>
        </div>

        {/* Character Quote */}
        <div className="bg-lagoon-wash rounded-2xl rounded-tl-md p-6 mb-8">
          <div className="flex items-start gap-3">
            <span className="text-4xl" aria-hidden="true">👩‍💼</span>
            <div>
              <p className="font-semibold text-secondary-deep mb-2">Fatima zegt:</p>
              <p className="text-ink italic">
                "Goed gedaan! Dankzij jou is de administratie van FreshBites weer helemaal op
                orde. Tot morgen!"
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-4 sm:flex-row">
          <button onClick={handleRestart} className="btn btn-primary flex-1 py-3">
            Opnieuw spelen
          </button>
          <button
            onClick={() => goToScreen('review')}
            className="btn btn-secondary flex-1 py-3"
          >
            Bekijk journaalposten
          </button>
          <button
            onClick={() => goToScreen('closing')}
            className="btn btn-secondary min-h-11 flex-1 py-3"
          >
            Bekijk je dagafsluiting
          </button>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-gray-600">
          <p>Je resultaten zijn opgeslagen in je browser</p>
        </div>
      </div>
    </main>
  );
};
