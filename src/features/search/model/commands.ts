import type { Screen } from "@/types/navigation";
import type { SearchDocument } from "../engine";

export interface SearchCommand {
  document: SearchDocument;
  screen?: Screen;
  action?:
    | "create-invoice"
    | "create-proforma"
    | "create-product"
    | "create-fee"
    | "add-usage"
    | "create-customer"
    | "create-contract"
    | "create-workflow"
    | "create-debit-note";
}

function page(
  screen: Screen,
  title: string,
  subtitle: string,
  keywords: string[] = [],
): SearchCommand {
  return {
    screen,
    document: {
      id: `page:${screen}`,
      recordId: screen,
      kind: "page",
      title,
      subtitle,
      identifiers: [],
      keywords,
    },
  };
}

function action(
  name: NonNullable<SearchCommand["action"]>,
  title: string,
  subtitle: string,
  keywords: string[],
): SearchCommand {
  return {
    action: name,
    document: {
      id: `action:${name}`,
      recordId: name,
      kind: "action",
      title,
      subtitle,
      identifiers: [],
      keywords,
    },
  };
}

/** Serializable entry points. Selection and form-discard handling belong to the shell. */
export const SEARCH_COMMANDS: SearchCommand[] = [
  page("overview", "Overview", "Dashboard", ["home", "dashboard"]),
  page("plan", "Plan", "Workspace subscription"),
  page("settings-user", "Profile", "Your user settings", ["profile settings", "personal"]),
  page("settings-currency", "Currencies", "Settings", ["currency", "exchange rates"]),
  page("credit-terms", "Credit Terms", "Customers"),
  page("segments", "Segments", "Customers"),
  page("email-templates", "Email Templates", "Templates"),
  page("whatsapp-templates", "WhatsApp Templates", "Templates"),
  page("chart-of-accounts", "Chart of Accounts", "Accounting", ["coa"]),
  page("role-mappings", "Role Mappings", "Accounting"),
  page("transaction-locking", "Transaction Locking", "Accounting"),
  page("customers", "Customers", "Directory", ["clients", "accounts"]),
  page("contracts", "Contracts", "Billing", ["agreements", "subscriptions"]),
  page("invoices", "Invoices", "Sales"),
  page("credit-notes", "Credit Notes", "Sales"),
  page("debit-notes", "Debit Notes", "Sales"),
  page("receipts", "Receipts", "Sales"),
  page("products-list", "Products", "Billing"),
  page("fees-landing", "Fees", "Billing"),
  page("usages-list", "Usages", "Billing"),
  page("billing-reports", "Billing Reports", "Billing", ["billing", "reports", "approval"]),
  page("cashflow-summary", "Cashflow", "Cashflow summary", ["cash flow", "collections"]),
  page("bank-transactions", "Bank Transactions", "Cashflow", ["bank", "reconciliation"]),
  page("payments", "Payments", "Cashflow"),
  page("available-to-post", "Available to Post", "Postings"),
  page("posted", "Posted", "Postings"),
  page("ledger", "Ledger", "Postings"),
  page("write-offs", "Write-offs", "Postings"),
  page("workflows", "Workflows", "Automation", ["automation", "rules"]),
  page("activity", "Activity", "Emails & actions"),
  page("tickets", "Tickets", "Customer support", ["support", "issues"]),
  page("integration", "Integrations", "Connected applications", ["integrations", "connections"]),
  page("settings", "Settings", "Settings", ["preferences", "configuration", "workspace"]),
  page("settings-company", "Company", "Settings", [
    "settings",
    "org",
    "organisation",
    "organization",
  ]),
  page("settings-sales", "Sales Settings", "Settings", ["settings", "payment terms", "currency"]),
  page("settings-taxes-tds", "Taxes & TDS", "Settings", ["settings", "tax", "tds", "gst"]),
  page("settings-e-invoicing", "e-Invoicing & Digital Sig.", "Settings", [
    "settings",
    "einvoice",
    "e-invoice",
    "irn",
    "digital signature",
    "dsc",
  ]),
  page("settings-custom-fields", "Custom Fields", "Settings", ["settings", "fields", "attributes"]),
  page("settings-customers", "Customer Settings", "Settings", ["settings", "clients", "buyer"]),
  page("settings-appearance", "Appearance", "Settings", [
    "settings",
    "theme",
    "dark mode",
    "light",
    "colors",
  ]),
  action("create-customer", "Create Customer", "New customer", ["client", "customers"]),
  action("create-contract", "Create Contract", "New billing contract", ["agreement", "contracts"]),
  action("create-workflow", "Create Workflow", "New automation workflow", [
    "automation",
    "workflows",
  ]),
  action("create-debit-note", "Create Debit Note", "New debit note", ["debit notes"]),
  action("create-invoice", "Create Invoice", "New sales invoice", ["new", "add", "invoice"]),
  action("create-proforma", "Create Proforma Invoice", "New proforma", ["new", "add", "proforma"]),
  action("create-product", "Create Product", "New billing product", ["new", "add", "product"]),
  action("create-fee", "Create Fee", "New product fee", ["new", "add", "fee"]),
  action("add-usage", "Add Usage", "Record usage data", ["new", "add", "usage", "record"]),
];

/** Explicit navigation language scopes commands without guessing at record identifiers. */
export function getSearchIntent(query: string) {
  let text = query.trimStart();
  let mode: "commands" | "page" | "action" | undefined;
  if (text.startsWith(">")) {
    mode = "commands";
    text = text.slice(1).trimStart();
  }
  const jump = text.match(/^(?:go to|jump to|open)(?:\s+|$)/i);
  const create = text.match(/^(?:create|new|add)(?:\s+|$)/i);
  if (jump) {
    mode = "page";
    text = text.slice(jump[0].length);
  } else if (create) {
    mode = "action";
    text = text.slice(create[0].length);
  }
  return { mode, text };
}
