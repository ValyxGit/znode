import type { Screen } from "@/types/navigation";
import { SEARCH_KIND_LABELS, type SearchScope } from "../engine";

const SCREEN_SCOPES: Partial<Record<Screen, SearchScope>> = {
  invoices: "invoice",
  "invoice-detail": "invoice",
  "create-invoice": "invoice",
  "edit-invoice": "invoice",
  customers: "customer",
  "customer-detail": "customer",
  contracts: "contract",
  "contract-detail": "contract",
  "contract-summary": "contract",
  "credit-notes": "credit-note",
  "credit-note-detail": "credit-note",
  "debit-notes": "debit-note",
  "debit-note-detail": "debit-note",
  "create-debit-note": "debit-note",
  "edit-debit-note": "debit-note",
  receipts: "receipt",
  "receipt-detail": "receipt",
  "products-list": "product",
  "product-detail": "product",
  "create-product": "product",
  "edit-product": "product",
};

export function getPageSearchScope(screen: Screen): SearchScope {
  return SCREEN_SCOPES[screen] ?? "all";
}

export function getSearchPlaceholder(scope: SearchScope) {
  return scope === "all"
    ? "Search records, go to a page, or create…"
    : `Search ${SEARCH_KIND_LABELS[scope].toLowerCase()} by name or number…`;
}

const SUGGESTIONS: Partial<Record<SearchScope, string[]>> = {
  invoice: [
    "action:create-invoice",
    "action:create-proforma",
    "page:invoices",
    "page:billing-reports",
  ],
  customer: ["action:create-customer", "page:customers", "page:segments"],
  contract: ["action:create-contract", "page:contracts", "page:billing-reports"],
  "credit-note": ["page:credit-notes", "page:invoices"],
  "debit-note": ["action:create-debit-note", "page:debit-notes", "page:invoices"],
  receipt: ["page:receipts", "page:bank-transactions", "page:invoices"],
  product: ["action:create-product", "page:products-list", "page:fees-landing", "page:usages-list"],
};

export function getContextSuggestions(scope: SearchScope): string[] {
  return (
    SUGGESTIONS[scope] ?? [
      "page:customers",
      "page:invoices",
      "page:contracts",
      "page:products-list",
    ]
  );
}
