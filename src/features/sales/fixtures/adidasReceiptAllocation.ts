import type { Receipt } from '../model/receipts';

export const ADIDAS_LEDGER_ACCOUNT = '2200 · Unearned Revenue';

export function isAdidasLedgerDemo(workspaceId: string | null | undefined, receipt: Receipt) {
  return (
    workspaceId === 'fynd' &&
    receipt.id === 'REC-1041' &&
    ['Uncleared', 'Posted'].includes(receipt.status) &&
    (receipt.postedAmount ?? 0) === 0
  );
}
