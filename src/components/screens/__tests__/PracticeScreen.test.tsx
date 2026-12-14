import { describe, it, expect, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen } from '@testing-library/react';
import { act } from 'react';
import { PracticeScreen } from '@/components/screens/PracticeScreen';
import { useSimulationStore } from '@/store/useSimulationStore';
import { resetStore, store } from '@/test/store';

function showItem(index: number) {
  store().startPractice();
  store().skipPracticeIntro();
  act(() => {
    const progress = store().practiceProgress!;
    useSimulationStore.setState({ practiceProgress: { ...progress, currentIndex: index } });
  });
}

describe('PracticeScreen', () => {
  beforeEach(() => resetStore());

  it('shows the heading and no attachment button on item 1', () => {
    showItem(0);
    render(<PracticeScreen />);
    expect(screen.getByRole('heading', { name: 'Oefenen · opgave 1 van 7' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Bekijk/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole('status')).toHaveLength(1);
  });

  it('shows the feedback heading before the hint after a wrong check', async () => {
    showItem(0);
    render(<PracticeScreen />);
    await userEvent.dblClick(screen.getByRole('button', { name: /^Bank,/ }));
    await userEvent.click(screen.getByRole('button', { name: /^Kas,/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Controleer' }));
    const heading = screen.getByRole('heading', { name: 'Nog niet goed.' });
    const hint = screen.getByText(/Hint 1:/);
    expect(heading.compareDocumentPosition(hint) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getAllByRole('status')).toHaveLength(1);
  });

  it('offers the invoice on item 4 and the receipt on item 5', () => {
    showItem(3);
    const { unmount } = render(<PracticeScreen />);
    expect(screen.getByRole('button', { name: /Bekijk factuur/ })).toBeInTheDocument();
    unmount();
    act(() => {
      useSimulationStore.setState({ practiceProgress: { ...store().practiceProgress!, currentIndex: 4 } });
    });
    render(<PracticeScreen />);
    expect(screen.getByRole('button', { name: /Bekijk kassabon/ })).toBeInTheDocument();
  });

  it('goes to the end screen when all items are done', () => {
    showItem(7);
    const { container } = render(<PracticeScreen />);
    expect(container).toBeEmptyDOMElement();
    expect(store().currentScreen).toBe('practice_done');
  });

  it('goes to the welcome screen without progress', () => {
    render(<PracticeScreen />);
    expect(store().currentScreen).toBe('welcome');
  });
});
