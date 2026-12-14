import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PracticeFeedback } from '@/components/practice/PracticeFeedback';
import { PRACTICE_ITEMS } from '@/data/practice-set';
import { resolvePracticeItem } from '@/engine/PracticeEngine';

const O3 = resolvePracticeItem(PRACTICE_ITEMS[2], new Date('2026-12-14T09:00:00'));
const RIGHT = { isCorrect: true, wrong: [], missingCount: 0 };

describe('PracticeFeedback', () => {
  it('explains each post, shows the key point and the journal entry', () => {
    render(<PracticeFeedback item={O3} stage="correct" check={RIGHT} onNext={() => {}} />);
    expect(screen.getByText('Bank: credit. Bezit neemt af.')).toBeInTheDocument();
    expect(screen.getByText('Resultaat vandaag: debet. Kosten maken het resultaat lager.')).toBeInTheDocument();
    expect(screen.getByText(O3.keyPoint)).toBeInTheDocument();
    expect(screen.getByText('Huurkosten telt op de balans mee in Resultaat vandaag.')).toBeInTheDocument();
    expect(screen.getByRole('row', { name: /Huurkosten/ })).toHaveTextContent('€ 150,00');
    expect(screen.getByRole('heading', { name: '✅ Goed!' })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Volgende' })).toBeInTheDocument();
  });

  it('titles the solution and says nothing else before a final verdict', () => {
    const { rerender } = render(<PracticeFeedback item={O3} stage="solution" check={RIGHT} onNext={() => {}} />);
    expect(screen.getByRole('heading', { name: 'Dit is de uitwerking.' })).toHaveFocus();
    rerender(<PracticeFeedback item={O3} stage="hint1" check={{ isCorrect: false, wrong: [], missingCount: 0 }} onNext={() => {}} />);
    expect(screen.getByRole('heading', { name: 'Nog niet goed.' })).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Volgende' })).not.toBeInTheDocument();
    expect(screen.queryByText('Zo schrijf je dit op')).not.toBeInTheDocument();
  });

  it('says how many posts are missing without naming them', () => {
    const { rerender } = render(<PracticeFeedback item={O3} stage="per_post" check={{ isCorrect: false, wrong: [], missingCount: 1 }} onNext={() => {}} />);
    expect(screen.getByText('Er mist nog een post')).toBeInTheDocument();
    rerender(<PracticeFeedback item={O3} stage="per_post" check={{ isCorrect: false, wrong: [], missingCount: 2 }} onNext={() => {}} />);
    expect(screen.getByText('Er missen nog 2 posten')).toBeInTheDocument();
  });
});
