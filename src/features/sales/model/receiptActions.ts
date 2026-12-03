import type { Receipt } from "./receipts";

export type ReceiptEdit = Pick<Receipt, "customerName" | "notes" | "reference" | "amount"> &
  Partial<Pick<Receipt, "modeOfPayment" | "bank">>;
export type ReceiptOverride = Partial<ReceiptEdit> & { status?: "Void"; attachmentCount?: number };

export type ReceiptEditResult =
  | { ok: true }
  | { ok: false; reason: "invalid" }
  | { ok: false; reason: "below-posted"; postedAmount: number };

export function receiptAmountBelowPosted(receipt: Receipt, amount: number): number | undefined {
  const postedAmount = receipt.postedAmount;
  return postedAmount !== undefined && amount < postedAmount ? postedAmount : undefined;
}

export function receiptActionPolicy(receipt: Receipt, bankDerived: boolean) {
  const canEdit = receipt.status !== "Void";
  const canDelete = receipt.status === "Draft";
  const canEditUnappliedDetails =
    canEdit &&
    ["Draft", "Unposted", "Unapplied"].includes(receipt.status) &&
    receipt.applicationState !== "applied" &&
    (receipt.postedAmount ?? 0) === 0;
  const canEditPayment = canEditUnappliedDetails && !bankDerived && receipt.source === "Manual";
  return {
    canEdit,
    canDelete,
    canVoid: canEdit && !canDelete,
    canEditCustomer: canEditUnappliedDetails,
    canEditPayment,
    canEditPaymentType: canEditPayment || (canEdit && bankDerived),
    canEditAmount:
      canEdit &&
      !bankDerived &&
      ((canEditUnappliedDetails && receipt.source === "Manual") ||
        (receipt.postedAmount !== undefined && receipt.postedAmount > 0)),
  };
}

export function buildReceiptEdit(
  receipt: Receipt,
  values: ReceiptEdit,
  bankDerived: boolean,
): ReceiptOverride | null {
  const policy = receiptActionPolicy(receipt, bankDerived);
  if (!policy.canEdit) return null;

  const edit: ReceiptOverride = { notes: values.notes.trim() };
  if (policy.canEditCustomer) edit.customerName = values.customerName.trim();
  if (policy.canEditAmount) {
    if (
      !Number.isFinite(values.amount) ||
      values.amount <= 0 ||
      receiptAmountBelowPosted(receipt, values.amount) !== undefined
    )
      return null;
    edit.amount = values.amount;
  }
  if (policy.canEditPayment) {
    if (!values.reference.trim()) return null;
    edit.reference = values.reference.trim();
  }
  if (policy.canEditPaymentType) {
    const mode = values.modeOfPayment ?? receipt.modeOfPayment;
    const modeChanged = mode !== receipt.modeOfPayment;
    if (modeChanged) edit.modeOfPayment = mode;
    if (mode === "Cash") {
      if (policy.canEditPayment && modeChanged) edit.bank = "—";
    } else {
      const bank = values.bank?.trim();
      if (policy.canEditPayment && modeChanged && (!bank || bank === "—")) return null;
      if (bank && bank !== "—" && bank !== receipt.bank) edit.bank = bank;
    }
  }
  return edit;
}
