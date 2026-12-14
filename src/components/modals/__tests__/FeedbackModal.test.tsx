import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FeedbackModal } from '../FeedbackModal';
import { resetStore } from '@/test/store';
import type { FeedbackModalData } from '@/types';

const data: FeedbackModalData = {
  isCorrect: true,
  message: 'Netjes.',
  starsEarned: 1,
  currentAttempt: 1,
  maxAttempts: 3,
  showSolution: false,
};

describe('FeedbackModal', () => {
  beforeEach(() => resetStore());

  it('shows the balance line when given', () => {
    render(<FeedbackModal isOpen data={{ ...data, balanceLine: 'Voorraad debet, Kas credit' }} />);
    expect(screen.getByText('Op de balans: Voorraad debet, Kas credit')).toBeInTheDocument();
  });

  it('shows no balance line without it', () => {
    render(<FeedbackModal isOpen data={data} />);
    expect(screen.queryByText(/Op de balans/)).not.toBeInTheDocument();
  });
});
