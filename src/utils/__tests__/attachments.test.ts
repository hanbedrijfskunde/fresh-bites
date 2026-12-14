import { describe, expect, it } from 'vitest';
import { TRANSACTION_POOLS } from '@/data/transaction-pools';
import { calculateVat } from '@/utils/vat';
import { DOCUMENT_FOR_TEMPLATE, documentSerial, renderDocument } from '@/utils/attachments';

const DATE = new Date('2026-12-11T10:30:00');

describe('attachments', () => {
  it('renders the same HTML twice for the same serial', () => {
    const vat = calculateVat(400, 9, 'excl');
    expect(renderDocument('supplierInvoice', vat, DATE, 42)).toBe(renderDocument('supplierInvoice', vat, DATE, 42));
  });

  it('documentSerial is stable per key', () => {
    expect(documentSerial('o4_inkoop_op_rekening')).toBe(documentSerial('o4_inkoop_op_rekening'));
  });

  it('knows a document for every template with an html attachment', () => {
    for (const t of TRANSACTION_POOLS.flatMap((p) => p.templates).filter((t) => t.attachment?.type === 'html'))
      expect(DOCUMENT_FOR_TEMPLATE[t.id], t.id).toBeDefined();
  });

  it('throws for split invoices without partial', () => {
    const vat = calculateVat(900, 21, 'incl');
    expect(() => renderDocument('equipmentInvoice', vat, DATE, 1)).toThrow();
    expect(() => renderDocument('repairInvoice', vat, DATE, 1)).toThrow();
  });
});
