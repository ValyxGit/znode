/** Host-hydrated customer row shape for scope blocks and Storybook (subset of valyx-dashboard). */

export interface CustomerAddress {
  id: string;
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
  addressLine1?: string;
  pincode?: string;
  country?: string;
  gstTreatment?: string;
  addresses?: CustomerAddress[];
  arAccountId?: string;
}
