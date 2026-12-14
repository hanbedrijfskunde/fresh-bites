import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Message } from '@/components/messages/Message';
import { CHARACTERS } from '@/data/characters';
import { useSimulationStore } from '@/store/useSimulationStore';
import type { GeneratedTransaction, TransactionProgress } from '@/types';

function transaction(overrides: Partial<GeneratedTransaction> = {}): GeneratedTransaction {
  return {
    id: 't1',
    timeSlot: '08:32',
    sender: CHARACTERS.chef_mo,
    message: 'Ik heb ingrediënten gekocht.',
    ...overrides,
  } as GeneratedTransaction;
}

const progress = (status: TransactionProgress['status']) => ({ status }) as TransactionProgress;

describe('Message', () => {
  beforeEach(() => {
    useSimulationStore.setState({ activeModal: { type: 'none', content: null } });
  });

  it('shows sender, time and text in a received bubble', () => {
    const { container } = render(<Message transaction={transaction()} progress={progress('active')} />);
    expect(screen.getByText(CHARACTERS.chef_mo.name)).toBeInTheDocument();
    expect(screen.getByText('08:32')).toBeInTheDocument();
    expect(screen.getByText('Ik heb ingrediënten gekocht.')).toBeInTheDocument();
    const bubble = container.querySelector('.message-bubble');
    expect(bubble).toHaveClass('message-bubble-received');
    expect(bubble).not.toHaveClass('message-bubble-system');
    expect(screen.queryByText('✓ Geboekt')).not.toBeInTheDocument();
  });

  it('uses the system bubble for the system sender and marks completed messages', () => {
    const { container } = render(
      <Message transaction={transaction({ sender: CHARACTERS.system })} progress={progress('completed')} />,
    );
    expect(container.querySelector('.message-bubble')).toHaveClass('message-bubble-system');
    expect(screen.getByText('✓ Geboekt')).toBeInTheDocument();
  });

  it('opens the attachment modal from the filename button', async () => {
    const attachment = { type: 'html' as const, filename: 'Factuur.html', htmlContent: '<p>x</p>' };
    render(<Message transaction={transaction({ attachment })} progress={progress('active')} />);
    expect(screen.getByText('📎 Document bijgevoegd - controleer zorgvuldig!')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Factuur\.html/ }));
    expect(useSimulationStore.getState().activeModal).toEqual({
      type: 'attachment',
      content: { filename: 'Factuur.html', url: undefined, type: 'html', htmlContent: '<p>x</p>' },
    });
  });
});
