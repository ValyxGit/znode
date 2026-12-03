import { workspaceSeed } from "../shared/workspaceSeedPolicy";
import { useMemo } from "react";
import { useApp } from "../context/AppContext";
import { useTimeZone } from "../context/TimeZoneContext";
import { DEMO_CUSTOMERS } from "../features/customers/fixtures";
import { DEMO_ACTIVITIES } from "../data/mockData";
import { buildSearchDocuments } from "../features/search/documents";
import { searchScenarioDocuments } from "../features/search/fixtures";

/** Index dashboard collections plus the Fynd-only walkthrough scenarios. */
export function useSearchDocuments() {
  const { companyTimeZone } = useTimeZone();
  const {
    activeCustomerId,
    products,
    invoices,
    contracts,
    creditNotes,
    debitNotes,
    receipts,
    billingReports,
    partnerPayments,
    bankTransactions,
    productFeesMap,
  } = useApp();
  return useMemo(
    () => [
      ...buildSearchDocuments({
        timeZone: companyTimeZone,
        customers: workspaceSeed(activeCustomerId, DEMO_CUSTOMERS, []),
        products,
        invoices,
        contracts,
        creditNotes,
        debitNotes,
        receipts,
        billingReports,
        payments: partnerPayments,
        bankTransactions,
        productFeesMap,
        communications: workspaceSeed(activeCustomerId, DEMO_ACTIVITIES, []),
      }),
      ...searchScenarioDocuments(activeCustomerId),
    ],
    [
      activeCustomerId,
      products,
      invoices,
      contracts,
      creditNotes,
      debitNotes,
      receipts,
      billingReports,
      partnerPayments,
      bankTransactions,
      productFeesMap,
      companyTimeZone,
    ],
  );
}
