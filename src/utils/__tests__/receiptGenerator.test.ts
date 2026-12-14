import { describe, it, expect } from 'vitest';
import { calculateVat, type VatBasis, type VatRate } from '../vat';
import { formatCurrency } from '../formatters';
import {
  buildWholesaleReceipt,
  buildSupplierInvoice,
  buildCateringInvoice,
  buildEquipmentInvoice,
  buildRepairInvoice,
  generateWholesaleReceipt,
  generateSupplierInvoice,
  generateCateringInvoice,
  generateEquipmentInvoice,
  generateRepairInvoice,
  buildCashSaleReceipt,
  generateCashSaleReceipt,
  buildSoftwareInvoice,
  generateSoftwareInvoice,
  type DocumentData,
} from '../receiptGenerator';
import type { VatBreakdown } from '../vat';

const cents = (euros: number) => Math.round(euros * 100);
const DATE = new Date(2026, 11, 11, 9, 15);

/** Alle bedragen uit een amountRange, zodat elke mogelijke bon getest wordt. */
const range = (min: number, max: number, step: number) => {
  const out: number[] = [];
  for (let v = min; v <= max; v += step) out.push(v);
  return out;
};

interface DocumentCase {
  name: string;
  amounts: number[];
  rate: VatRate;
  basis: VatBasis;
  build: (vat: VatBreakdown) => DocumentData;
  render: (vat: VatBreakdown) => string;
}

// Bereiken en tarieven zoals in src/data/transaction-pools.ts
const CASES: DocumentCase[] = [
  {
    name: 'kassabon groothandel (a1)',
    amounts: range(200, 650, 10), // incl. ±€50 marge voor de mismatch-functie
    rate: 9,
    basis: 'incl',
    build: buildWholesaleReceipt,
    render: (vat) => generateWholesaleReceipt(vat, DATE, 1234),
  },
  {
    name: 'factuur leverancier (a2)',
    amounts: range(250, 750, 10),
    rate: 9,
    basis: 'excl',
    build: buildSupplierInvoice,
    render: (vat) => generateSupplierInvoice(vat, DATE, 1234),
  },
  {
    name: 'verkoopfactuur advocatenkantoor (b1)',
    amounts: range(150, 550, 10),
    rate: 9,
    basis: 'excl',
    build: buildCateringInvoice,
    render: (vat) => generateCateringInvoice(vat, DATE, 1234),
  },
  {
    name: 'kassabon FreshBites, contante verkoop (b2)',
    amounts: range(150, 400, 25),
    rate: 9,
    basis: 'incl',
    build: buildCashSaleReceipt,
    render: (vat) => generateCashSaleReceipt(vat, DATE, 1234),
  },
  {
    name: 'factuur software-abonnement (c3)',
    amounts: range(50, 150, 10),
    rate: 21,
    basis: 'incl',
    build: buildSoftwareInvoice,
    render: (vat) => generateSoftwareInvoice(vat, DATE, 1234),
  },
  {
    name: 'factuur keukengigant (d1)',
    amounts: range(400, 900, 100),
    rate: 21,
    basis: 'incl',
    build: buildEquipmentInvoice,
    render: (vat) => generateEquipmentInvoice(vat, 150, DATE, 1234),
  },
  {
    name: 'reparatiefactuur (d2)',
    amounts: range(200, 500, 50),
    rate: 21,
    basis: 'incl',
    build: buildRepairInvoice,
    render: (vat) => generateRepairInvoice(vat, 100, DATE, 1234),
  },
];

describe.each(CASES)('$name', ({ amounts, rate, basis, build, render }) => {
  it('aantal × prijs = regeltotaal, voor elke regel en elk bedrag', () => {
    for (const amount of amounts) {
      const doc = build(calculateVat(amount, rate, basis));
      for (const line of doc.lines) {
        expect(line.quantity * cents(line.unitPrice), `${amount}: ${line.description}`).toBe(
          cents(line.total)
        );
        expect(line.total, `${amount}: ${line.description}`).toBeGreaterThan(0);
      }
    }
  });

  it('de regels tellen precies op tot het subtotaal (of het totaal op een kassabon)', () => {
    for (const amount of amounts) {
      const doc = build(calculateVat(amount, rate, basis));
      const sum = doc.lines.reduce((acc, line) => acc + cents(line.total), 0);
      const expected = doc.pricesIncludeVat ? doc.vat.incl : doc.vat.excl;
      expect(sum, `bedrag ${amount}`).toBe(cents(expected));
    }
  });

  it('toont subtotaal excl. BTW, BTW en totaal incl. BTW, en geen rekenfouten', () => {
    for (const amount of amounts) {
      const vat = calculateVat(amount, rate, basis);
      const html = render(vat);
      expect(html).toContain(formatCurrency(vat.excl));
      expect(html).toContain(formatCurrency(vat.btw));
      expect(html).toContain(formatCurrency(vat.incl));
      expect(html).toContain(`${rate}%`);
      expect(html).not.toMatch(/NaN|undefined/);
    }
  });
});

describe('verkoopfactuur advocatenkantoor (b1)', () => {
  it('is een factuur van FreshBites aan het advocatenkantoor, geen bestelbon', () => {
    const html = generateCateringInvoice(calculateVat(450, 9, 'excl'), DATE, 1234);
    expect(html).toContain('FACTUUR');
    expect(html).not.toContain('BESTELBON');
    expect(html).not.toContain('Factuur volgt');
    expect(html).toContain('De Witte &amp; Partners');
  });

  it('noemt een betaaltermijn van 14 dagen, zoals in het chatbericht', () => {
    const html = generateCateringInvoice(calculateVat(450, 9, 'excl'), DATE, 1234);
    expect(html).toContain('14 dagen');
    expect(html).toContain('25-12-2026'); // vervaldatum = factuurdatum + 14
  });
});

describe('factuur keukengigant (d1)', () => {
  it('factureert een friteuse, zoals in het chatbericht over de kapotte frituurpan', () => {
    const doc = buildEquipmentInvoice(calculateVat(600, 21, 'incl'));
    expect(doc.lines[0].description.toLowerCase()).toContain('friteuse');
  });
});
