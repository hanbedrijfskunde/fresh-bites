import seedrandom from 'seedrandom';
import type { VatBreakdown } from './vat';
import {
  generateCashSaleReceipt,
  generateCateringInvoice,
  generateEquipmentInvoice,
  generateRepairInvoice,
  generateSoftwareInvoice,
  generateSupplierInvoice,
  generateWholesaleReceipt,
} from './receiptGenerator';

export type DocumentKind =
  | 'wholesaleReceipt'
  | 'supplierInvoice'
  | 'cateringInvoice'
  | 'cashSaleReceipt'
  | 'softwareInvoice'
  | 'equipmentInvoice'
  | 'repairInvoice';

/** Welk document hoort bij welke template. */
export const DOCUMENT_FOR_TEMPLATE: Record<string, DocumentKind> = {
  a1_voorraad_contant: 'wholesaleReceipt',
  a2_voorraad_rekening: 'supplierInvoice',
  b1_verkoop_factuur: 'cateringInvoice',
  b2_verkoop_contant: 'cashSaleReceipt',
  c3_software: 'softwareInvoice',
  d1_inventaris_split: 'equipmentInvoice',
  d2_reparatie_split: 'repairInvoice',
};

/** Throws for equipmentInvoice and repairInvoice without `partial`. */
export function renderDocument(
  kind: DocumentKind,
  vat: VatBreakdown,
  date: Date,
  serial: number,
  partial?: number
): string {
  switch (kind) {
    case 'wholesaleReceipt':
      return generateWholesaleReceipt(vat, date, serial);
    case 'supplierInvoice':
      return generateSupplierInvoice(vat, date, serial);
    case 'cateringInvoice':
      return generateCateringInvoice(vat, date, serial);
    case 'cashSaleReceipt':
      return generateCashSaleReceipt(vat, date, serial);
    case 'softwareInvoice':
      return generateSoftwareInvoice(vat, date, serial);
    case 'equipmentInvoice':
      return generateEquipmentInvoice(vat, requirePartial(kind, partial), date, serial);
    case 'repairInvoice':
      return generateRepairInvoice(vat, requirePartial(kind, partial), date, serial);
  }
}

function requirePartial(kind: DocumentKind, partial: number | undefined): number {
  if (partial === undefined) throw new Error(`${kind} heeft een deelbetaling (partial) nodig`);
  return partial;
}

/** Math.floor(seedrandom(key)() * 100_000): stable per key, independent of the generator's RNG. */
export function documentSerial(key: string): number {
  return Math.floor(seedrandom(key)() * 100_000);
}
