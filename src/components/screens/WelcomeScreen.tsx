import React, { useEffect, useRef, useState } from 'react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { canResumeDay } from '@/engine/resume';
import { PRACTICE_ITEMS } from '@/data/practice-set';
import truck960 from '@/assets/freshbites-truck-960.webp';
import truck1600 from '@/assets/freshbites-truck-1600.webp';
import truck2560 from '@/assets/freshbites-truck-2560.webp';

const TRUCK_SRCSET = `${truck960} 960w, ${truck1600} 1600w, ${truck2560} 2560w`;

// React 18 does not know the camelCase prop yet; pass the HTML attribute as-is.
const HIGH_PRIORITY = { fetchpriority: 'high' } as Record<string, string>;

const PRACTICE_ITEM_COUNT = PRACTICE_ITEMS.length;

const FACTS = [
  { icon: '📊', text: '5 transacties verspreid over één werkdag' },
  { icon: '⭐', text: 'Verdien tot 5 sterren op basis van je prestaties' },
  { icon: '💡', text: 'Gebruik hints als je vastzit (kost wel sterren!)' },
];

export const WelcomeScreen: React.FC<{ focusName?: boolean }> = ({ focusName = false }) => {
  const [userId, setUserId] = useState('');
  const [showError, setShowError] = useState(false);
  const { initializeSimulation, goToScreen, startPractice } = useSimulationStore();
  const practiceProgress = useSimulationStore((s) => s.practiceProgress);
  const practiceDone = Boolean(practiceProgress?.completedAt);
  const userProgress = useSimulationStore((s) => s.userProgress);
  const simulation = useSimulationStore((s) => s.simulation);
  const resumable = Boolean(simulation && userProgress && canResumeDay(simulation, userProgress));
  // A saved werkdag is offered first; it is the one primary action while it is shown.
  const savedStatus = resumable ? userProgress?.status : undefined;
  const resumeTarget =
    savedStatus === 'in_progress'
      ? { label: 'Verder met je werkdag', screen: 'simulation' as const }
      : savedStatus === 'completed'
        ? { label: 'Bekijk je dagafsluiting', screen: 'closing' as const }
        : null;
  const practiceLabel = `Verder met oefenen · opgave ${(practiceProgress?.currentIndex ?? 0) + 1} van ${PRACTICE_ITEM_COUNT}`;
  // A returning student who finished the practice starts the werkdag; everyone else practises first.
  const practiceButton = (primary: boolean) => (
    <button
      type="button"
      onClick={startPractice}
      className={`btn ${primary && !resumeTarget ? 'btn-primary' : 'btn-secondary'} min-h-11 w-full py-3.5 text-lg`}
    >
      {practiceProgress && !practiceDone ? practiceLabel : 'Oefenen'}
    </button>
  );
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus the name field only where it is already in view (board over the photo).
  // On smaller screens autofocus would scroll the photo away. A start link for the werkdag
  // (focusName, only until the student leaves the welcome screen) focuses at every width and
  // lets the browser scroll the field into view.
  useEffect(() => {
    if (focusName) {
      inputRef.current?.focus();
    } else if (window.matchMedia('(min-width: 1280px)').matches) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [focusName]);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId.trim()) {
      setShowError(true);
      return;
    }

    initializeSimulation(userId);
    goToScreen('simulation');
  };

  return (
    <main className="relative min-h-[100svh] bg-paper xl:flex xl:items-center">
      {/* The truck: banner on small screens, full scene behind the board from xl up. */}
      <img
        src={truck1600}
        srcSet={TRUCK_SRCSET}
        sizes="100vw"
        width={2560}
        height={1440}
        alt="De FreshBites-foodtruck aan het strand. Twee medewerkers staan achter het loket, onder een rieten dak met lichtjes."
        {...HIGH_PRIORITY}
        className="block h-[44svh] min-h-[240px] w-full object-cover object-[50%_30%] sm:h-[56svh] xl:absolute xl:inset-0 xl:h-full xl:min-h-0 xl:object-[72%_40%]"
      />

      {/* Menu board: a paper sheet with a wave edge on small screens, a bamboo board on xl. */}
      <section className="relative bg-paper px-6 pb-10 pt-4 sm:px-10 xl:my-8 xl:ml-[clamp(1.5rem,3vw,5rem)] xl:w-[25rem] xl:px-8 xl:py-7 xl:bamboo-frame xl:shadow-board xl:animate-board-in">
        <div aria-hidden="true" className="wave-up absolute inset-x-0 -top-3 h-3 text-paper xl:hidden" />

        <div className="mx-auto max-w-xl xl:max-w-none">
          <h1 className="font-display text-[2.25rem] leading-[1.1] text-secondary-deep sm:text-[2.6rem] xl:text-[2.4rem]">
            <span className="sr-only">FreshBites: </span>Een dag als boekhouder
          </h1>

          <p className="mt-4 leading-relaxed text-gray-700 xl:mt-3">
            Welkom! Vandaag ben jij de boekhouder van FreshBites, een foodtruck die verse broodjes
            en salades verkoopt. Je krijgt gedurende de dag verschillende berichten van collega's
            met transacties die je correct moet journaliseren.
          </p>

          <ul className="mt-5 space-y-2.5 text-gray-700 xl:mt-4 xl:space-y-2">
            {FACTS.map((fact) => (
              <li key={fact.text} className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-bulb text-base"
                >
                  {fact.icon}
                </span>
                <span>{fact.text}</span>
              </li>
            ))}
          </ul>

          {resumeTarget && (
            <div className="mt-7 xl:mt-5">
              <button
                type="button"
                onClick={() => goToScreen(resumeTarget.screen)}
                className="btn btn-primary min-h-11 w-full py-3.5 text-lg"
              >
                {resumeTarget.label}
              </button>
            </div>
          )}

          {!practiceDone && (
            <div className="mt-7 xl:mt-5">
              <p className="mb-2 text-sm font-semibold text-gray-700">Nieuw hier? Begin met oefenen.</p>
              {practiceButton(true)}
            </div>
          )}

          <form onSubmit={handleStart} noValidate className="mt-6 xl:mt-5">
            <label htmlFor="userId" className="block text-sm font-semibold text-gray-700">
              Voornaam
            </label>
            <input
              type="text"
              id="userId"
              value={userId}
              onChange={(e) => {
                setUserId(e.target.value);
                if (showError) setShowError(false);
              }}
              className={`input mt-2 w-full text-lg ${showError ? 'input-error' : ''}`}
              placeholder="bijv. Jan"
              autoComplete="given-name"
              aria-invalid={showError}
              aria-describedby={showError ? 'userId-error' : undefined}
              ref={inputRef}
            />
            {showError && (
              <p id="userId-error" role="alert" className="mt-2 text-sm font-medium text-error">
                Vul eerst je voornaam in.
              </p>
            )}

            <button
              type="submit"
              className={`btn ${practiceDone && !resumeTarget ? 'btn-primary' : 'btn-secondary'} mt-5 min-h-11 w-full py-3.5 text-lg`}
            >
              Start werkdag
            </button>
          </form>

          {practiceDone && <div className="mt-3">{practiceButton(false)}</div>}

          <p className="mt-4 text-center text-sm text-gray-600">Veel succes! 🤙</p>
        </div>
      </section>
    </main>
  );
};
