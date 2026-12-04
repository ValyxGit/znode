export interface Fee {
  id: string;
  name: string;
  description?: string;
  lastModifiedBy?: string;
  lastModified?: string;
  hsnSac?: string;
  taxRates?: { id: string; type: string; rate: string }[];
  /**
   * Tax rate captured per currency (string of percentage, e.g. "18").
   * Persisted from CreateEditFee's per-currency Tax Rate input so the
   * contract detail page can show the correct rate without needing the
   * fee panel state. Mirrors `feeLimitsPerCurrency`'s shape.
   */
  taxRatePerCurrency?: Record<string, string>;
  pricingType: 'Fixed' | 'Variable';
  usageDrivers: string[];
  currency: string;
  status: 'Active' | 'Draft';
  configuredCurrencies?: string[];
  feeLimitsPerCurrency?: Record<
    string,
    {
      enabled: boolean;
      type: 'fixed' | 'variable';
      fixedMin: string;
      fixedMax: string;
      proRata: boolean;
      variableTiers: { id: string; upto: string; min: string; max: string }[];
    }
  >;
  combinationRateCards?: Record<
    string,
    {
      id: string;
      name: string;
      pricingModel: string;
      currency?: string;
      fixedAmount?: string;
      enableProRata?: boolean;
      perUnitPrice?: string;
      tiers?: unknown[];
      minMaxType?: string;
      flatRate?: string;
      perUsagePrice?: string;
    }[]
  >;
  defaultRateCards?: Record<string, string>;
  /**
   * If set, this fee is a dependent fee that is only applied when the
   * referenced parent fee is billed on the same contract.
   */
  parentFeeId?: string;
}
