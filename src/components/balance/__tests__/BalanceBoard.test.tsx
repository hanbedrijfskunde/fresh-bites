import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { BalanceBoard } from '@/components/balance/BalanceBoard';
import { OPENING_BALANCE } from '@/data/balance-sheet';
import { dayClosing } from '@/engine/LedgerEngine';
import { PRD_DAY } from '@/test/journals';

describe('BalanceBoard', () => {
  it('lists the nine posts in balance order', () => {
    render(<BalanceBoard title="Balans FreshBites" saldi={OPENING_BALANCE} />);
    const bodyHeaders = screen.getAllByRole('rowheader').filter((h) => h.closest('tbody'));
    expect(bodyHeaders.map((h) => h.textContent)).toEqual([
      'Inventaris', 'Voorraad', 'Debiteuren', 'Bank', 'Kas', 'Eigen vermogen', 'Resultaat vandaag', 'Crediteuren', 'Te verrekenen BTW',
    ]);
    expect(screen.getByRole('row', { name: /Bank/ })).toHaveTextContent('4.100,00');
  });

  it('shows begin and end per post, equal totals and changed posts', () => {
    const day = dayClosing(OPENING_BALANCE, PRD_DAY);
    render(<BalanceBoard title="Balans einde dag" saldi={day.closing} opening={day.opening} mutated={day.mutatedPosts} />);
    expect(screen.getByRole('row', { name: /Bank/ })).toHaveTextContent(/4\.100,00.*4\.331,50/);
    expect(screen.getAllByText('25.514,34')).toHaveLength(2);
    expect(screen.getByText('Activa = passiva ✓')).toBeInTheDocument();
    expect(within(screen.getByRole('row', { name: /Debiteuren/ })).getByText('gewijzigd vandaag')).toBeInTheDocument();
  });

  it('explains the change marker only when posts changed', () => {
    const { rerender } = render(
      <BalanceBoard title="Balans einde dag" saldi={OPENING_BALANCE} opening={OPENING_BALANCE} mutated={['kas']} />
    );
    const legend = () => screen.queryByText((_, el) => el?.tagName === 'P' && el.textContent === '● gewijzigd vandaag');
    expect(legend()).toBeInTheDocument();
    expect(legend()).toHaveAttribute('aria-hidden', 'true');
    rerender(<BalanceBoard title="Balans einde dag" saldi={OPENING_BALANCE} opening={OPENING_BALANCE} mutated={[]} />);
    expect(legend()).not.toBeInTheDocument();
    rerender(<BalanceBoard title="Balans einde dag" saldi={OPENING_BALANCE} opening={OPENING_BALANCE} />);
    expect(legend()).not.toBeInTheDocument();
  });

  it('gives the Totaal row a row header', () => {
    render(<BalanceBoard title="Balans FreshBites" saldi={OPENING_BALANCE} />);
    for (const table of screen.getAllByRole('table')) {
      expect(within(table).getByRole('rowheader', { name: 'Totaal' })).toBeInTheDocument();
    }
  });

  it('omits the equality line when the sides differ', () => {
    render(<BalanceBoard title="Balans FreshBites" saldi={{ ...OPENING_BALANCE, kas: 1 }} />);
    expect(screen.queryByText('Activa = passiva ✓')).not.toBeInTheDocument();
  });

  it.each([
    ['without opening', false],
    ['with opening', true],
  ])('keeps every header, body and totals row the same width %s', (_label, withOpening) => {
    render(
      <BalanceBoard
        title="Balans einde dag"
        saldi={OPENING_BALANCE}
        opening={withOpening ? OPENING_BALANCE : undefined}
      />
    );
    const expected = withOpening ? 3 : 2;
    for (const table of screen.getAllByRole('table')) {
      const rows = within(table).getAllByRole('row');
      expect(rows.length).toBeGreaterThan(2);
      for (const row of rows) expect(row.children).toHaveLength(expected);
      expect(table.querySelectorAll('col')).toHaveLength(expected);
      for (const th of table.querySelectorAll('thead th')) expect(th).not.toHaveClass('sr-only');
    }
  });
});
