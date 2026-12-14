import { describe, it, expect } from 'vitest';
import {
  nextMark,
  toggleMark,
  canCheck,
  explainMark,
  checkMarks,
  feedbackStage,
  describeMarks,
  type MarkCheck,
} from '@/engine/PracticeEngine';

describe('PracticeEngine', () => {
  it('cycles niks → debet → credit → niks (TC-19)', () => {
    expect(nextMark(undefined)).toBe('debet');
    expect(nextMark('debet')).toBe('credit');
    expect(nextMark('credit')).toBeUndefined();
  });

  it('toggleMark returns a new object and drops a post on niks', () => {
    const m0 = {};
    const m1 = toggleMark(m0, 'bank');
    expect(m1).toEqual({ bank: 'debet' });
    expect(m0).toEqual({});
    expect('bank' in toggleMark(toggleMark(m1, 'bank'), 'bank')).toBe(false);
  });

  it('canCheck needs a debet and a credit (TC-20)', () => {
    expect(canCheck({ bank: 'debet' })).toBe(false);
    expect(canCheck({ bank: 'debet', kas: 'debet' })).toBe(false);
    expect(canCheck({ bank: 'debet', kas: 'credit' })).toBe(true);
  });

  it('checkMarks finds wrong sides, extra posts and missing posts', () => {
    const exp = { bank: 'debet', kas: 'credit' } as const;
    expect(checkMarks(exp, exp)).toEqual({ isCorrect: true, wrong: [], missingCount: 0 });
    expect(checkMarks({ bank: 'credit', kas: 'debet' }, exp)).toEqual({ isCorrect: false, wrong: ['bank', 'kas'], missingCount: 0 });
    expect(checkMarks({ ...exp, voorraad: 'debet' }, exp)).toEqual({ isCorrect: false, wrong: ['voorraad'], missingCount: 0 });
    expect(checkMarks({ bank: 'debet', voorraad: 'credit' }, exp)).toEqual({ isCorrect: false, wrong: ['voorraad'], missingCount: 1 });
  });

  it('feedbackStage follows the attempt', () => {
    const wrong = { isCorrect: false, wrong: ['bank'], missingCount: 0 } as MarkCheck;
    expect([1, 2, 3, 4].map((a) => feedbackStage(wrong, a))).toEqual(['hint1', 'per_post', 'solution', 'solution']);
    expect(feedbackStage({ isCorrect: true, wrong: [], missingCount: 0 }, 3)).toBe('correct');
  });

  it('explainMark uses the sentences of PRD §5.5.5', () => {
    expect(explainMark('bank', 'credit')).toBe('Bezit neemt af.');
    expect(explainMark('crediteuren', 'debet')).toBe('Schuld neemt af.');
    expect(explainMark('te_verrekenen_btw', 'credit')).toBe('De btw-schuld wordt groter (btw op verkoop).');
    expect(explainMark('eigen_vermogen', 'credit')).toBe('Eigen vermogen neemt toe.');
    expect(explainMark('resultaat', 'debet')).toBe('Kosten maken het resultaat lager.');
  });

  it('explainMark covers every post and mark with the PRD table', () => {
    const bezit = ['inventaris', 'voorraad', 'debiteuren', 'bank', 'kas'] as const;
    for (const id of bezit) {
      expect(explainMark(id, 'debet')).toBe('Bezit neemt toe.');
      expect(explainMark(id, 'credit')).toBe('Bezit neemt af.');
    }
    expect(explainMark('crediteuren', 'credit')).toBe('Schuld neemt toe.');
    expect(explainMark('te_verrekenen_btw', 'debet')).toBe('De btw-schuld wordt kleiner (btw op inkoop).');
    expect(explainMark('eigen_vermogen', 'debet')).toBe('Eigen vermogen neemt af.');
    expect(explainMark('resultaat', 'credit')).toBe('Een opbrengst maakt het resultaat hoger.');
  });

  it('describeMarks lists debets first, then credits', () => {
    expect(describeMarks({ kas: 'credit', voorraad: 'debet', te_verrekenen_btw: 'debet' })).toBe(
      'Voorraad debet, Te verrekenen BTW debet, Kas credit'
    );
  });
});
