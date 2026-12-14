import React, { useEffect } from 'react';
import { TimerManager } from '@/engine/TimerManager';
import { useSimulationStore } from '@/store/useSimulationStore';
import { formatTime } from '@/utils/formatters';

// Singleton instance (persists across renders, prevents multiple intervals)
const timerManager = new TimerManager();

interface TransactionTimerProps {
  transactionId: string;
}

export const TransactionTimer: React.FC<TransactionTimerProps> = ({ transactionId }) => {
  const { userProgress, updateTimerTick, handleTimerExpire } = useSimulationStore();
  const activeModal = useSimulationStore((s) => s.activeModal);
  const progress = userProgress?.transactionProgress[transactionId];
  // Behind a final feedback dialog the store has already activated the next
  // transaction; its clock must wait until the student has seen it.
  const finalFeedbackOpen =
    activeModal.type === 'feedback' &&
    (activeModal.content.isCorrect || activeModal.content.showSolution);

  useEffect(() => {
    if (!progress || progress.status !== 'active' || progress.timeExpired || finalFeedbackOpen) {
      return; // Don't start timer if not active or already expired
    }

    const timeRemaining = progress.timeRemaining ?? progress.timeLimit;

    // Start timer
    timerManager.startTimer(
      transactionId,
      timeRemaining,
      (remaining) => updateTimerTick(transactionId, remaining),
      () => handleTimerExpire(transactionId)
    );

    // Cleanup on unmount or transaction change
    return () => {
      timerManager.stopTimer(transactionId);
    };
  }, [transactionId, progress?.status, progress?.timeExpired, finalFeedbackOpen]);

  if (!progress || progress.timeLimit === 0) return null;

  const remaining = progress.timeRemaining ?? progress.timeLimit;
  const threshold = 10; // Last 10 seconds
  const isWarning = remaining <= threshold;

  return (
    <div
      className={`flex items-center gap-1.5 rounded-full px-3 py-1 tabular-nums transition-colors duration-300 ${
        isWarning ? 'bg-error text-white animate-pulse' : 'bg-secondary-deep/60'
      }`}
      role="timer"
      aria-live="polite"
      aria-label={`Resterende tijd: ${formatTime(remaining)}`}
    >
      <span className="text-lg" aria-hidden="true">⏱️</span>
      <span className="font-semibold text-base">{formatTime(remaining)}</span>
    </div>
  );
};
