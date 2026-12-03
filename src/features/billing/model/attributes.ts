export interface ProductAttribute {
  id: string;
  displayName: string;
  apiName: string;
  description: string;
  designation: "usage_driver" | "rate_card";
  unit?: string;
  values?: string[];
  valueGroups?: { id: string; name: string; values: string[] }[];
  inUse?: boolean;
}
