import { createTdsCase } from "../model/tdsReconciliation";
import { matchingTdsCustomers, type CreditFile, type DeductionFile } from "../model/tdsLiveRecords";
import type { TdsLiveScope } from "../model/tdsLiveContract";
import type { TdsCustomer, TdsDeduction, TdsCredit } from "../model/tdsTypes";

export const SEED_TDS_PORTAL_ACCOUNTS = [
  { id: "finance", label: "Finance team", username: "DEMO1234F", password: "finance-example-2026" },
  { id: "tax", label: "Tax team", username: "DEMO5678T", password: "tax-example-2026" },
];

export const SEED_TDS_CUSTOMERS: TdsCustomer[] = [
  {
    id: "apex",
    name: "Apex Industries",
    tan: "MUMA12345B",
    contacts: [
      {
        id: "priya",
        name: "Priya Rao",
        email: "priya@apex.example",
        role: "Primary billing contact",
      },
      { id: "rohan", name: "Rohan Mehta", email: "rohan@apex.example", role: "Accounts payable" },
    ],
  },
  {
    id: "northstar",
    name: "Northstar",
    tan: "DELN23456C",
    contacts: [
      { id: "meera", name: "Meera Shah", email: "meera@northstar.example", role: "Finance" },
    ],
  },
  {
    id: "meridian",
    name: "Meridian",
    tan: "BLRM34567D",
    contacts: [
      { id: "amit", name: "Amit Verma", email: "amit@meridian.example", role: "Accounts payable" },
    ],
  },
];
export const SEED_TDS_DEDUCTIONS: TdsDeduction[] = [
  {
    id: "tds-981",
    customerId: "apex",
    invoice: "INV-0981",
    payment: "REC-1841",
    date: "2026-07-24",
    paise: 1200000,
  },
  {
    id: "tds-1004",
    customerId: "apex",
    invoice: "INV-1004",
    payment: "REC-1902",
    date: "2026-09-14",
    paise: 600000,
  },
  {
    id: "tds-997",
    customerId: "northstar",
    invoice: "INV-0997",
    payment: "REC-1886",
    date: "2026-08-20",
    paise: 800000,
  },
  {
    id: "tds-1012",
    customerId: "meridian",
    invoice: "INV-1012",
    payment: "REC-1921",
    date: "2026-09-22",
    paise: 1000000,
  },
  {
    id: "tds-1042",
    customerId: "apex",
    invoice: "INV-1042",
    payment: "REC-2014",
    date: "2026-11-10",
    paise: 240000,
  },
];
export const SEED_TDS_CREDITS: TdsCredit[] = [
  { id: "26AS-12", tan: "MUMA12345B", date: "2026-07-24", paise: 1200000, sourceRow: 12 },
  { id: "26AS-18", tan: "BLRM34567D", date: "2026-09-22", paise: 1000000, sourceRow: 18 },
  { id: "26AS-21", tan: "MUMA12345B", date: "2026-11-10", paise: 240000, sourceRow: 21 },
  { id: "26AS-19", tan: "CHNX45678E", date: "2026-09-26", paise: 300000, sourceRow: 19 },
];

export const SEED_TDS_DATA = {
  customers: SEED_TDS_CUSTOMERS,
  deductions: SEED_TDS_DEDUCTIONS,
  credits: SEED_TDS_CREDITS,
};
export const INITIAL_TDS_CASE = createTdsCase(SEED_TDS_CUSTOMERS);

const pumaDemoCustomer: TdsCustomer = {
  id: "c1",
  name: "Puma Sports India Pvt Ltd",
  tan: "DEMO00001A",
  contacts: [],
};

const octoberDeductions: DeductionFile = {
  name: "Valyx deduction records",
  customers: [
    pumaDemoCustomer,
    { id: "c2", name: "Adidas India Marketing Pvt Ltd", tan: "DEMO00002B", contacts: [] },
    { id: "c3", name: "H&M Hennes & Mauritz India", tan: "DEMO00003C", contacts: [] },
  ],
  deductions: [
    {
      id: "puma-demo-01",
      customerId: pumaDemoCustomer.id,
      invoice: "DEMO-INV-01",
      payment: "DEMO-REC-01",
      date: "2026-10-09",
      paise: 1200000,
      sourceRow: 2,
    },
    {
      id: "puma-demo-02",
      customerId: pumaDemoCustomer.id,
      invoice: "DEMO-INV-02",
      payment: "DEMO-REC-02",
      date: "2026-10-22",
      paise: 600000,
      sourceRow: 3,
    },
    {
      id: "adidas-demo-01",
      customerId: "c2",
      invoice: "DEMO-INV-03",
      payment: "DEMO-REC-03",
      date: "2026-10-14",
      paise: 950000,
      sourceRow: 4,
    },
    {
      id: "hm-demo-01",
      customerId: "c3",
      invoice: "DEMO-INV-04",
      payment: "DEMO-REC-04",
      date: "2026-10-18",
      paise: 800000,
      sourceRow: 5,
    },
  ],
};

const octoberCredits: TdsCredit[] = [
  {
    id: "26AS-DEMO-01",
    tan: pumaDemoCustomer.tan,
    date: "2026-10-09",
    paise: 1200000,
    sourceRow: 2,
  },
  { id: "26AS-DEMO-02", tan: "DEMO00002B", date: "2026-10-14", paise: 500000, sourceRow: 3 },
  { id: "26AS-DEMO-03", tan: "DEMO00003C", date: "2026-10-18", paise: 800000, sourceRow: 4 },
];

type WorkspaceCustomer = { id: string; name: string };

function octoberPreviewCustomers(scope: TdsLiveScope, workspace: readonly WorkspaceCustomer[]) {
  if (scope.start < "2026-10-01" || scope.end > "2026-10-31") return [];
  const customers = octoberDeductions.customers.filter((customer) =>
    workspace.some(({ id, name }) => id === customer.id && name === customer.name),
  );
  if (scope.customers === "all") return customers;
  const matches = scope.customers.map((name) => matchingTdsCustomers(customers, name));
  return matches.every((rows) => rows.length === 1) ? matches.map(([customer]) => customer) : [];
}

export function getPreviewTdsCredits(scope: TdsLiveScope, workspace: readonly WorkspaceCustomer[]) {
  const customers = octoberPreviewCustomers(scope, workspace);
  return customers.length
    ? octoberCredits.filter((credit) => customers.some(({ tan }) => tan === credit.tan))
    : undefined;
}

export function getPreviewTdsDeductions(
  scope: TdsLiveScope,
  workspace: readonly WorkspaceCustomer[],
  statement: CreditFile | undefined,
) {
  const customers = octoberPreviewCustomers(scope, workspace);
  if (statement?.credits.some((credit) => customers.some(({ tan }) => tan === credit.tan))) {
    return {
      ...octoberDeductions,
      customers,
      deductions: octoberDeductions.deductions.filter(({ customerId }) =>
        customers.some(({ id }) => id === customerId),
      ),
    };
  }
}
