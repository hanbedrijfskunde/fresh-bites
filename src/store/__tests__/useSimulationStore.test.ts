import { beforeEach, describe, expect, it } from 'vitest';
import { WRONG, progressOf, resetStore, store, tx } from '@/test/store';
import { useSimulationStore } from '@/store/useSimulationStore';
import { getPracticeItems } from '@/store/practiceItems';
import type { BalancePostId } from '@/types';

beforeEach(resetStore);

describe('submitAnswer', () => {
  it('keeps the transaction open after two wrong attempts', () => {
    store().submitAnswer(tx(0).id, WRONG);
    store().submitAnswer(tx(0).id, WRONG);
    expect(progressOf(0)).toMatchObject({ status: 'active', attempts: 2 });
    expect(store().userProgress!.currentTransactionIndex).toBe(0);
  });

  it('completes a transaction with 0 stars after the third wrong attempt', () => {
    for (let n = 0; n < 3; n++) store().submitAnswer(tx(0).id, WRONG);
    expect(progressOf(0)).toMatchObject({ status: 'completed', isCorrect: false, starsEarned: 0, attempts: 3 });
    expect(progressOf(1).status).toBe('active');
    expect(store().userProgress!.currentTransactionIndex).toBe(1);
  });

  it('completes the day after the third wrong attempt on the last transaction', () => {
    for (let i = 0; i < 5; i++) for (let n = 0; n < 3; n++) store().submitAnswer(tx(i).id, WRONG);
    expect(store().userProgress).toMatchObject({ status: 'completed', stars: 0 });
  });

  it('gives 1 star for a correct first attempt', () => {
    store().submitAnswer(tx(0).id, tx(0).correctAnswer);
    expect(progressOf(0).starsEarned).toBe(1);
    expect(store().userProgress!.stars).toBe(1);
  });

  it('does not mutate the previous progress objects', () => {
    const before = store().userProgress!;
    const beforeTx = before.transactionProgress[tx(0).id];
    store().submitAnswer(tx(0).id, WRONG);
    expect(beforeTx.attempts).toBe(0);
    expect(store().userProgress).not.toBe(before);
  });
});

describe('submitAnswer on a completed transaction', () => {
  it('ignores a submit on a completed transaction', () => {
    for (let n = 0; n < 3; n++) store().submitAnswer(tx(0).id, WRONG);
    const { attempts, completedAt } = progressOf(0);
    const { totalScore } = store().userProgress!;
    const before = store().userProgress;
    const result = store().submitAnswer(tx(0).id, tx(0).correctAnswer);
    expect(result.isValid).toBe(false);
    expect(store().userProgress).toBe(before);
    expect(progressOf(0).attempts).toBe(attempts);
    expect(progressOf(0).completedAt).toBe(completedAt);
    expect(store().userProgress!.totalScore).toBe(totalScore);
  });

  it('keeps the old progress intact on the final submit', () => {
    store().submitAnswer(tx(0).id, WRONG);
    store().submitAnswer(tx(0).id, WRONG);
    const old = store().userProgress;
    const clone = structuredClone(old);
    store().submitAnswer(tx(0).id, WRONG);
    expect(old).toEqual(clone);
  });
});

