// ── Types ──────────────────────────────────────────────────────────────────────

/**
 * One address belonging to a customer. A customer can hold many — typically
 * one per state of operation (head office, regional warehouses, store HQs).
 * Each address can carry its own GSTIN.
 */
export interface CustomerAddress {
  id: string;
  /** Short human label e.g. "Head Office", "Mumbai Warehouse". */
  label: string;
  addressLine1: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  gstin?: string;
}

export interface Customer {
  id: string;
  name: string;
  status: 'Prospect' | 'Live' | 'Inactive' | 'Churned';
  gst: string;
  pan: string;
  buyerId: string;
  email?: string;
  phone?: string;
  contacts: number;
  internalStakeholder: string;
  city: string;
  state: string;
  lifetimeInvoiced: number;
  outstanding: number;
  currency: string;
  domain?: string;
  // Optional richer billing-address fields used by invoice creation surfaces.
  // Existing seed entries fall back to formatted city + state when missing.
  addressLine1?: string;
  pincode?: string;
  country?: string;
  /** Customer-level GST treatment (e.g. "Registered Business – Regular"). */
  gstTreatment?: string;
  /** All saved addresses for this customer (head office, branches, warehouses). */
  addresses?: CustomerAddress[];
  /**
   * Optional Chart of Accounts override for AR on journals touching this
   * customer. Falls back to the org-level AR mapping when null. Phase 1 —
   * Double Entry.
   */
  arAccountId?: string;
}
