import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DayClosingScreen } from '@/components/screens/DayClosingScreen';
import { OPENING_BALANCE } from '@/data/balance-sheet';
import { dayClosing } from '@/engine/LedgerEngine';
import { formatAmountCents } from '@/utils/formatters';
import { resetStore, store } from '@/test/store';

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
    expect(screen.getByText('Einde van de dag! Zo zijn onze boeken vandaag veranderd.')).toBeInTheDocument();
    expect(screen.getByText('Dit resultaat staat op de balans bij Resultaat vandaag.')).toBeInTheDocument();
    expect(
      screen.getByText('Bij de afsluiting van de periode gaat het resultaat naar het eigen vermogen.')
    ).toBeInTheDocument();
    expect(screen.getByText(/Dat verbruik \(Inkoopwaarde omzet\) boeken we aan het eind van de maand/)).toBeInTheDocument();
  });

  it('finishWorkday moves to the closing screen', () => {
    store().finishWorkday();
    expect(store().currentScreen).toBe('closing');
  });
});
