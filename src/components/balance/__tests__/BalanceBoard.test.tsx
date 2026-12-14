import { useState } from 'react';
import { vi } from 'vitest';
import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { BalanceMarks } from '@/types';
import { getAccountById } from '@/data/accounts';
import { applyEntries } from '@/engine/LedgerEngine';
import { toggleMark } from '@/engine/PracticeEngine';
import { BalanceBoard } from '@/components/balance/BalanceBoard';
import { OPENING_BALANCE } from '@/data/balance-sheet';
import { dayClosing } from '@/engine/LedgerEngine';
import { PRD_DAY } from '@/test/journals';

describe('BalanceBoard', () => {
  it('lists the nine posts in balance order', () => {
    render(<BalanceBoard title="Balans FreshBites" saldi={OPENING_BALANCE} />);
    const bodyHeaders = screen.getAllByRole('rowheader').filter((h) => h.closest('tbody'));
    expect(bodyHeaders.map((h) => h.textContent)).toEqual([
      'Inventaris',
      'Voorraad',
      'Debiteuren',
      'Bank',
      'Kas',
      'Eigen vermogen',
      'Resultaat vandaag',
      'Crediteuren',
      'Te verrekenen BTW',
    ]);
    expect(screen.getByRole('row', { name: /Bank/ })).toHaveTextContent('4.100,00');
  });

  it('shows begin and end per post, equal totals and changed posts', () => {
    const day = dayClosing(OPENING_BALANCE, PRD_DAY);
    render(
      <BalanceBoard
        title="Balans einde dag"
        saldi={day.closing}
        opening={day.opening}
        mutated={day.mutatedPosts}
      />
    );
    expect(screen.getByRole('row', { name: /Bank/ })).toHaveTextContent(/4\.100,00.*4\.331,50/);
    expect(screen.getAllByText('25.514,34')).toHaveLength(2);
    expect(screen.getByText('Activa = passiva ✓')).toBeInTheDocument();
    expect(
      within(screen.getByRole('row', { name: /Debiteuren/ })).getByText('gewijzigd vandaag')
    ).toBeInTheDocument();
  });

  it('explains the change marker only when posts changed', () => {
    const { rerender } = render(
      <BalanceBoard
        title="Balans einde dag"
        saldi={OPENING_BALANCE}
        opening={OPENING_BALANCE}
        mutated={['kas']}
      />
    );
    const legend = () =>
      screen.queryByText(
        (_, el) => el?.tagName === 'P' && el.textContent === '● gewijzigd vandaag'
      );
    expect(legend()).toBeInTheDocument();
    expect(legend()).toHaveAttribute('aria-hidden', 'true');
    rerender(
      <BalanceBoard
        title="Balans einde dag"
        saldi={OPENING_BALANCE}
        opening={OPENING_BALANCE}
        mutated={[]}
      />
    );
    expect(legend()).not.toBeInTheDocument();
    rerender(
      <BalanceBoard title="Balans einde dag" saldi={OPENING_BALANCE} opening={OPENING_BALANCE} />
    );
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

  describe('practice mode', () => {
    function Toggling() {
      const [marks, setMarks] = useState<BalanceMarks>({});
      return (
        <BalanceBoard
          title="Balans FreshBites"
          saldi={OPENING_BALANCE}
          marks={marks}
          onToggle={(id) => setMarks((m) => toggleMark(m, id))}
        />
      );
    }

    it('cycles a post through debet, credit and niks, and announces it (TC-19)', async () => {
      render(<Toggling />);
      const bank = () => screen.getByRole('button', { name: /^Bank,/ });
      await userEvent.click(bank());
      expect(bank()).toHaveAccessibleName('Bank, € 4.100,00, debet');
      expect(screen.getByRole('status')).toHaveTextContent('Bank: debet');
      await userEvent.click(bank());
      expect(bank()).toHaveAccessibleName('Bank, € 4.100,00, credit');
      await userEvent.click(bank());
      expect(bank()).toHaveAccessibleName('Bank, € 4.100,00, niks');
      expect(screen.getAllByRole('status')).toHaveLength(1);
    });

    it('explains above the posts: mark only the changing posts, no amount, 1× debet, 2× credit', () => {
      render(<Toggling />);
      const instruction = screen.getByRole('note');
      expect(instruction).toHaveTextContent(/alleen de posten .*veranderen/);
      expect(instruction).toHaveTextContent(/geen bedrag/);
      expect(instruction).toHaveTextContent(/1×.*debet/i);
      expect(instruction).toHaveTextContent(/2×.*credit/i);
      expect(instruction).toHaveTextContent(/3×.*leeg/);
      const firstPost = screen.getByRole('button', { name: /^Inventaris,/ });
      expect(instruction.compareDocumentPosition(firstPost)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });

    it('has no click instruction when the posts cannot be clicked', () => {
      render(<BalanceBoard title="t" saldi={OPENING_BALANCE} marks={{ bank: 'debet' }} />);
      expect(screen.queryByRole('note')).not.toBeInTheDocument();
    });

    it('adds "klopt niet" to posts marked wrong', () => {
      render(
        <BalanceBoard
          title="t"
          saldi={OPENING_BALANCE}
          marks={{ bank: 'credit' }}
          onToggle={() => {}}
          wrong={['bank']}
        />
      );
      expect(screen.getByRole('button', { name: /^Bank,/ })).toHaveAccessibleName(/klopt niet$/);
      expect(screen.getByText('klopt niet')).toBeVisible();
    });

    it('shows old → new and the difference after a check', () => {
      const o1 = [
        { account: getAccountById('bank')!, debit: 500, credit: null },
        { account: getAccountById('kas')!, debit: null, credit: 500 },
      ];
      render(
        <BalanceBoard
          title="t"
          saldi={applyEntries(OPENING_BALANCE, o1)}
          previous={OPENING_BALANCE}
        />
      );
      expect(screen.getByText('4.100,00 → 4.600,00')).toBeInTheDocument();
      expect(screen.getByText('+ 500,00')).toBeInTheDocument();
      expect(screen.getByText(/^− .*,00$/)).toBeInTheDocument();
    });

    it('shows the mark as a word without onToggle', () => {
      render(<BalanceBoard title="t" saldi={OPENING_BALANCE} marks={{ bank: 'debet' }} />);
      expect(screen.queryAllByRole('button')).toHaveLength(0);
      expect(
        within(screen.getByRole('row', { name: /Bank/ })).getByText('DEBET')
      ).toBeInTheDocument();
      const header = within(screen.getByRole('row', { name: /Bank/ })).getByRole('rowheader');
      expect(header.textContent?.replace(/\s+/g, ' ').trim()).toBe('Bank DEBET');
    });
  });
});

describe('BalanceBoard onOpenPost', () => {
  it('opens a card from a changed post', async () => {
    const onOpenPost = vi.fn();
    const day = dayClosing(OPENING_BALANCE, PRD_DAY);
    render(<BalanceBoard title="t" saldi={day.closing} opening={day.opening} mutated={day.mutatedPosts} onOpenPost={onOpenPost} />);
    await userEvent.click(screen.getByRole('button', { name: 'Bank, begin € 4.100,00, eind € 4.331,50, bekijk mutaties' }));
    expect(onOpenPost).toHaveBeenCalledWith('bank', expect.any(HTMLElement));
    expect(screen.queryByRole('button', { name: /^Eigen vermogen/ })).toBeNull();
  });
});
