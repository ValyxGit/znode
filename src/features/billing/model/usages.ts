export interface Usage {
  id: string;
  date: string;
  reference: string;
  scopeId: string;
  product: string;
  customer: string;
  // Dynamic usage driver columns
  [key: string]: string | number;
}
