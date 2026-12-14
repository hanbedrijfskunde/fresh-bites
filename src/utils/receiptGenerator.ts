import { format } from 'date-fns';
import { formatCurrency } from './formatters';
import { fromCents, toCents, type VatBreakdown } from './vat';

/**
 * Receipt Generator Utility
 *
 * Elke bijlage wordt in twee stappen gemaakt:
 * 1. build…()    rekent de regels uit in hele centen (DocumentData);
 * 2. generate…() zet die data om in HTML.
 *
 * Zo gelden voor elke bon dezelfde rekenregels, en kunnen de tests die regels
 * controleren: aantal × prijs = regeltotaal, de regels tellen op tot het
 * subtotaal, en subtotaal + BTW = totaal.
 */

export interface DocumentLine {
  description: string;
  detail?: string;
  quantity: number;
  unit?: string;
  unitPrice: number;
  total: number;
}

export interface DocumentData {
  lines: DocumentLine[];
  vat: VatBreakdown;
  /** true: regelbedragen zijn incl. BTW (kassabon); false: excl. BTW (factuur) */
  pricesIncludeVat: boolean;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const formatDate = (date: Date, formatStr: string): string => format(date, formatStr);

const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

/** Rond centen naar beneden af op een veelvoud van `step` centen. */
const floorTo = (cents: number, step: number): number => Math.floor(cents / step) * step;

/** Een regel waarvan het totaal per definitie aantal × prijs is. */
const line = (
  description: string,
  quantity: number,
  unitPriceCents: number,
  extra: { detail?: string; unit?: string } = {}
): DocumentLine => ({
  description,
  quantity,
  unitPrice: fromCents(unitPriceCents),
  total: fromCents(Math.round(quantity * unitPriceCents)),
  ...extra,
});

const formatQuantity = (line: DocumentLine): string =>
  `${line.quantity.toLocaleString('nl-NL')}${line.unit ? ` ${line.unit}` : ''}`;

/**
 * Op een telefoon past een factuurtabel met vier kolommen niet: de bedragen en lange
 * woorden maken hem minstens 290 px breed. Onder 480 px vallen de kolommen Aantal en
 * Prijs weg en staat "aantal × prijs" onder de omschrijving. De labels van subtotaal,
 * BTW en totaal staan er twee keer: over drie kolommen (fb-breed) en over één (fb-kort).
 * CSS kan colspan niet veranderen, en een zichtbare cel over drie kolommen zou de
 * bedragen uit de lijn duwen. Het adres onder de bedrijfsnaam lijnt links uit, en een
 * kop als REPARATIEFACTUUR mag op een heel smal scherm (320 px) afbreken.
 * Onder 640 px (Tailwinds sm) krimpt de rand van elk document mee met het scherm.
 * Vanaf 640 px verandert er niets.
 */
const SMAL_SCHERM = `<style>
  .fb-smal, .fb-kort { display: none; }
  @media (max-width: 639px) {
    .fb-doc { padding: max(12px, 4vw) !important; }
  }
  @media (max-width: 480px) {
    .fb-regels .fb-aantal, .fb-regels .fb-prijs, .fb-regels .fb-breed { display: none; }
    .fb-regels .fb-smal { display: block; }
    .fb-regels .fb-kort { display: table-cell; }
    .fb-regels th, .fb-regels td { width: auto !important; padding: 8px !important; }
    .fb-regels td:first-child, .fb-regels .fb-kort { overflow-wrap: anywhere; }
    .fb-adres { text-align: left !important; }
    .fb-doc h1, .fb-doc h2 { overflow-wrap: anywhere; }
  }
</style>`;

const cell = 'padding: 10px; border: 1px solid #ddd;';

/** Factuurregels met kolommen Omschrijving | Aantal | Prijs | Totaal. */
const renderLineRows = (lines: DocumentLine[]): string =>
  lines
    .map(
      (l, i) => `
          <tr${i % 2 === 1 ? ' style="background: #fafafa;"' : ''}>
            <td style="${cell}"><strong>${l.description}</strong>${
              l.detail ? `<br/><span style="font-size: 11px; color: #666;">${l.detail}</span>` : ''
            }<span class="fb-smal" style="font-size: 12px; color: #666;">${formatQuantity(l)} × ${formatCurrency(l.unitPrice)}</span></td>
            <td class="fb-aantal" style="${cell} text-align: center; vertical-align: top;">${formatQuantity(l)}</td>
            <td class="fb-prijs" style="${cell} text-align: right; vertical-align: top;">${formatCurrency(l.unitPrice)}</td>
            <td style="${cell} text-align: right; vertical-align: top;">${formatCurrency(l.total)}</td>
          </tr>`
    )
    .join('');

/** Een label over drie kolommen, met daarnaast hetzelfde label over één kolom voor een smal scherm. */
const vatLabel = (style: string, label: string) =>
  `<td class="fb-breed" style="${style}" colspan="3">${label}</td><td class="fb-kort" style="${style}">${label}</td>`;

/** Subtotaal, BTW en totaal onder een factuurtabel met vier kolommen. */
const renderVatRows = (vat: VatBreakdown, totalLabel: string, accent: string, tint: string) => `
          <tr style="background: #f9f9f9;">
            ${vatLabel('padding: 12px; border: 1px solid #ddd;', '<strong>Subtotaal excl. BTW</strong>')}
            <td style="text-align: right; padding: 12px; border: 1px solid #ddd;"><strong>${formatCurrency(vat.excl)}</strong></td>
          </tr>
          <tr>
            ${vatLabel('padding: 12px; border: 1px solid #ddd;', `BTW ${vat.rate}% over ${formatCurrency(vat.excl)}`)}
            <td style="text-align: right; padding: 12px; border: 1px solid #ddd;">${formatCurrency(vat.btw)}</td>
          </tr>
          <tr style="background: ${tint}; font-weight: bold; font-size: 15px;">
            ${vatLabel(`padding: 15px; border: 2px solid ${accent};`, totalLabel)}
            <td style="text-align: right; padding: 15px; border: 2px solid ${accent};">${formatCurrency(vat.incl)}</td>
          </tr>`;

const renderTableHead = (accent: string) => `
        <thead>
          <tr style="background: #f5f5f5; border-bottom: 2px solid ${accent};">
            <th style="text-align: left; padding: 12px; border: 1px solid #ddd;">Omschrijving</th>
            <th class="fb-aantal" style="text-align: center; padding: 12px; border: 1px solid #ddd; width: 80px;">Aantal</th>
            <th class="fb-prijs" style="text-align: right; padding: 12px; border: 1px solid #ddd; width: 100px;">Prijs</th>
            <th style="text-align: right; padding: 12px; border: 1px solid #ddd; width: 100px;">Totaal</th>
          </tr>
        </thead>`;

/** Betalingsregeling bij een deelbetaling: totaal, contant betaald, restant. */
const renderPaymentSplit = (
  vat: VatBreakdown,
  partial: number,
  labels: { title: string; total: string; paid: string; rest: string }
) => `
        <h3 style="margin: 0 0 10px 0; font-size: 14px; color: #f57c00;">${labels.title}</h3>
        <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
          <tr>
            <td style="padding: 5px 0;">${labels.total}</td>
            <td style="text-align: right; padding: 5px 0;"><strong>${formatCurrency(vat.incl)}</strong></td>
          </tr>
          <tr style="background: #e8f5e9;">
            <td style="padding: 8px; border: 1px solid #4CAF50;">✓ ${labels.paid}</td>
            <td style="text-align: right; padding: 8px; border: 1px solid #4CAF50; font-weight: bold; color: #2e7d32;">${formatCurrency(partial)}</td>
          </tr>
          <tr style="background: #ffebee;">
            <td style="padding: 8px; border: 1px solid #f44336;">${labels.rest}</td>
            <td style="text-align: right; padding: 8px; border: 1px solid #f44336; font-weight: bold; color: #c62828;">${formatCurrency(fromCents(toCents(vat.incl) - toCents(partial)))}</td>
          </tr>
        </table>`;

// ---------------------------------------------------------------------------
// Pool A1: kassabon groothandel (contant, bedragen incl. 9% BTW)
// ---------------------------------------------------------------------------

export const buildWholesaleReceipt = (vat: VatBreakdown): DocumentData => {
  const totalCents = toCents(vat.incl);
  const vegetables = Math.round(totalCents * 0.6);
  const herbs = Math.round(totalCents * 0.25);
  const oil = totalCents - vegetables - herbs;

  return {
    vat,
    pricesIncludeVat: true,
    lines: [
      line('Verse groenten mix', 1, vegetables),
      line('Kruiden en specerijen', 1, herbs),
      line('Olijfolie en azijn', 1, oil),
    ],
  };
};

export const generateWholesaleReceipt = (vat: VatBreakdown, date: Date, serial: number): string =>
  renderReceipt(buildWholesaleReceipt(vat), date, serial, {
    shop: 'Groothandel De Vers',
    color: '#2D5A3D',
    address: 'Kerkstraat 42, 1017 GM Amsterdam',
    registration: 'KvK: 12345678 | BTW: NL123456789B01',
    thanks: 'Bedankt voor uw aankoop!',
    website: 'www.groothandeldevers.nl',
  });

/** Kassabon: artikelen incl. BTW, totaal, BTW-specificatie, contant betaald. */
const renderReceipt = (
  doc: DocumentData,
  date: Date,
  serial: number,
  shop: {
    shop: string;
    color: string;
    address: string;
    registration: string;
    thanks: string;
    website: string;
  }
): string => {
  const { vat } = doc;
  const receiptNumber = (serial % 10000).toString().padStart(4, '0');

  return `
    <div class="fb-doc" style="font-family: 'Courier New', monospace; padding: 30px; max-width: 450px; margin: 0 auto; background: white; border: 2px solid #333; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">${SMAL_SCHERM}
      <div style="text-align: center; margin-bottom: 20px; border-bottom: 2px dashed #999; padding-bottom: 15px;">
        <h2 style="margin: 0; font-size: 24px; color: ${shop.color};">${shop.shop}</h2>
        <p style="margin: 5px 0; font-size: 13px; color: #666;">${shop.address}</p>
        <p style="margin: 5px 0; font-size: 13px; color: #666;">${shop.registration}</p>
      </div>

      <div style="margin-bottom: 15px;">
        <p style="margin: 5px 0; font-size: 14px;"><strong>KASSABON</strong></p>
        <p style="margin: 5px 0; font-size: 13px;">Nr: ${receiptNumber}</p>
        <p style="margin: 5px 0; font-size: 13px;">Datum: ${formatDate(date, 'dd-MM-yyyy HH:mm')}</p>
      </div>

      <div style="border-top: 1px solid #999; border-bottom: 1px solid #999; padding: 15px 0; margin: 15px 0;">
        <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
          <thead>
            <tr style="border-bottom: 1px solid #ccc;">
              <th style="text-align: left; padding: 5px 0;">Artikel</th>
              <th style="text-align: right; padding: 5px 0;">Bedrag</th>
            </tr>
          </thead>
          <tbody>${doc.lines
            .map(
              (l) => `
            <tr>
              <td style="padding: 8px 0;">${
                l.quantity === 1
                  ? l.description
                  : `${formatQuantity(l)} × ${l.description}<br/><span style="font-size: 11px; color: #666;">à ${formatCurrency(l.unitPrice)}</span>`
              }</td>
              <td style="text-align: right; padding: 8px 0; vertical-align: top;">${formatCurrency(l.total)}</td>
            </tr>`
            )
            .join('')}
          </tbody>
        </table>
      </div>

      <div style="margin-top: 15px; padding-top: 15px; border-top: 2px solid #333;">
        <div style="display: flex; justify-content: space-between; font-size: 16px; font-weight: bold; padding: 5px 0;">
          <span>TOTAAL</span>
          <span>${formatCurrency(vat.incl)}</span>
        </div>
      </div>

      <table style="width: 100%; font-size: 12px; color: #666; border-collapse: collapse; margin-top: 10px;">
        <thead>
          <tr style="border-bottom: 1px solid #ccc;">
            <th style="text-align: left; padding: 4px 0;">BTW</th>
            <th style="text-align: right; padding: 4px 0;">Excl. BTW</th>
            <th style="text-align: right; padding: 4px 0;">BTW</th>
            <th style="text-align: right; padding: 4px 0;">Incl. BTW</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding: 4px 0;">${vat.rate}%</td>
            <td style="text-align: right; padding: 4px 0;">${formatCurrency(vat.excl)}</td>
            <td style="text-align: right; padding: 4px 0;">${formatCurrency(vat.btw)}</td>
            <td style="text-align: right; padding: 4px 0;">${formatCurrency(vat.incl)}</td>
          </tr>
        </tbody>
      </table>

      <div style="margin-top: 20px; padding-top: 15px; border-top: 1px dashed #999;">
        <p style="text-align: center; font-size: 12px; color: #666; margin: 5px 0;">Contante betaling</p>
        <p style="text-align: center; font-size: 14px; font-weight: bold; margin: 10px 0;">${shop.thanks}</p>
        <p style="text-align: center; font-size: 11px; color: #999; margin: 5px 0;">${shop.website}</p>
      </div>
    </div>
  `;
};

// ---------------------------------------------------------------------------
// Pool B2: kassabon FreshBites, contante verkoop (bedragen incl. 9% BTW)
// ---------------------------------------------------------------------------

const SANDWICH_CENTS = 750;
const SALAD_CENTS = 1000;
const DRINK_CENTS = 250;

export const buildCashSaleReceipt = (vat: VatBreakdown): DocumentData => {
  const totalCents = toCents(vat.incl);
  const sandwiches = Math.floor((totalCents * 0.5) / SANDWICH_CENTS);
  const salads = Math.floor((totalCents * 0.3) / SALAD_CENTS);
  const drinksCents = totalCents - sandwiches * SANDWICH_CENTS - salads * SALAD_CENTS;

  // Drankjes vullen het totaal aan; dat lukt alleen bij een veelvoud van € 2,50
  if (drinksCents % DRINK_CENTS !== 0) {
    throw new Error(`Kassabon FreshBites: ${formatCurrency(vat.incl)} is geen veelvoud van € 2,50`);
  }

  return {
    vat,
    pricesIncludeVat: true,
    lines: [
      line('Broodje gezond', sandwiches, SANDWICH_CENTS),
      line('Saladebowl', salads, SALAD_CENTS),
      line('Fris, koffie of thee', drinksCents / DRINK_CENTS, DRINK_CENTS),
    ],
  };
};

export const generateCashSaleReceipt = (vat: VatBreakdown, date: Date, serial: number): string =>
  renderReceipt(buildCashSaleReceipt(vat), date, serial, {
    shop: 'FreshBites',
    color: '#FF6B35',
    address: 'Food truck · Marktplein Amsterdam',
    registration: 'KvK: 76543210 | BTW: NL765432109B01',
    thanks: 'Eet smakelijk!',
    website: 'www.freshbites.nl',
  });

// ---------------------------------------------------------------------------
// Pool C3: factuur software-abonnement, automatische incasso (incl. 21% BTW)
// ---------------------------------------------------------------------------

export const buildSoftwareInvoice = (vat: VatBreakdown): DocumentData => ({
  vat,
  pricesIncludeVat: false,
  lines: [
    line('Boekhoudwolk Pro', 1, toCents(vat.excl), {
      detail: 'Maandabonnement boekhoudprogramma, 1 gebruiker',
    }),
  ],
});

export const generateSoftwareInvoice = (vat: VatBreakdown, date: Date, serial: number): string => {
  const doc = buildSoftwareInvoice(vat);
  const invoiceNumber = `BW-${formatDate(date, 'yyyyMM')}-${(serial % 100000)
    .toString()
    .padStart(5, '0')}`;
  const period = date.toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' });

  return `
    <div class="fb-doc" style="font-family: Arial, sans-serif; padding: 40px; max-width: 600px; margin: 0 auto; background: white; border: 1px solid #ddd;">
      <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between; align-items: start; margin-bottom: 30px;">
        <div>
          <h1 style="margin: 0; font-size: 28px; color: #5c6bc0;">Boekhoudwolk</h1>
          <p style="margin: 5px 0; font-size: 13px; color: #666;">Online boekhouden voor ondernemers</p>
        </div>
        <div class="fb-adres" style="text-align: right;">
          <p style="margin: 2px 0; font-size: 12px;">Cloudweg 12</p>
          <p style="margin: 2px 0; font-size: 12px;">3542 AB Utrecht</p>
          <p style="margin: 2px 0; font-size: 12px;">KvK: 44556677</p>
          <p style="margin: 2px 0; font-size: 12px;">BTW: NL445566778B01</p>
        </div>
      </div>

      <div style="background: #e8eaf6; padding: 15px; margin-bottom: 25px; border-left: 4px solid #5c6bc0;">
        <h2 style="margin: 0 0 10px 0; font-size: 20px; color: #333;">FACTUUR</h2>
        <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between;">
          <div>
            <p style="margin: 3px 0; font-size: 13px;"><strong>Factuurnr:</strong> ${invoiceNumber}</p>
            <p style="margin: 3px 0; font-size: 13px;"><strong>Datum:</strong> ${formatDate(date, 'dd-MM-yyyy')}</p>
            <p style="margin: 3px 0; font-size: 13px;"><strong>Periode:</strong> ${period}</p>
          </div>
          <div>
            <p style="margin: 3px 0; font-size: 13px;"><strong>Klant:</strong></p>
            <p style="margin: 3px 0; font-size: 13px;">FreshBites Food Truck</p>
            <p style="margin: 3px 0; font-size: 13px;">Foodtrucklaan 1, Amsterdam</p>
          </div>
        </div>
      </div>

      ${SMAL_SCHERM}<table class="fb-regels" style="width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 13px;">
        ${renderTableHead('#5c6bc0')}
        <tbody>
          ${renderLineRows(doc.lines)}
          ${renderVatRows(vat, 'TOTAAL', '#5c6bc0', '#e8eaf6')}
        </tbody>
      </table>

      <div style="background: #e8f5e9; padding: 15px; border-left: 4px solid #4CAF50; margin-bottom: 20px;">
        <p style="margin: 0 0 5px 0; font-size: 13px;"><strong>Automatische incasso</strong></p>
        <p style="margin: 0; font-size: 12px; color: #666;">Het totaalbedrag van ${formatCurrency(vat.incl)} wordt op ${formatDate(date, 'dd-MM-yyyy')} automatisch afgeschreven van uw zakelijke rekening. U hoeft niets te doen.</p>
      </div>

      <div style="text-align: center; padding-top: 20px; border-top: 1px solid #ddd;">
        <p style="margin: 3px 0; font-size: 11px; color: #999;">Boekhoudwolk B.V. | Cloudweg 12, Utrecht | KvK 44556677 | BTW NL445566778B01</p>
      </div>
    </div>
  `;
};

// ---------------------------------------------------------------------------
// Pool A2: inkoopfactuur leverancier (op rekening, offerte excl. 9% BTW)
// ---------------------------------------------------------------------------

export const buildSupplierInvoice = (vat: VatBreakdown): DocumentData => ({
  vat,
  pricesIncludeVat: false,
  lines: [
    line('Biologische groenten en fruit', 1, toCents(vat.excl), {
      detail: 'Weeklevering verse producten',
    }),
  ],
});

export const generateSupplierInvoice = (vat: VatBreakdown, date: Date, serial: number): string => {
  const doc = buildSupplierInvoice(vat);
  const invoiceNumber = `${formatDate(date, 'yyyy')}-${(serial % 1000)
    .toString()
    .padStart(3, '0')}`;
  const paymentDue = addDays(date, 30);

  return `
    <div class="fb-doc" style="font-family: Arial, sans-serif; padding: 40px; max-width: 600px; margin: 0 auto; background: white; border: 1px solid #ddd;">
      <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between; align-items: start; margin-bottom: 30px;">
        <div>
          <h1 style="margin: 0; font-size: 28px; color: #2196F3;">BioVers Groothandel</h1>
          <p style="margin: 5px 0; font-size: 13px; color: #666;">Biologische Producten</p>
        </div>
        <div class="fb-adres" style="text-align: right;">
          <p style="margin: 2px 0; font-size: 12px;">Industrieweg 156</p>
          <p style="margin: 2px 0; font-size: 12px;">1234 AB Rotterdam</p>
          <p style="margin: 2px 0; font-size: 12px;">Tel: 010-1234567</p>
        </div>
      </div>

      <div style="background: #f5f5f5; padding: 15px; margin-bottom: 25px; border-left: 4px solid #2196F3;">
        <h2 style="margin: 0 0 10px 0; font-size: 20px; color: #333;">FACTUUR</h2>
        <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between;">
          <div>
            <p style="margin: 3px 0; font-size: 13px;"><strong>Factuurnr:</strong> ${invoiceNumber}</p>
            <p style="margin: 3px 0; font-size: 13px;"><strong>Datum:</strong> ${formatDate(date, 'dd-MM-yyyy')}</p>
            <p style="margin: 3px 0; font-size: 13px;"><strong>Vervaldatum:</strong> ${formatDate(paymentDue, 'dd-MM-yyyy')}</p>
          </div>
          <div>
            <p style="margin: 3px 0; font-size: 13px;"><strong>KvK:</strong> 98765432</p>
            <p style="margin: 3px 0; font-size: 13px;"><strong>BTW:</strong> NL987654321B01</p>
          </div>
        </div>
      </div>

      <div style="margin-bottom: 25px;">
        <p style="margin: 0 0 5px 0; font-size: 13px; font-weight: bold;">Factuur aan:</p>
        <p style="margin: 3px 0; font-size: 13px;">FreshBites Food Truck</p>
        <p style="margin: 3px 0; font-size: 13px;">t.a.v. Fatima Ahmed</p>
        <p style="margin: 3px 0; font-size: 13px;">Foodtrucklaan 1, Amsterdam</p>
      </div>

      ${SMAL_SCHERM}<table class="fb-regels" style="width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 13px;">
        ${renderTableHead('#2196F3')}
        <tbody>
          ${renderLineRows(doc.lines)}
          ${renderVatRows(vat, 'TOTAAL', '#2196F3', '#e3f2fd')}
        </tbody>
      </table>

      <div style="background: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin-bottom: 20px;">
        <p style="margin: 0; font-size: 13px;"><strong>Betaling:</strong> Gelieve het bedrag binnen 30 dagen over te maken naar:</p>
        <p style="margin: 5px 0; font-size: 13px;">IBAN: NL12 RABO 0123 4567 89</p>
        <p style="margin: 5px 0; font-size: 13px;">t.n.v. BioVers Groothandel B.V.</p>
        <p style="margin: 5px 0; font-size: 13px;">o.v.v. Factuurnummer ${invoiceNumber}</p>
      </div>

      <div style="text-align: center; padding-top: 20px; border-top: 1px solid #ddd;">
        <p style="margin: 3px 0; font-size: 11px; color: #999;">BioVers Groothandel B.V. | KvK 98765432 | info@biovers.nl</p>
      </div>
    </div>
  `;
};

// ---------------------------------------------------------------------------
// Pool B1: verkoopfactuur FreshBites aan advocatenkantoor (excl. 9% BTW)
// ---------------------------------------------------------------------------

const CATERING_GUESTS = 12;

export const buildCateringInvoice = (vat: VatBreakdown): DocumentData => {
  const exclCents = toCents(vat.excl);

  // ±90% van het bedrag gaat naar eten en drinken; prijzen per persoon op
  // 50 cent naar beneden afgerond. Bezorging en opbouw vangt het verschil op,
  // zodat de regels altijd precies optellen tot het subtotaal.
  const foodBudget = exclCents * 0.9;
  const perPerson = (share: number) => floorTo((foodBudget * share) / CATERING_GUESTS, 50);

  const sandwiches = line('Luxe broodjes arrangement', CATERING_GUESTS, perPerson(0.5), {
    detail: 'Met diverse belegsoorten',
  });
  const salads = line('Verse saladebowls', CATERING_GUESTS, perPerson(0.35), {
    detail: 'Met diverse dressings',
  });
  const drinks = line('Koffie en thee service', CATERING_GUESTS, perPerson(0.15), {
    detail: 'Inclusief melk en suiker',
  });
  const foodCents = [sandwiches, salads, drinks].reduce((sum, l) => sum + toCents(l.total), 0);
  const delivery = line('Bezorging en opbouw', 1, exclCents - foodCents, {
    detail: 'Herengracht 456, Amsterdam',
  });

  return { vat, pricesIncludeVat: false, lines: [sandwiches, salads, drinks, delivery] };
};

export const generateCateringInvoice = (vat: VatBreakdown, date: Date, serial: number): string => {
  const doc = buildCateringInvoice(vat);
  const invoiceNumber = `FB-${formatDate(date, 'yyyyMMdd')}-${(serial % 100)
    .toString()
    .padStart(2, '0')}`;
  const paymentDue = addDays(date, 14);

  return `
    <div class="fb-doc" style="font-family: Arial, sans-serif; padding: 40px; max-width: 600px; margin: 0 auto; background: white; border: 1px solid #ddd;">
      <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between; align-items: start; margin-bottom: 30px;">
        <div>
          <h1 style="margin: 0; font-size: 28px; color: #FF6B35;">FreshBites</h1>
          <p style="margin: 5px 0; font-size: 14px; color: #666;">Food Truck &amp; Catering</p>
        </div>
        <div class="fb-adres" style="text-align: right;">
          <p style="margin: 2px 0; font-size: 12px;">Foodtrucklaan 1</p>
          <p style="margin: 2px 0; font-size: 12px;">1234 AB Amsterdam</p>
          <p style="margin: 2px 0; font-size: 12px;">KvK: 76543210</p>
          <p style="margin: 2px 0; font-size: 12px;">BTW: NL765432109B01</p>
        </div>
      </div>

      <div style="background: #fff5f0; padding: 15px; margin-bottom: 25px; border-left: 4px solid #FF6B35;">
        <h2 style="margin: 0 0 10px 0; font-size: 20px; color: #333;">FACTUUR</h2>
        <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between;">
          <div>
            <p style="margin: 3px 0; font-size: 13px;"><strong>Factuurnr:</strong> ${invoiceNumber}</p>
            <p style="margin: 3px 0; font-size: 13px;"><strong>Factuurdatum:</strong> ${formatDate(date, 'dd-MM-yyyy')}</p>
            <p style="margin: 3px 0; font-size: 13px;"><strong>Vervaldatum:</strong> ${formatDate(paymentDue, 'dd-MM-yyyy')}</p>
          </div>
          <div>
            <p style="margin: 3px 0; font-size: 13px;"><strong>Factuur aan:</strong></p>
            <p style="margin: 3px 0; font-size: 13px;">De Witte &amp; Partners Advocaten</p>
            <p style="margin: 3px 0; font-size: 13px;">t.a.v. de administratie</p>
            <p style="margin: 3px 0; font-size: 13px;">Herengracht 456, 1017 CA Amsterdam</p>
          </div>
        </div>
      </div>

      <div style="margin-bottom: 25px;">
        <p style="margin: 0 0 10px 0; font-size: 14px; font-weight: bold; color: #FF6B35;">Lunchcatering voor vergadering</p>
        <p style="margin: 3px 0; font-size: 13px; color: #666;">Datum levering: ${formatDate(date, 'dd-MM-yyyy')}</p>
        <p style="margin: 3px 0; font-size: 13px; color: #666;">Tijd: 12:00 - 14:00 uur</p>
        <p style="margin: 3px 0; font-size: 13px; color: #666;">Aantal personen: ${CATERING_GUESTS}</p>
      </div>

      ${SMAL_SCHERM}<table class="fb-regels" style="width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 13px;">
        ${renderTableHead('#FF6B35')}
        <tbody>
          ${renderLineRows(doc.lines)}
          ${renderVatRows(vat, 'TE BETALEN', '#FF6B35', '#fff5f0')}
        </tbody>
      </table>

      <div style="background: #e8f5e9; padding: 15px; border-left: 4px solid #4CAF50; margin-bottom: 20px;">
        <p style="margin: 0 0 5px 0; font-size: 13px;"><strong>Betaling binnen 14 dagen</strong></p>
        <p style="margin: 0; font-size: 12px; color: #666;">Graag ${formatCurrency(vat.incl)} uiterlijk ${formatDate(paymentDue, 'dd-MM-yyyy')} overmaken naar IBAN NL34 INGB 0006 5432 10 t.n.v. FreshBites, o.v.v. ${invoiceNumber}.</p>
      </div>

      <div style="text-align: center; padding-top: 20px; border-top: 1px solid #ddd;">
        <p style="margin: 3px 0; font-size: 11px; color: #999;">FreshBites Food Truck | Foodtrucklaan 1, Amsterdam | KvK 76543210 | BTW NL765432109B01</p>
      </div>
    </div>
  `;
};

// ---------------------------------------------------------------------------
// Pool D1: factuur KeukenGigant, friteuse met aanbetaling (incl. 21% BTW)
// ---------------------------------------------------------------------------

export const buildEquipmentInvoice = (vat: VatBreakdown): DocumentData => ({
  vat,
  pricesIncludeVat: false,
  lines: [
    line('Professionele friteuse FR-2000', 1, toCents(vat.excl), {
      detail:
        '• Dubbele bak, 2 × 8 liter<br/>• Energieklasse A++<br/>• Artikelnr: FR2000-PRO<br/>• Inclusief installatie en instructie',
    }),
  ],
});

export const generateEquipmentInvoice = (
  vat: VatBreakdown,
  partial: number,
  date: Date,
  serial: number
): string => {
  const doc = buildEquipmentInvoice(vat);
  const invoiceNumber = `KG-${formatDate(date, 'yyyy')}-${(serial % 10000)
    .toString()
    .padStart(4, '0')}`;

  return `
    <div class="fb-doc" style="font-family: Arial, sans-serif; padding: 40px; max-width: 600px; margin: 0 auto; background: white; border: 1px solid #ddd;">
      <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between; align-items: start; margin-bottom: 30px;">
        <div>
          <h1 style="margin: 0; font-size: 32px; color: #e91e63;">KeukenGigant</h1>
          <p style="margin: 5px 0; font-size: 14px; color: #666;">Professionele Keukenapparatuur</p>
        </div>
        <div class="fb-adres" style="text-align: right;">
          <p style="margin: 2px 0; font-size: 12px;">Ambachtsweg 78</p>
          <p style="margin: 2px 0; font-size: 12px;">3446 GR Woerden</p>
          <p style="margin: 2px 0; font-size: 12px;">Tel: 0348-123456</p>
          <p style="margin: 2px 0; font-size: 12px;">info@keukengigant.nl</p>
        </div>
      </div>

      <div style="background: #fce4ec; padding: 15px; margin-bottom: 25px; border-left: 4px solid #e91e63;">
        <h2 style="margin: 0 0 10px 0; font-size: 20px; color: #333;">FACTUUR</h2>
        <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between;">
          <div>
            <p style="margin: 3px 0; font-size: 13px;"><strong>Factuurnr:</strong> ${invoiceNumber}</p>
            <p style="margin: 3px 0; font-size: 13px;"><strong>Datum:</strong> ${formatDate(date, 'dd-MM-yyyy')}</p>
            <p style="margin: 3px 0; font-size: 13px;"><strong>Klantnr:</strong> FB-001</p>
          </div>
          <div>
            <p style="margin: 3px 0; font-size: 13px;"><strong>KvK:</strong> 55667788</p>
            <p style="margin: 3px 0; font-size: 13px;"><strong>BTW:</strong> NL556677889B01</p>
          </div>
        </div>
      </div>

      <div style="margin-bottom: 25px;">
        <p style="margin: 0 0 5px 0; font-size: 13px; font-weight: bold;">Klant:</p>
        <p style="margin: 3px 0; font-size: 13px;">FreshBites Food Truck</p>
        <p style="margin: 3px 0; font-size: 13px;">Fatima Ahmed</p>
        <p style="margin: 3px 0; font-size: 13px;">Foodtrucklaan 1</p>
        <p style="margin: 3px 0; font-size: 13px;">1234 AB Amsterdam</p>
      </div>

      ${SMAL_SCHERM}<table class="fb-regels" style="width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 13px;">
        ${renderTableHead('#e91e63')}
        <tbody>
          ${renderLineRows(doc.lines)}
          ${renderVatRows(vat, 'TOTAAL FACTUURBEDRAG', '#e91e63', '#fce4ec')}
        </tbody>
      </table>

      <div style="background: #fff9c4; padding: 15px; border-left: 4px solid #fbc02d; margin-bottom: 20px;">
        ${renderPaymentSplit(vat, partial, {
          title: '⚠️ Betalingsregeling',
          total: 'Totaal factuurbedrag:',
          paid: 'Aanbetaling (contant bij aankoop):',
          rest: 'Restbedrag (binnen 30 dagen):',
        })}
        <p style="margin: 10px 0 0 0; font-size: 12px;"><strong>Bankgegevens restbedrag:</strong></p>
        <p style="margin: 3px 0; font-size: 12px;">IBAN: NL98 INGB 0987 6543 21</p>
        <p style="margin: 3px 0; font-size: 12px;">t.n.v. KeukenGigant B.V.</p>
        <p style="margin: 3px 0; font-size: 12px;">o.v.v. ${invoiceNumber}</p>
      </div>

      <div style="background: #e3f2fd; padding: 12px; border-left: 4px solid #2196F3; margin-bottom: 20px;">
        <p style="margin: 0; font-size: 12px;"><strong>📋 Garantie:</strong> 2 jaar volledige fabrieksgarantie</p>
        <p style="margin: 5px 0 0 0; font-size: 12px;"><strong>🚚 Geleverd:</strong> ${formatDate(date, 'dd-MM-yyyy')}</p>
      </div>

      <div style="text-align: center; padding-top: 20px; border-top: 1px solid #ddd;">
        <p style="margin: 3px 0; font-size: 11px; color: #999;">KeukenGigant B.V. | Ambachtsweg 78, Woerden | www.keukengigant.nl</p>
        <p style="margin: 3px 0; font-size: 11px; color: #999;">KvK: 55667788 | BTW: NL556677889B01</p>
      </div>
    </div>
  `;
};

// ---------------------------------------------------------------------------
// Pool D2: reparatiefactuur koeling met deelbetaling (incl. 21% BTW)
// ---------------------------------------------------------------------------

const CALLOUT_CENTS = 3500; // voorrijkosten spoedservice
const HOURLY_RATE_CENTS = 6500; // uurtarief monteur incl. spoedtoeslag

export const buildRepairInvoice = (vat: VatBreakdown): DocumentData => {
  const exclCents = toCents(vat.excl);

  // Uren in halve uren, ongeveer 45% van het bedrag; minimaal 1 uur
  const hours = Math.max(1, Math.floor((exclCents * 0.45) / HOURLY_RATE_CENTS / 0.5) * 0.5);
  const callout = line('Voorrijkosten spoedservice', 1, CALLOUT_CENTS, {
    detail: 'Binnen 4 uur ter plaatse',
  });
  const labour = line('Arbeidsloon monteur', hours, HOURLY_RATE_CENTS, {
    unit: 'uur',
    detail: 'Diagnose + reparatie, incl. spoedtoeslag',
  });

  // De rest gaat naar onderdelen; kleine onderdelen vangt het verschil op
  const partsCents = exclCents - toCents(callout.total) - toCents(labour.total);
  const thermostat = line('Compressor thermostaat', 1, floorTo(partsCents * 0.6, 100), {
    detail: 'Artikelnr: COMP-TH-500',
  });
  const coolant = line('Koelmiddel R134a', 0.5, floorTo((partsCents * 0.25) / 0.5, 100), {
    unit: 'kg',
    detail: 'Bijvullen systeem',
  });
  const smallParts = line(
    'Kleine onderdelen',
    1,
    partsCents - toCents(thermostat.total) - toCents(coolant.total),
    { detail: 'Kabels, bevestigingsmateriaal' }
  );

  return {
    vat,
    pricesIncludeVat: false,
    lines: [callout, labour, thermostat, coolant, smallParts],
  };
};

export const generateRepairInvoice = (vat: VatBreakdown, partial: number, date: Date, serial: number): string => {
  const doc = buildRepairInvoice(vat);
  const invoiceNumber = `REP-${formatDate(date, 'yyyyMM')}-${(serial % 1000)
    .toString()
    .padStart(3, '0')}`;

  return `
    <div class="fb-doc" style="font-family: Arial, sans-serif; padding: 40px; max-width: 600px; margin: 0 auto; background: white; border: 1px solid #ddd;">
      <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between; align-items: start; margin-bottom: 30px;">
        <div>
          <h1 style="margin: 0; font-size: 28px; color: #ff9800;">TechFix Service</h1>
          <p style="margin: 5px 0; font-size: 14px; color: #666;">Spoedreparaties &amp; Onderhoud</p>
        </div>
        <div class="fb-adres" style="text-align: right;">
          <p style="margin: 2px 0; font-size: 12px;">Reparatieweg 23</p>
          <p style="margin: 2px 0; font-size: 12px;">1234 XY Utrecht</p>
          <p style="margin: 2px 0; font-size: 12px;">Tel: 030-7654321</p>
          <p style="margin: 2px 0; font-size: 12px;">service@techfix.nl</p>
        </div>
      </div>

      <div style="background: #fff3e0; padding: 15px; margin-bottom: 25px; border-left: 4px solid #ff9800;">
        <h2 style="margin: 0 0 10px 0; font-size: 20px; color: #333;">REPARATIEFACTUUR</h2>
        <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between;">
          <div>
            <p style="margin: 3px 0; font-size: 13px;"><strong>Factuurnr:</strong> ${invoiceNumber}</p>
            <p style="margin: 3px 0; font-size: 13px;"><strong>Datum:</strong> ${formatDate(date, 'dd-MM-yyyy')}</p>
            <p style="margin: 3px 0; font-size: 13px;"><strong>Monteur:</strong> J. van Berg</p>
          </div>
          <div>
            <p style="margin: 3px 0; font-size: 13px;"><strong>Spoedopdracht</strong></p>
            <p style="margin: 3px 0; font-size: 13px;">⚡ Binnen 4 uur</p>
          </div>
        </div>
      </div>

      <div style="margin-bottom: 25px;">
        <p style="margin: 0 0 5px 0; font-size: 13px; font-weight: bold;">Opdrachtgever:</p>
        <p style="margin: 3px 0; font-size: 13px;">FreshBites Food Truck</p>
        <p style="margin: 3px 0; font-size: 13px;">Locatie: Foodtrucklaan 1, Amsterdam</p>
        <p style="margin: 3px 0; font-size: 13px;">Contact: Chef Mo (06-12345678)</p>
      </div>

      <div style="background: #ffebee; padding: 12px; margin-bottom: 15px; border-left: 4px solid #f44336;">
        <p style="margin: 0 0 5px 0; font-size: 13px; font-weight: bold; color: #c62828;">⚠️ Storingsbeschrijving:</p>
        <p style="margin: 3px 0; font-size: 13px;">Koelinstallatie geeft foutcode E-23, temperatuur loopt op</p>
        <p style="margin: 3px 0; font-size: 13px;">Compressor maakt onregelmatig geluid</p>
      </div>

      ${SMAL_SCHERM}<table class="fb-regels" style="width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 13px;">
        ${renderTableHead('#ff9800')}
        <tbody>
          ${renderLineRows(doc.lines)}
          ${renderVatRows(vat, 'TOTAAL FACTUURBEDRAG', '#ff9800', '#fff3e0')}
        </tbody>
      </table>

      <div style="background: #fff9c4; padding: 15px; border-left: 4px solid #fbc02d; margin-bottom: 20px;">
        ${renderPaymentSplit(vat, partial, {
          title: '💳 Betalingsafspraak',
          total: 'Totaal reparatiekosten:',
          paid: 'Contant betaald bij afronding:',
          rest: 'Restbedrag (binnen 30 dagen):',
        })}
        <p style="margin: 10px 0 0 0; font-size: 12px;"><strong>Bankgegevens restbedrag:</strong></p>
        <p style="margin: 3px 0; font-size: 12px;">IBAN: NL45 ABNA 0567 8901 23</p>
        <p style="margin: 3px 0; font-size: 12px;">t.n.v. TechFix Service B.V.</p>
        <p style="margin: 3px 0; font-size: 12px;">o.v.v. ${invoiceNumber}</p>
      </div>

      <div style="background: #e8f5e9; padding: 12px; border-left: 4px solid #4CAF50; margin-bottom: 20px;">
        <p style="margin: 0; font-size: 12px;"><strong>✓ Reparatie afgerond:</strong> ${formatDate(date, 'dd-MM-yyyy HH:mm')} uur</p>
        <p style="margin: 5px 0 0 0; font-size: 12px;"><strong>✓ Systeem getest:</strong> Functioneert naar behoren</p>
        <p style="margin: 5px 0 0 0; font-size: 12px;"><strong>🛡️ Garantie:</strong> 3 maanden op onderdelen en arbeid</p>
      </div>

      <div style="text-align: center; padding-top: 20px; border-top: 1px solid #ddd;">
        <p style="margin: 3px 0; font-size: 11px; color: #999;">TechFix Service B.V. | Reparatieweg 23, Utrecht | www.techfix.nl</p>
        <p style="margin: 3px 0; font-size: 11px; color: #999;">KvK: 33445566 | BTW: NL334455667B01 | 24/7 Storingsservice: 030-7654321</p>
      </div>
    </div>
  `;
};
