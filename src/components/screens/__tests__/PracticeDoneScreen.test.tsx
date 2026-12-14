import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act } from 'react';
import { PracticeDoneScreen } from '@/components/screens/PracticeDoneScreen';
import { PRACTICE_ITEMS } from '@/data/practice-set';
import { useSimulationStore } from '@/store/useSimulationStore';
import { resetStore, store } from '@/test/store';
import type { PracticeItemProgress } from '@/types';

function finishPractice() {
  const items: Record<string, PracticeItemProgress> = {};
  PRACTICE_ITEMS.forEach((item, i) => {
    items[item.id] = { attempts: i === 3 ? 2 : 1, hintsShown: 0, status: 'solved' };
  });
  act(() => {
    useSimulationStore.setState({
      practiceProgress: { introSeen: true, currentIndex: PRACTICE_ITEMS.length, items },
      currentScreen: 'practice_done',
    });
  });
}

describe('PracticeDoneScreen', () => {
  beforeEach(() => resetStore());

  it('shows the count, the final balance and the bridge to the werkdag', () => {
    finishPractice();
    render(<PracticeDoneScreen />);
    expect(screen.getByRole('heading', { name: 'Oefenen klaar!' })).toBeInTheDocument();
    expect(screen.getByText('6 van de 7 opgaven in één keer goed')).toBeInTheDocument();
    expect(
      screen.getByText(
        'In de werkdag schrijf je zelf de journaalpost. De posten die je net aanwees, zijn de rekeningen die je nodig hebt.'
      )
    ).toBeInTheDocument();
    const bank = within(screen.getByRole('row', { name: /Bank/ }));
    expect(bank.getByText('5.970,00')).toBeInTheDocument();
    expect(bank.getByText('4.100,00')).toBeInTheDocument();
  });

  it('starts the werkdag from the welcome screen', async () => {
    finishPractice();
    render(<PracticeDoneScreen />);
    await userEvent.click(screen.getByRole('button', { name: 'Start werkdag' }));
    expect(store().currentScreen).toBe('welcome');
  });

  it('practises again from the first item', async () => {
    finishPractice();
    render(<PracticeDoneScreen />);
    await userEvent.click(screen.getByRole('button', { name: 'Opnieuw oefenen' }));
    expect(store().practiceProgress?.currentIndex).toBe(0);
    expect(store().currentScreen).toBe('practice');
  });
});