describe('practice phase', () => {
  const O1_RIGHT = ['bank', 'kas', 'kas'] as const; // bank debet, kas credit
  const O1_WRONG = ['bank', 'bank', 'kas'] as const; // bank credit, kas debet
  const tap = (ids: readonly BalancePostId[]) => ids.forEach((id) => store().togglePracticeMark(id));
  const item = () => store().practiceProgress!.items['o1_kas_naar_bank'];

  it('startPractice opens the intro the first time and skips it later', () => {
    store().startPractice();
    expect(store().currentScreen).toBe('practice_intro');
    store().skipPracticeIntro();
    store().startPractice();
    expect(store().currentScreen).toBe('practice');
  });

  it('a first wrong check shows hint 1', () => {
    store().startPractice();
    tap(O1_WRONG);
    store().checkPracticeItem();
    expect(store().practiceFeedback!.stage).toBe('hint1');
    expect(item()).toEqual({ attempts: 1, hintsShown: 1, status: 'open' });
  });

  it('a third wrong check shows the solution and sets the expected marks', () => {
    store().startPractice();
    tap(O1_WRONG);
    for (let n = 0; n < 3; n++) store().checkPracticeItem();
    expect(item().status).toBe('solution_shown');
    expect(store().practiceMarks).toEqual({ bank: 'debet', kas: 'credit' });
  });

  it('ignores taps and checks once the answer is final', () => {
    store().startPractice();
    tap(O1_RIGHT);
    store().checkPracticeItem();
    store().togglePracticeMark('voorraad');
    store().checkPracticeItem();
    expect(store().practiceMarks).toEqual({ bank: 'debet', kas: 'credit' });
    expect(item().attempts).toBe(1);
  });

  it('nextPracticeItem after the last item completes the practice', () => {
    store().startPractice();
    useSimulationStore.setState({ practiceProgress: { ...store().practiceProgress!, currentIndex: 6 } });
    tap(['bank', 'eigen_vermogen', 'eigen_vermogen']);
    store().checkPracticeItem();
    store().nextPracticeItem();
    expect(store().currentScreen).toBe('practice_done');
    expect(store().practiceProgress).toMatchObject({ currentIndex: 7, completedAt: expect.any(String) });
  });

  it('O7 on Resultaat vandaag instead of Eigen vermogen is wrong, and hint 1 says why (TC-24)', () => {
    store().startPractice();
    useSimulationStore.setState({ practiceProgress: { ...store().practiceProgress!, currentIndex: 6 } });
    tap(['bank', 'resultaat', 'resultaat']);
    store().checkPracticeItem();
    expect(store().practiceFeedback!.stage).toBe('hint1');
    expect(getPracticeItems()[6].hints[0]).toMatch(/geen resultaat/);
  });

  it('resetPractice starts at item 1 and keeps introSeen', () => {
    store().startPractice();
    store().skipPracticeIntro();
    store().resetPractice();
    expect(store().practiceProgress).toEqual({ introSeen: true, currentIndex: 0, items: {} });
  });

  it('restores a solved item after a reload and keeps it final', () => {
    store().startPractice();
    tap(O1_RIGHT);
    store().checkPracticeItem();
    useSimulationStore.setState({ practiceMarks: {}, practiceFeedback: null });
    store().startPractice();
    expect(store().practiceFeedback).toMatchObject({ stage: 'correct' });
    expect(store().practiceMarks).toEqual({ bank: 'debet', kas: 'credit' });
    store().checkPracticeItem();
    expect(item().attempts).toBe(1);
    store().nextPracticeItem();
    expect(store().practiceProgress!.currentIndex).toBe(1);
  });

  it('restores the solution after a reload and ignores taps, checks and hints', () => {
    store().startPractice();
    tap(O1_WRONG);
    for (let n = 0; n < 3; n++) store().checkPracticeItem();
    useSimulationStore.setState({ practiceMarks: {}, practiceFeedback: null });
    store().startPractice();
    expect(store().practiceFeedback!.stage).toBe('solution');
    expect(store().practiceMarks).toEqual({ bank: 'debet', kas: 'credit' });
    store().togglePracticeMark('voorraad');
    store().checkPracticeItem();
    store().showPracticeHint();
    expect(item()).toEqual({ attempts: 3, hintsShown: 2, status: 'solution_shown' });
    expect(store().practiceMarks).toEqual({ bank: 'debet', kas: 'credit' });
  });

  it('keeps the werkdag and starts without practice when rehydrating version 0 state', async () => {
    const { simulation, userProgress } = JSON.parse(
      JSON.stringify({ simulation: store().simulation, userProgress: store().userProgress })
    );
    useSimulationStore.setState({ simulation: null, userProgress: null, practiceProgress: null });
    localStorage.setItem('freshbites-simulation', JSON.stringify({ state: { simulation, userProgress }, version: 0 }));
    try {
      await useSimulationStore.persist.rehydrate();
      expect(store().simulation).toEqual(simulation);
      expect(store().userProgress).toEqual(userProgress);
      expect(store().practiceProgress).toBeNull();
    } finally {
      localStorage.clear();
    }
  });

  it('migrates a saved werkdag from version 0', () => {
    const old = { simulation: { id: 's' }, userProgress: { status: 'in_progress' } };
    expect(useSimulationStore.persist.getOptions().migrate!(old, 0)).toEqual({ ...old, practiceProgress: null });
  });
});
