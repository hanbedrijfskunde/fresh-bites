import { describe, it, expect } from 'vitest';
import { formatAmountCents } from '@/utils/formatters';

describe('formatAmountCents', () => {
  it('formats cents the Dutch way', () => {
    expect(formatAmountCents(1_849_587)).toBe('18.495,87');
    expect(formatAmountCents(-15_000)).toBe('−150,00');
    expect(formatAmountCents(0)).toBe('0,00');
  });
});
