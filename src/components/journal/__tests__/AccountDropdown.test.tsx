import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AccountDropdown } from '../AccountDropdown';

describe('AccountDropdown', () => {
  it('leaves Eigen vermogen out of the werkdag list', () => {
    render(<AccountDropdown value={null} onChange={() => {}} />);
    expect(screen.getByRole('option', { name: 'Kas' })).toBeTruthy();
    expect(screen.queryByRole('option', { name: 'Eigen vermogen' })).toBeNull();
  });
});
