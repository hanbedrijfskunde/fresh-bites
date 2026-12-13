import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { BalanceBoard } from '@/components/balance/BalanceBoard';
import { OPENING_BALANCE } from '@/data/balance-sheet';
import { dayClosing } from '@/engine/LedgerEngine';
import { PRD_DAY } from '@/test/journals';

describe('BalanceBoard', () => {
  it('lists the nine posts in balance order', () => {
    render(<BalanceBoard title="Balans FreshBites" saldi={OPENING_BALANCE} />);
    expect(screen.getAllByRole('rowheader').map((h) => h.textContent)).toEqual([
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

  it('omits the equality line when the sides differ', () => {
    render(<BalanceBoard title="Balans FreshBites" saldi={{ ...OPENING_BALANCE, kas: 1 }} />);
    expect(screen.queryByText('Activa = passiva ✓')).not.toBeInTheDocument();
  });
});
