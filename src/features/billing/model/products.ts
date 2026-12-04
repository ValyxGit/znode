export interface Product {
  id: string;
  name: string;
  code: string;
  description: string;
  hsn: string;
  attributesCount: number;
  usageDriversCount: number;
  feesCount: number;
  status: 'Active' | 'Draft' | 'Archived';
  billingType?: 'fixed' | 'usage';
  pricingVariation?: 'same' | 'varies';
  lastModifiedBy?: string;
  lastModifiedAt?: string;
  customFieldValues?: Record<string, unknown>;
  /**
   * Optional Chart of Accounts override for SALES_REVENUE on lines that
   * reference this product. Falls back to the org-level SALES_REVENUE
   * mapping when null. Phase 1 — Double Entry.
   */
  revenueAccountId?: string;
}
