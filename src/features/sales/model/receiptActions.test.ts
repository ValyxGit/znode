import { describe, expect, it } from 'vitest';
import type { Receipt } from './receipts';
import { buildReceiptEdit, receiptActionPolicy } from './receiptActions';

const receipt: Receipt = {
  id: 'REC-1',
  transactionDate: '24 Apr 2026',
  modeOfPayment: 'Bank Transfer',
  source: 'Manual',
  reference: 'Original',
  amount: 100,
  status: 'Unposted',
  currency: 'INR',
  customerName: 'Original customer',
  bank: 'Bank account',
  notes: '',
};

const edit = { amount: 200, reference: 'New reference', customerName: 'Acme', notes: ' Updated ' };

describe('receipt actions', () => {
  it('preserves the bank amount and reference while allowing edits to customer and notes', () => {
    expect(buildReceiptEdit({ ...receipt, source: 'Auto' }, edit, true)).toEqual({
      customerName: 'Acme',
      notes: 'Updated',
    });
    expect(receiptActionPolicy(receipt, true).canVoid).toBe(true);
  });

  it('validates payment edits on an unapplied manual receipt', () => {
    expect(buildReceiptEdit(receipt, edit, false)).toEqual({ ...edit, notes: 'Updated' });
    expect(buildReceiptEdit(receipt, { ...edit, amount: 0 }, false)).toBeNull();
  });

  it('clears the bank for cash and requires a bank when switching away from cash', () => {
    expect(buildReceiptEdit(receipt, { ...edit, modeOfPayment: 'Cash' }, false)).toMatchObject({
      modeOfPayment: 'Cash',
      bank: '—',
    });
    const cashReceipt: Receipt = { ...receipt, modeOfPayment: 'Cash', bank: '—' };
    expect(buildReceiptEdit(cashReceipt, { ...edit, modeOfPayment: 'Cheque' }, false)).toBeNull();
    expect(buildReceiptEdit(cashReceipt, { ...edit, modeOfPayment: 'Cheque', bank: ' Bank A ' }, false)).toMatchObject({
      modeOfPayment: 'Cheque',
      bank: 'Bank A',
    });
  });

  it('lets bank-derived receipts change payment type without changing the original credit details', () => {
    expect(
      buildReceiptEdit(
        { ...receipt, source: 'Auto' },
        { ...edit, modeOfPayment: 'Cash', bank: 'Different bank' },
        true,
      ),
    ).toEqual({ customerName: 'Acme', notes: 'Updated', modeOfPayment: 'Cash' });
  });

  it('saves the selected bank on a bank-derived receipt without changing its amount or reference', () => {
    expect(buildReceiptEdit({ ...receipt, source: 'Auto' }, { ...edit, bank: 'Configured bank' }, true)).toEqual({
      customerName: 'Acme',
      notes: 'Updated',
      bank: 'Configured bank',
    });
  });

  it('only allows deleting drafts and does not allow voiding them', () => {
    expect(receiptActionPolicy({ ...receipt, status: 'Draft' }, false)).toMatchObject({
      canDelete: true,
      canVoid: false,
    });
  });

  it.each(['Unposted', 'Partially Posted', 'Posted'] as const)(
    'allows voiding but not deleting an active %s receipt',
    (status) => {
      expect(receiptActionPolicy({ ...receipt, status, postedAmount: 50 }, true)).toMatchObject({
        canDelete: false,
        canVoid: true,
      });
    },
  );

  it('keeps notes editable without unlocking other details after application', () => {
    const applied = { ...receipt, status: 'Partially Posted' } as const;
    expect(buildReceiptEdit(applied, edit, false)).toEqual({ notes: 'Updated' });
    expect(buildReceiptEdit({ ...receipt, applicationState: 'applied' }, edit, false)).toEqual({
      notes: 'Updated',
    });
  });

  it('blocks reductions below the actual posted amount and allows saving the exact floor', () => {
    const partial: Receipt = {
      ...receipt,
      status: 'Partially Posted',
      source: 'Auto',
      amount: 40000,
      postedAmount: 20000,
    };
    expect(buildReceiptEdit(partial, { ...edit, amount: 19999.99 }, false)).toBeNull();
    expect(buildReceiptEdit(partial, { ...edit, amount: 20000 }, false)).toEqual({
      amount: 20000,
      notes: 'Updated',
    });
  });

  it('rejects further edits and voiding on a voided receipt', () => {
    const voided = { ...receipt, status: 'Void' } as const;
    expect(receiptActionPolicy(voided, false)).toMatchObject({ canDelete: false, canVoid: false });
    expect(buildReceiptEdit(voided, edit, false)).toBeNull();
  });
});
