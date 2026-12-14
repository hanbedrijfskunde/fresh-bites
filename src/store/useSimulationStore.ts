import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Simulation,
  UserProgress,
  ScreenType,
  ModalData,
  JournalEntry,
  ValidationResult,
  SimulationConfig,
  HintLevel,
  BalanceMarks,
  BalancePostId,
  PracticeProgress,
  PracticeItemProgress,
} from '@/types';
import { expectedMarks } from '@/engine/LedgerEngine';
import {
  canCheck,
  describeMarks,
  checkMarks,
  feedbackStage,
  toggleMark,
  type MarkCheck,
  type PracticeFeedbackStage,
} from '@/engine/PracticeEngine';
import { getPracticeItems } from '@/store/practiceItems';
import { SimulationGenerator } from '@/engine/SimulationGenerator';
import { ValidationEngine } from '@/engine/ValidationEngine';
import { ScoringEngine } from '@/engine/ScoringEngine';
import { TRANSACTION_POOLS } from '@/data/transaction-pools';
import { DEFAULT_CONFIG, MAX_ATTEMPTS } from '@/utils/constants';

export interface PracticeFeedback {
  stage: PracticeFeedbackStage;
  check: MarkCheck;
}

const NEW_ITEM_PROGRESS: PracticeItemProgress = { attempts: 0, hintsShown: 0, status: 'open' };

interface SimulationStore {
  // Current simulation
  simulation: Simulation | null;
  userProgress: UserProgress | null;

  // UI state
  currentScreen: ScreenType;
  activeModal: ModalData;

  // Practice phase
  practiceProgress: PracticeProgress | null;
  practiceMarks: BalanceMarks; // ephemeral: marks on the current item
  practiceFeedback: PracticeFeedback | null; // ephemeral

  // Actions
  initializeSimulation: (
    userId: string,
    seed?: string,
    config?: Partial<SimulationConfig>
  ) => void;
  loadSimulation: (simulation: Simulation, progress: UserProgress) => void;

  // Transaction actions
  startTransaction: (transactionId: string) => void;
  submitAnswer: (transactionId: string, entry: JournalEntry[]) => ValidationResult;
  useHint: (transactionId: string, level: HintLevel) => void;
  completeTransaction: (transactionId: string, isCorrect: boolean) => void;

  // Timer actions
  updateTimerTick: (transactionId: string, timeRemaining: number) => void;
  handleTimerExpire: (transactionId: string) => void;

  // Navigation
  goToScreen: (screen: ScreenType) => void;
  finishWorkday: () => void;
  showModal: (modal: ModalData) => void;
  closeModal: () => void;

  // Practice actions
  startPractice: () => void;
  skipPracticeIntro: () => void;
  togglePracticeMark: (id: BalancePostId) => void;
  checkPracticeItem: () => void;
  showPracticeHint: () => void;
  nextPracticeItem: () => void;
  resetPractice: () => void;

  // Persistence
  saveProgress: () => void;
  resetSimulation: () => void;
}

const EMPTY_RESULT: ValidationResult = {
  isValid: false,
  errors: [],
  balanceCheck: { isBalanced: false, debitTotal: 0, creditTotal: 0 },
  entryMatches: [],
};

const isFinal = (feedback: PracticeFeedback | null) =>
  feedback?.stage === 'correct' || feedback?.stage === 'solution';

/** True while the current practice item has no final verdict yet (also after a reload). */
const isOpen = (progress: PracticeProgress): boolean => {
  const current = getPracticeItems()[progress.currentIndex];
  return !current || (progress.items[current.id]?.status ?? 'open') === 'open';
};

