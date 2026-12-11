/**
 * BTW-berekening voor bonnen, facturen en uitwerkingen.
 *
 * Alles wordt in hele centen gerekend: zo tellen excl + BTW altijd precies op
 * tot incl, en tonen bon en uitwerking dezelfde bedragen.
 */

export type VatRate = 9 | 21;

/** Is het bedrag uit het chatbericht excl. BTW (zakelijke offerte) of incl. BTW (kassabon)? */
export type VatBasis = 'excl' | 'incl';

export interface VatBreakdown {
  rate: VatRate;
  basis: VatBasis;
  excl: number;
  btw: number;
  incl: number;
}

export const toCents = (euros: number): number => Math.round(euros * 100);
export const fromCents = (cents: number): number => cents / 100;

export function calculateVat(amount: number, rate: VatRate, basis: VatBasis): VatBreakdown {
  const amountCents = toCents(amount);

  if (basis === 'excl') {
    const btwCents = Math.round((amountCents * rate) / 100);
    return {
      rate,
      basis,
      excl: fromCents(amountCents),
      btw: fromCents(btwCents),
      incl: fromCents(amountCents + btwCents),
    };
  }

  // Incl. BTW: de BTW is het deel rate/(100+rate) van het totaal
  const btwCents = Math.round((amountCents * rate) / (100 + rate));
  return {
    rate,
    basis,
    excl: fromCents(amountCents - btwCents),
    btw: fromCents(btwCents),
    incl: fromCents(amountCents),
  };
}

/**
 * Klopt "BTW x% over excl" ook als je vooruit rekent?
 *
 * Bij een incl.-bedrag wordt de BTW teruggerekend. Door afronding kan
 * excl × tarief dan 1 cent afwijken van die BTW (bijv. € 150 incl. 9%).
 * Zulke bedragen gebruikt de simulatie niet, want een student die
 * narekent zou een fout vinden.
 */
export function isVatConsistent(amount: number, rate: VatRate, basis: VatBasis): boolean {
  const vat = calculateVat(amount, rate, basis);
  return Math.round((toCents(vat.excl) * rate) / 100) === toCents(vat.btw);
}
