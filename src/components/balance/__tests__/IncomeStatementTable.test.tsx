import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { IncomeStatementTable } from '@/components/balance/IncomeStatementTable';

const line = (accountId: string, name: string, kind: 'opbrengst' | 'kosten', amountCents: number) => ({ accountId, name, kind, amountCents });
const OMZET_350 = line('omzet', 'Omzet', 'opbrengst', 35_000);
const HUUR_150 = line('huurkosten', 'Huurkosten', 'kosten', 15_000);
const HUUR_250 = line('huurkosten', 'Huurkosten', 'kosten', 25_000);

describe('IncomeStatementTable', () => {
  it('shows revenue, costs with a minus, and the result', () => {
    render(<IncomeStatementTable statement={{ lines: [OMZET_350, HUUR_150], resultCents: 20_000 }} />);
    expect(screen.getByRole('row', { name: /Huurkosten/ })).toHaveTextContent('−150,00');
    expect(screen.getByRole('row', { name: /Resultaat vandaag/ })).toHaveTextContent('200,00');
  });

  it('calls a loss "Verlies vandaag"', () => {
    render(<IncomeStatementTable statement={{ lines: [HUUR_250], resultCents: -25_000 }} />);
    expect(screen.getByRole('row', { name: /Verlies vandaag/ })).toHaveTextContent('−250,00');
  });

  it('has a visible heading that names the table, shown once', () => {
    render(<IncomeStatementTable statement={{ lines: [OMZET_350], resultCents: 35_000 }} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Resultatenrekening vandaag' })).toBeVisible();
    expect(screen.getByRole('table', { name: 'Resultatenrekening vandaag' })).toBeInTheDocument();
    expect(screen.getAllByText('Resultatenrekening vandaag')).toHaveLength(1);
  });
});