export const useSimulationStore = create<SimulationStore>()(
  persist(
    (set, get) => ({
      simulation: null,
      userProgress: null,
      currentScreen: 'welcome',
      activeModal: { type: 'none', content: null },
      practiceProgress: null,
      practiceMarks: {},
      practiceFeedback: null,

      initializeSimulation: (userId, seed, configOverrides) => {
        const finalSeed = seed || `${userId}-${Date.now()}`;
        const config: SimulationConfig = {
          ...DEFAULT_CONFIG,
          ...configOverrides,
        };

        const generator = new SimulationGenerator(finalSeed);
        const simulation = generator.generateSimulation(userId, TRANSACTION_POOLS, config);

        const userProgress: UserProgress = {
          simulationId: simulation.id,
          userId,
          seed: finalSeed,
          currentTransactionIndex: 0,
          status: 'not_started',
          stars: 0,
          totalScore: 0,
          transactionProgress: {},
          lastSavedAt: new Date(),
        };

        // Initialize progress for each transaction
        simulation.transactions.forEach((t) => {
          const timeLimit = simulation.config.transactionTimeLimits[t.transactionNumber];
          userProgress.transactionProgress[t.id] = {
            transactionId: t.id,
            status: t.transactionNumber === 1 ? 'active' : 'locked',
            attempts: 0,
            hintsUsed: 0,
            hintsViewed: [],
            // Timer initialization
            timeLimit,
            timeRemaining: t.transactionNumber === 1 ? timeLimit : null,
            timeExpired: false,
            startedAt: t.transactionNumber === 1 ? new Date() : undefined,
            currentEntry: [],
            isCorrect: null,
            starsEarned: 0,
          };
        });

        set({ simulation, userProgress, currentScreen: 'welcome' });
        get().saveProgress();
      },

      loadSimulation: (simulation, progress) => {
        set({ simulation, userProgress: progress });
      },

      startTransaction: (transactionId) => {
        const { simulation, userProgress } = get();
        if (!simulation || !userProgress) return;

        const transaction = simulation.transactions.find((t) => t.id === transactionId);
        const progress = userProgress.transactionProgress[transactionId];
        if (!transaction || !progress) return;

        // Determine time limit for this transaction
        const timeLimit = simulation.config.transactionTimeLimits[transaction.transactionNumber];

        // IMMUTABLE UPDATE - Create new objects at each level
        set({
          userProgress: {
            ...userProgress,
            status: 'in_progress',
            startedAt: userProgress.startedAt || new Date(),
            transactionProgress: {
              ...userProgress.transactionProgress,
              [transactionId]: {
                ...progress,
                status: 'active',
                // Timer initialization
                timeLimit,
                timeRemaining: timeLimit,
                timeExpired: false,
                startedAt: new Date(),
              },
            },
          },
        });

        get().saveProgress();
      },

      submitAnswer: (transactionId, entry) => {
        const { simulation, userProgress } = get();
        if (!simulation || !userProgress) {
          return EMPTY_RESULT;
        }

        const transaction = simulation.transactions.find((t) => t.id === transactionId);
        const progress = userProgress.transactionProgress[transactionId];

        if (!transaction || !progress || progress.status === 'completed') {
          return EMPTY_RESULT;
        }

        // Validate (pass transaction for amount mismatch detection)
        const validator = new ValidationEngine();
        const result = validator.validate(entry, transaction.correctAnswer, transaction);

        const attempts = progress.attempts + 1;
        const isFinal = result.isValid || attempts >= MAX_ATTEMPTS;

        // Stars only for a correct answer; the final wrong attempt earns 0
        const starsEarned = result.isValid
          ? new ScoringEngine().calculateStars(
              attempts,
              progress.hintsUsed,
              progress.timeExpired, // Use actual timer expired flag
              true
            )
          : 0;

        const updatedProgress = {
          ...progress,
          attempts,
          currentEntry: entry,
          isCorrect: result.isValid,
          ...(isFinal && { status: 'completed' as const, completedAt: new Date(), starsEarned }),
        };

        const transactionProgress = {
          ...userProgress.transactionProgress,
          [transactionId]: updatedProgress,
        };
        let updatedUserProgress = { ...userProgress, transactionProgress };

        if (isFinal) {
          const totalScore = userProgress.totalScore + starsEarned;
          updatedUserProgress = {
            ...updatedUserProgress,
            totalScore,
            stars: Math.round(totalScore * 2) / 2, // Round to nearest 0.5
          };

          // Unlock next transaction
          const nextIndex = transaction.transactionNumber;
          if (nextIndex < simulation.transactions.length) {
            const nextTransaction = simulation.transactions[nextIndex];
            updatedUserProgress = {
              ...updatedUserProgress,
              currentTransactionIndex: nextIndex,
              transactionProgress: {
                ...transactionProgress,
                [nextTransaction.id]: {
                  ...transactionProgress[nextTransaction.id],
                  status: 'active',
                },
              },
            };
          } else {
            // Simulation complete
            updatedUserProgress = {
              ...updatedUserProgress,
              status: 'completed',
              completedAt: new Date(),
            };
          }
        }

        set({ userProgress: updatedUserProgress });
        get().saveProgress();

        return result;
      },

      useHint: (transactionId, level) => {
        const { userProgress } = get();
        if (!userProgress) return;

        const progress = userProgress.transactionProgress[transactionId];
        if (progress && !progress.hintsViewed.includes(level)) {
          progress.hintsViewed.push(level);
          progress.hintsUsed = progress.hintsViewed.length;
          set({ userProgress: { ...userProgress } });
          get().saveProgress();
        }
      },

      // Timer actions
      updateTimerTick: (transactionId: string, timeRemaining: number) => {
        const { userProgress } = get();
        if (!userProgress) return;

        const progress = userProgress.transactionProgress[transactionId];
        if (!progress) return;

        // IMMUTABLE UPDATE
        set({
          userProgress: {
            ...userProgress,
            transactionProgress: {
              ...userProgress.transactionProgress,
              [transactionId]: {
                ...progress,
                timeRemaining,
              },
            },
          },
        });

        get().saveProgress();
      },

      handleTimerExpire: (transactionId: string) => {
        const { simulation, userProgress, showModal } = get();
        if (!simulation || !userProgress) return;

        const transaction = simulation.transactions.find((t) => t.id === transactionId);
        const progress = userProgress.transactionProgress[transactionId];
        if (!transaction || !progress) return;

        // Mark as expired and completed
        progress.timeExpired = true;
        progress.status = 'completed';
        progress.isCorrect = false;
        progress.completedAt = new Date();
        progress.timeRemaining = 0;

        // Calculate stars (0 because timeExpired = true)
        const scorer = new ScoringEngine();
        progress.starsEarned = scorer.calculateStars(
          progress.attempts,
          progress.hintsUsed,
          true, // timeExpired!
          false
        );

        // Unlock next transaction
        const nextIndex = transaction.transactionNumber;
        if (nextIndex < simulation.transactions.length) {
          const nextTransaction = simulation.transactions[nextIndex];
          userProgress.transactionProgress[nextTransaction.id].status = 'active';
          userProgress.currentTransactionIndex = nextIndex;
        } else {
          userProgress.status = 'completed';
          userProgress.completedAt = new Date();
        }

        set({ userProgress: { ...userProgress } });
        get().saveProgress();

        // Show solution modal
        showModal({
          type: 'feedback',
          content: {
            isCorrect: false,
            message: 'Tijd is verstreken! 😅',
            characterQuote: 'Geen paniek, hier is de correcte verwerking. Volgende keer iets sneller! 💪',
            starsEarned: 0,
            currentAttempt: progress.attempts,
            maxAttempts: 3,
            showSolution: true,
            solution: transaction.correctAnswer,
            balanceLine: describeMarks(expectedMarks(transaction.correctAnswer)),
          },
        });
      },

      completeTransaction: (transactionId, isCorrect) => {
        const { userProgress } = get();
        if (!userProgress) return;

        const progress = userProgress.transactionProgress[transactionId];
        if (progress) {
          progress.status = 'completed';
          progress.isCorrect = isCorrect;
          progress.completedAt = new Date();
          set({ userProgress: { ...userProgress } });
          get().saveProgress();
        }
      },

      goToScreen: (screen) => {
        set({ currentScreen: screen });
      },

      finishWorkday: () => {
        if (get().userProgress?.status !== 'completed') return;
        set({ currentScreen: 'closing' });
      },

      startPractice: () => {
        const existing = get().practiceProgress;
        if (existing?.completedAt) {
          get().resetPractice();
          return;
        }
        const practiceProgress = existing ?? { introSeen: false, currentIndex: 0, items: {} };
        // After a reload an item with a final verdict is shown in that final state again.
        const current = getPracticeItems()[practiceProgress.currentIndex];
        const status = current && practiceProgress.items[current.id]?.status;
        const restored = current && (status === 'solved' || status === 'solution_shown');
        set({
          practiceProgress,
          practiceMarks: restored ? { ...current.expectedMarks } : {},
          practiceFeedback: restored
            ? {
                stage: status === 'solved' ? 'correct' : 'solution',
                check: { isCorrect: status === 'solved', wrong: [], missingCount: 0 },
              }
            : null,
          currentScreen: practiceProgress.introSeen ? 'practice' : 'practice_intro',
        });
      },

      skipPracticeIntro: () => {
        const { practiceProgress } = get();
        if (!practiceProgress) return;
        set({ practiceProgress: { ...practiceProgress, introSeen: true }, currentScreen: 'practice' });
      },

      togglePracticeMark: (id) => {
        const { practiceProgress, practiceMarks, practiceFeedback } = get();
        if (!practiceProgress || !getPracticeItems()[practiceProgress.currentIndex]) return;
        if (isFinal(practiceFeedback) || !isOpen(practiceProgress)) return;
        set({ practiceMarks: toggleMark(practiceMarks, id), practiceFeedback: null });
      },

      checkPracticeItem: () => {
        const { practiceProgress, practiceMarks, practiceFeedback } = get();
        const current = practiceProgress && getPracticeItems()[practiceProgress.currentIndex];
        if (!practiceProgress || !current) return;
        if (!canCheck(practiceMarks) || isFinal(practiceFeedback) || !isOpen(practiceProgress)) return;

        const progress = practiceProgress.items[current.id] ?? NEW_ITEM_PROGRESS;
        const attempts = progress.attempts + 1;
        const check = checkMarks(practiceMarks, current.expectedMarks);
        const stage = feedbackStage(check, attempts);

        const minHints = stage === 'hint1' ? 1 : stage === 'per_post' ? 2 : 0;
        const hintsShown = Math.max(progress.hintsShown, minHints) as 0 | 1 | 2;
        const status =
          stage === 'correct' ? 'solved' : stage === 'solution' ? 'solution_shown' : 'open';

        set({
          practiceProgress: {
            ...practiceProgress,
            items: {
              ...practiceProgress.items,
              [current.id]: { ...progress, attempts, hintsShown, status },
            },
          },
          practiceMarks: stage === 'solution' ? { ...current.expectedMarks } : practiceMarks,
          practiceFeedback: { stage, check },
        });
      },

      showPracticeHint: () => {
        const { practiceProgress, practiceFeedback } = get();
        const current = practiceProgress && getPracticeItems()[practiceProgress.currentIndex];
        if (!practiceProgress || !current || isFinal(practiceFeedback) || !isOpen(practiceProgress)) return;

        const progress = practiceProgress.items[current.id] ?? NEW_ITEM_PROGRESS;
        const hintsShown = Math.min(2, progress.hintsShown + 1) as 1 | 2;
        set({
          practiceProgress: {
            ...practiceProgress,
            items: { ...practiceProgress.items, [current.id]: { ...progress, hintsShown } },
          },
        });
      },

      nextPracticeItem: () => {
        const { practiceProgress, practiceFeedback } = get();
        if (!practiceProgress || !isFinal(practiceFeedback)) return;
        if (!getPracticeItems()[practiceProgress.currentIndex]) return;

        const currentIndex = practiceProgress.currentIndex + 1;
        const done = currentIndex >= getPracticeItems().length;
        set({
          practiceProgress: {
            ...practiceProgress,
            currentIndex,
            ...(done && { completedAt: new Date().toISOString() }),
          },
          practiceMarks: {},
          practiceFeedback: null,
          ...(done && { currentScreen: 'practice_done' as const }),
        });
      },

      resetPractice: () => {
        const introSeen = get().practiceProgress?.introSeen ?? false;
        set({
          practiceProgress: { introSeen, currentIndex: 0, items: {} },
          practiceMarks: {},
          practiceFeedback: null,
          currentScreen: introSeen ? 'practice' : 'practice_intro',
        });
      },

      showModal: (modal) => {
        set({ activeModal: modal });
      },

      closeModal: () => {
        set({ activeModal: { type: 'none', content: null } });
      },

      saveProgress: () => {
        const { userProgress } = get();
        if (userProgress) {
          userProgress.lastSavedAt = new Date();
          // Zustand persist middleware handles actual saving
        }
      },

      resetSimulation: () => {
        set({
          simulation: null,
          userProgress: null,
          currentScreen: 'welcome',
          activeModal: { type: 'none', content: null },
        });
      },
    }),
    {
      name: 'freshbites-simulation',
      version: 1,
      migrate: (state, version) =>
        version === 0 ? { ...(state as object), practiceProgress: null } : state,
      partialize: (state) => ({
        simulation: state.simulation,
        userProgress: state.userProgress,
        practiceProgress: state.practiceProgress,
      }),
    }
  )
);
