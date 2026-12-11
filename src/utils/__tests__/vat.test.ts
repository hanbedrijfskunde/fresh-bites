import { describe, it, expect } from 'vitest';
import { calculateVat, isVatConsistent } from '../vat';

describe('isVatConsistent', () => {
  it('excl-bedragen zijn altijd consistent: de BTW wordt vooruit berekend', () => {
    expect(isVatConsistent(450, 9, 'excl')).toBe(true);
  });

  it('herkent incl-bedragen waarbij terug- en vooruitrekenen 1 cent verschillen', () => {
    // € 150 incl. 9%: terug → BTW 12,39 / excl 137,61, maar 9% van 137,61 = 12,38
    expect(isVatConsistent(150, 9, 'incl')).toBe(false);
    expect(isVatConsistent(250, 9, 'incl')).toBe(true);
  });
});

describe('calculateVat', () => {
  it('rekent vanaf een bedrag excl. BTW (zakelijke offerte)', () => {
    expect(calculateVat(450, 9, 'excl')).toEqual({
      rate: 9,
      basis: 'excl',
      excl: 450,
      btw: 40.5,
      incl: 490.5,
    });
  });

  it('rekent vanaf een bedrag incl. BTW (kassabon) en rondt de BTW af op centen', () => {
    // 250 × 9/109 = 20,6422… → € 20,64; excl = 250 − 20,64
    expect(calculateVat(250, 9, 'incl')).toEqual({
      rate: 9,
      basis: 'incl',
      excl: 229.36,
      btw: 20.64,
      incl: 250,
    });
  });

  it('rekent met 21% vanaf een bedrag incl. BTW', () => {
    // 400 × 21/121 = 69,4214… → € 69,42
    const vat = calculateVat(400, 21, 'incl');
    expect(vat.btw).toBe(69.42);
    expect(vat.excl).toBe(330.58);
  });

  it('excl + BTW is altijd precies incl, tot op de cent', () => {
    for (const rate of [9, 21] as const) {
      for (const basis of ['excl', 'incl'] as const) {
        for (let amount = 50; amount <= 1000; amount += 10) {
          const vat = calculateVat(amount, rate, basis);
          expect(Math.round(vat.excl * 100) + Math.round(vat.btw * 100)).toBe(
            Math.round(vat.incl * 100)
          );
        }
      }
    }
  });
});
