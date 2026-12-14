import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { RulesCard } from '@/components/balance/RulesCard';

const MEANING: Record<string, string> = {
  '+': 'neemt toe',
  '-/-': 'neemt af',
  '*': 'geen mutatie mogelijk',
};

describe('RulesCard', () => {
  it('has the columns Debet and Credit', () => {
    render(<RulesCard />);
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual([
      'Debet',
      'Credit',
    ]);
  });

  it.each([
    ['Bezit (activa)', '+', '-/-'],
    ['Schulden', '-/-', '+'],
    ['Eigen vermogen', '-/-', '+'],
    ['Kosten', '+', '*'],
    ['Opbrengsten (omzet)', '*', '+'],
  ])('%s: debet %s, credit %s, with the meaning for screen readers', (label, debet, credit) => {
    render(<RulesCard />);
    const row = screen.getByRole('rowheader', { name: label }).closest('tr')!;
    const [debetCell, creditCell] = within(row).getAllByRole('cell');
    expect(debetCell).toHaveTextContent(`${debet}${MEANING[debet]}`);
    expect(creditCell).toHaveTextContent(`${credit}${MEANING[credit]}`);
  });

  it('explains the three symbols under the table', () => {
    render(<RulesCard />);
    const legend = screen.getByText(
      (_, el) => el?.tagName === 'P' && /^\s*\+/.test(el.textContent ?? '')
    );
    expect(legend).toHaveTextContent(/\+\s*neemt toe/);
    expect(legend).toHaveTextContent(/-\/-\s*neemt af/);
    expect(legend).toHaveTextContent(/\*\s*geen mutatie mogelijk/);
  });
});
