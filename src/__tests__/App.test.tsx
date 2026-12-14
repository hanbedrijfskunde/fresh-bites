import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import App from '@/App';
import { resetStore, store } from '@/test/store';

describe('App start link', () => {
  beforeEach(() => {
    resetStore();
    store().goToScreen('welcome');
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    window.history.replaceState(null, '', '/?start=werkdag');
  });
  afterEach(() => {
    window.history.replaceState(null, '', '/');
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('focuses Voornaam on arrival only, not when the student comes back to the welcome screen', () => {
    render(<App />);
    expect(screen.getByLabelText('Voornaam')).toHaveFocus();
    act(() => store().goToScreen('practice_intro'));
    act(() => store().goToScreen('welcome'));
    expect(screen.getByLabelText('Voornaam')).not.toHaveFocus();
  });
});
