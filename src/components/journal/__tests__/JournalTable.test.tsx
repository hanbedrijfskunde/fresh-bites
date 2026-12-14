import { beforeEach, describe, expect, it } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { JournalTable } from '../JournalTable';
import { useSimulationStore } from '@/store/useSimulationStore';
import { formatAmountForInput } from '@/utils/formatters';
import { WRONG, resetStore, tx } from '@/test/store';
import { describeMarks } from '@/engine/PracticeEngine';
import { expectedMarks } from '@/engine/LedgerEngine';
import type { FeedbackModalData, JournalEntry } from '@/types';

const modal = () => useSimulationStore.getState().activeModal as { content: FeedbackModalData };

async function fillEntries(entries: JournalEntry[]) {
  const user = userEvent.setup();
  while (screen.getAllByLabelText('Selecteer rekening').length < entries.length) {
    await user.click(screen.getByRole('button', { name: /Regel toevoegen/ }));
  }
  for (const [i, entry] of entries.entries()) {
    const amount = entry.debit ?? entry.credit ?? 0;
    await user.selectOptions(screen.getAllByLabelText('Selecteer rekening')[i], entry.account.id);
    await user.type(
      screen.getAllByLabelText(entry.debit ? 'Debet' : 'Credit')[i],
      formatAmountForInput(amount)
    );
  }
}

const submit = () => userEvent.setup().click(screen.getByRole('button', { name: /Boeken/ }));

describe('JournalTable', () => {
  beforeEach(() => {
    resetStore();
    render(<JournalTable transactionId={tx(0).id} />);
  });

  it('reports attempt 1 and the earned star after a correct first answer', async () => {
    await fillEntries(tx(0).correctAnswer);
    await submit();
    expect(modal()).toMatchObject({
      type: 'feedback',
      content: { isCorrect: true, currentAttempt: 1, starsEarned: 1 },
    });
    expect(modal().content.balanceLine).toBe(describeMarks(expectedMarks(tx(0).correctAnswer)));
  });

  it('shows attempt 1 after the first wrong answer and the solution after the third', async () => {
    await fillEntries(WRONG);
    await submit();
    expect(modal().content).toMatchObject({ currentAttempt: 1, showSolution: false });
    expect(modal().content.balanceLine).toBeUndefined();
    act(() => useSimulationStore.getState().closeModal());
    await submit();
    act(() => useSimulationStore.getState().closeModal());
    await submit();
    expect(modal().content).toMatchObject({
      currentAttempt: 3,
      showSolution: true,
      solution: tx(0).correctAnswer,
    });
    expect(modal().content.balanceLine).toBe(describeMarks(expectedMarks(tx(0).correctAnswer)));
  });

  it('ignores Boeken while a dialog is open', async () => {
    await fillEntries(WRONG);
    act(() =>
      useSimulationStore.getState().showModal({
        type: 'feedback',
        content: {
          isCorrect: false,
          showSolution: false,
          currentAttempt: 0,
          maxAttempts: 3,
          starsEarned: 0,
        } as never,
      })
    );
    await submit();
    expect(useSimulationStore.getState().userProgress!.transactionProgress[tx(0).id].attempts).toBe(0);
  });
});
