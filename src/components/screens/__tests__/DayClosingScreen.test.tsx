import { describe, it, expect, beforeEach } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DayClosingScreen } from '@/components/screens/DayClosingScreen';
import { OPENING_BALANCE } from '@/data/balance-sheet';
import { getPoolByTemplateId } from '@/data/transaction-pools';
import { dayClosing } from '@/engine/LedgerEngine';
import { formatAmountCents } from '@/utils/formatters';
import { WRONG, resetStore, store, tx } from '@/test/store';

describe('DayClosingScreen', () => {
  beforeEach(() => resetStore());

  it('shows the same result in both overviews and leads to the end screen', async () => {
    render(<DayClosingScreen />);
    const day = dayClosing(OPENING_BALANCE, store().simulation!.transactions);
    const result = formatAmountCents(day.incomeStatement.resultCents);
    const rows = within(screen.getByRole('table', { name: 'Resultatenrekening vandaag' })).getAllByRole('row');
    expect(rows[rows.length - 1]).toHaveTextContent(result);
    expect(
      within(screen.getByRole('table', { name: 'Passiva' })).getByRole('row', { name: /Resultaat vandaag/ })
    ).toHaveTextContent(result);
    expect(screen.getByText('Activa = passiva ✓')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Naar je resultaten' }));
    expect(store().currentScreen).toBe('end');
  });

  it('has the heading, Fatima, the link line and the stock footnote', () => {
    render(<DayClosingScreen />);
    expect(screen.getByRole('heading', { level: 1, name: 'Dagafsluiting' })).toBeInTheDocument();
    expect(screen.getByText(/^Einde van de dag! Zo zijn onze boeken vandaag veranderd\./)).toBeInTheDocument();
    expect(screen.getByText('Dit resultaat staat op de balans bij Resultaat vandaag.')).toBeInTheDocument();
    expect(
      screen.getByText('Bij de afsluiting van de periode gaat het resultaat naar het eigen vermogen.')
    ).toBeInTheDocument();
    expect(screen.getByText(/Dat verbruik \(Inkoopwaarde omzet\) boeken we aan het eind van de maand/)).toBeInTheDocument();
  });

  it('says that the closing shows the correct bookings', () => {
    render(<DayClosingScreen />);
    expect(
      screen.getByText(/Ik heb alles verwerkt met de juiste journaalposten, ook als je de uitwerking kreeg\./)
    ).toBeInTheDocument();
  });

  it('shows a loss day as Verlies vandaag in both overviews', () => {
    store().resetSimulation();
    store().initializeSimulation('Test', 'Test-1765600000010');
    const day = dayClosing(OPENING_BALANCE, store().simulation!.transactions);
    expect(day.incomeStatement.resultCents).toBeLessThan(0);
    const result = formatAmountCents(day.incomeStatement.resultCents);
    expect(result).toBe('\u2212338,22');
    render(<DayClosingScreen />);
    const income = screen.getByRole('table', { name: 'Resultatenrekening vandaag' });
    expect(within(income).getByRole('row', { name: /Verlies vandaag/ })).toHaveTextContent(result);
    expect(
      within(screen.getByRole('table', { name: 'Passiva' })).getByRole('row', { name: /Resultaat vandaag/ })
    ).toHaveTextContent(result);
  });

  it('goes back to the welcome screen without a day', () => {
    store().resetSimulation();
    store().goToScreen('closing');
    render(<DayClosingScreen />);
    expect(store().currentScreen).toBe('welcome');
  });

  it('finishWorkday moves to the closing screen once the day is completed', () => {
    for (let i = 0; i < 5; i++) for (let n = 0; n < 3; n++) store().submitAnswer(tx(i).id, WRONG);
    store().finishWorkday();
    expect(store().currentScreen).toBe('closing');
  });

  it('finishWorkday does nothing mid-day', () => {
    store().goToScreen('simulation');
    store().finishWorkday();
    expect(store().currentScreen).toBe('simulation');
  });

  it('opens the ledger card of a changed post and returns focus on close', async () => {
    render(<DayClosingScreen />);
    const button = screen.getByRole('button', { name: /^Bank, begin .*bekijk mutaties$/ });
    await userEvent.click(button);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: 'Bank: mutaties vandaag' })).toHaveFocus();
    expect(within(dialog).getByText('Beginsaldo')).toBeInTheDocument();
    expect(within(dialog).getByText('Eindsaldo')).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Sluiten' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(button).toHaveFocus();
  });

  it('returns focus to the post when opening did not focus it (Safari, iOS)', async () => {
    render(<DayClosingScreen />);
    const button = screen.getByRole('button', { name: /^Bank, begin .*bekijk mutaties$/ });
    fireEvent.click(button);
    expect(button).not.toHaveFocus();
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Sluiten' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(button).toHaveFocus();
  });

  it('labels the lines of the ledger card with time slot and pool label', async () => {
    render(<DayClosingScreen />);
    await userEvent.click(screen.getByRole('button', { name: /^Bank, begin .*bekijk mutaties$/ }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getAllByText(/^\d\d:\d\d · \S/).length).toBeGreaterThan(0);
    const first = store().simulation!.transactions.find((t) =>
      t.correctAnswer.some((e) => e.account.id === 'bank')
    )!;
    const pool = getPoolByTemplateId(first.templateId)!;
    expect(within(dialog).getByText(`${pool.timeSlot} · ${pool.label}`)).toBeInTheDocument();
  });

  it('closes the ledger card with Escape', async () => {
    render(<DayClosingScreen />);
    await userEvent.click(screen.getByRole('button', { name: /^Bank, begin .*bekijk mutaties$/ }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
