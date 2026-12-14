import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PracticeActionBar } from '@/components/practice/PracticeActionBar';

describe('PracticeActionBar', () => {
  const props = { final: false, hintsLeft: true, onHint: () => {}, onCheck: () => {} };

  it('keeps Controleer disabled until there is a debet and a credit, and says why (TC-20)', () => {
    const { rerender } = render(<PracticeActionBar marks={{ bank: 'debet' }} {...props} />);
    expect(screen.getByText('1 debet · 0 credit')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Controleer' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Controleer' })).toHaveAccessibleDescription('Elke transactie heeft een debet- én een creditkant.');
    rerender(<PracticeActionBar marks={{ bank: 'debet', kas: 'credit' }} {...props} />);
    expect(screen.getByRole('button', { name: 'Controleer' })).toBeEnabled();
    expect(screen.queryByText('Elke transactie heeft een debet- én een creditkant.')).not.toBeInTheDocument();
  });

  it('calls the handlers and disables the hint when none are left', async () => {
    const onHint = vi.fn();
    const onCheck = vi.fn();
    const marks = { bank: 'debet', kas: 'credit' } as const;
    const { rerender } = render(<PracticeActionBar marks={marks} {...props} onHint={onHint} onCheck={onCheck} />);
    await userEvent.click(screen.getByRole('button', { name: '💡 Hint' }));
    await userEvent.click(screen.getByRole('button', { name: 'Controleer' }));
    expect(onHint).toHaveBeenCalledTimes(1);
    expect(onCheck).toHaveBeenCalledTimes(1);
    rerender(<PracticeActionBar marks={marks} {...props} hintsLeft={false} />);
    expect(screen.getByRole('button', { name: '💡 Hint' })).toBeDisabled();
  });

  it('hides Hint and Controleer after a final verdict but keeps the counter', () => {
    render(<PracticeActionBar marks={{ bank: 'credit', resultaat: 'debet' }} {...props} final />);
    expect(screen.getByText('1 debet · 1 credit')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '💡 Hint' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Controleer' })).not.toBeInTheDocument();
  });
});
