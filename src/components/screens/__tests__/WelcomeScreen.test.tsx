import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WelcomeScreen } from '@/components/screens/WelcomeScreen';
import { resetStore, store } from '@/test/store';
import { useSimulationStore } from '@/store/useSimulationStore';
import type { SimulationStatus } from '@/types';

function withStatus(status: SimulationStatus) {
  useSimulationStore.setState({ userProgress: { ...store().userProgress!, status } });
}

describe('WelcomeScreen resume', () => {
  beforeEach(() => {
    resetStore();
    // jsdom has no matchMedia; the screen asks for it when focusing the name field.
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
  });

  it('offers the saved werkdag as the only primary button', () => {
    withStatus('in_progress');
    render(<WelcomeScreen />);
    expect(screen.getByRole('button', { name: 'Verder met je werkdag' })).toHaveClass('btn-primary');
    expect(screen.getByRole('button', { name: 'Start werkdag' })).toHaveClass('btn-secondary');
    expect(screen.getByRole('button', { name: 'Oefenen' })).toHaveClass('btn-secondary');
  });

  it('resumes the werkdag on the simulation screen', async () => {
    withStatus('in_progress');
    render(<WelcomeScreen />);
    await userEvent.click(screen.getByRole('button', { name: 'Verder met je werkdag' }));
    expect(store().currentScreen).toBe('simulation');
  });

  it('offers the day closing after a completed werkdag', async () => {
    withStatus('completed');
    render(<WelcomeScreen />);
    expect(screen.queryByRole('button', { name: 'Verder met je werkdag' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start werkdag' })).toHaveClass('btn-secondary');
    await userEvent.click(screen.getByRole('button', { name: 'Bekijk je dagafsluiting' }));
    expect(store().currentScreen).toBe('closing');
  });

  it('shows no resume button without a started werkdag', () => {
    render(<WelcomeScreen />);
    expect(screen.queryByRole('button', { name: 'Verder met je werkdag' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Bekijk je dagafsluiting' })).not.toBeInTheDocument();
  });

  it('offers no resume for a stale saved day without BTW', () => {
    const sim = store().simulation!;
    useSimulationStore.setState({
      simulation: {
        ...sim,
        transactions: sim.transactions.map((t) => ({
          ...t,
          correctAnswer: t.correctAnswer.filter((e) => e.account.id !== 'te_verrekenen_btw'),
        })),
      },
    });
    withStatus('in_progress');
    render(<WelcomeScreen />);
    expect(screen.queryByRole('button', { name: 'Verder met je werkdag' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Bekijk je dagafsluiting' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start werkdag' })).toHaveClass('btn-secondary');
    expect(screen.getByRole('button', { name: 'Oefenen' })).toHaveClass('btn-primary');
  });
});
