import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PracticeIntroScreen } from '@/components/screens/PracticeIntroScreen';
import { resetStore, store } from '@/test/store';

describe('PracticeIntroScreen', () => {
  beforeEach(() => resetStore());

  it('shows three cards and starts the practice after the last one', async () => {
    store().startPractice();
    render(<PracticeIntroScreen />);
    expect(screen.getByRole('heading', { name: 'De balans is een foto.' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Volgende' }));
    expect(screen.getByRole('heading', { name: 'Elke transactie heeft twee kanten.' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Volgende' }));
    expect(screen.getByRole('heading', { name: 'Debet en credit.' })).toBeInTheDocument();
    expect(screen.getByRole('table')).toHaveTextContent(/Debet\s*Credit\s*Bezit \(activa\)\s*\+/);
    expect(screen.getByText('Resultaat vandaag').tagName).toBe('STRONG');
    await userEvent.click(screen.getByRole('button', { name: 'Begin met oefenen' }));
    expect(store().currentScreen).toBe('practice');
    expect(store().practiceProgress!.introSeen).toBe(true);
  });

  it('Overslaan skips to the first item', async () => {
    store().startPractice();
    render(<PracticeIntroScreen />);
    await userEvent.click(screen.getByRole('button', { name: 'Overslaan' }));
    expect(store().currentScreen).toBe('practice');
    expect(store().practiceProgress!.introSeen).toBe(true);
  });
});
