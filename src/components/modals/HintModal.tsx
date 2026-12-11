import React from 'react';
import { Modal } from '../common/Modal';
import { useSimulationStore } from '@/store/useSimulationStore';
import type { HintModalData } from '@/types';

interface HintModalProps {
  isOpen: boolean;
  data: HintModalData;
}

export const HintModal: React.FC<HintModalProps> = ({ isOpen, data }) => {
  const { closeModal } = useSimulationStore();

  return (
    <Modal isOpen={isOpen} onClose={closeModal} size="md">
      <div className="p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-bulb text-3xl" aria-hidden="true">💡</span>
            <div>
              <h2 className="font-display text-[1.75rem] leading-tight text-hint">Hint {data.level}/3</h2>
              <p className="text-sm font-medium text-error">-{data.starPenalty} ⭐ ster penalty</p>
            </div>
          </div>
          <button
            onClick={closeModal}
            className="grid h-10 w-10 place-items-center rounded-full text-gray-600 hover:bg-gray-100 hover:text-ink transition-colors"
            aria-label="Sluiten"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Hint Content */}
        <div className="bg-hint/10 border-2 border-hint/40 rounded-2xl p-6 mb-6">
          <p className="text-ink text-lg leading-relaxed">{data.text}</p>
        </div>

        {/* Action Button */}
        <button onClick={closeModal} className="btn btn-primary w-full py-3">
          Begrepen, terug naar journaalpost
        </button>
      </div>
    </Modal>
  );
};
