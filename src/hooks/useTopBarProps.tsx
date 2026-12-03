import { IntegrationFailureNotificationsButton } from "../components/settings/IntegrationFailureNotificationsButton";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Activity01Icon,
  ArrowDown01Icon,
  BankIcon,
  BookOpen01Icon,
  Calculator01Icon,
  CloudUploadIcon,
  Copy01Icon,
  Copy02Icon,
  Tag01Icon,
  FileMinusIcon,
  FilePlusIcon,
  FileSpreadsheetIcon,
  FileXIcon,
  HashtagIcon,
  HierarchySquare01Icon,
  Invoice01Icon,
  LicenseIcon,
  Mail01Icon,
  Money02Icon,
  MoneyExchange02Icon,
  Download01Icon,
  Note01Icon,
  PlusSignIcon,
  PrinterIcon,
  PuzzleIcon,
  ReceiptIndianRupeeIcon,
  Settings01Icon,
  ShoppingCart01Icon,
  TaskDone01Icon,
  TaskDone02Icon,
  Ticket01Icon,
  UserGroupIcon,
  UserMultiple02Icon,
} from "@hugeicons-pro/core-stroke-standard";

import { Button } from "../components/ui/button";
import { Tooltip, TooltipTrigger, TooltipContent } from "../components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";

import { toast } from "sonner";

import { useApp } from "../context/AppContext";
import { useSound } from "../context/SoundContext";
import type { Contract, ContractFee } from "../features/contracts/index";
import { nextContractNumber } from "../components/customers/CreateContractPanel";
import { CreateInvoiceButton } from "../components/sales/CreateInvoiceButton";
import { InvoiceFormTopBarActions } from "../components/sales/InvoiceFormTopBarActions";
import {
  InvoicePagerActions,
  CreditNotePagerActions,
  DebitNotePagerActions,
  PostingReceiptStatsHeader,
  ReceiptPagerActions,
} from "../components/sales/InvoicePagerActions";
import { CreateDebitNoteButton } from "../components/sales/CreateDebitNoteButton";
import { DebitNoteFormTopBarActions } from "../components/sales/DebitNoteFormTopBarActions";
import {
  CreateCreditNoteButton,
  CreateCustomerButton,
  CreateFeeButton,
  CreateReceiptButton,
} from "../components/shell/TopBarCTAs";
import { UsageHeaderActions } from "../components/billing/UsageHeaderActions";
import { formatCurrency } from "../lib/format";
import type { BreadcrumbItem } from "../components/shell/TopBar";

import { TopIcon } from "../components/shell/TopIcon";

/**
 * Maps the active screen to TopBar props (title, breadcrumbs, icon,
 * right-side actions). Centralizes the "what should the topbar show right
 * now?" decision so it can't drift across pages.
 */
export function useTopBarProps() {
  const {
    currentScreen,
    activityExportApi,
    goBack,
    guardedGoBack,
    navigateTo,
    selectedInvoice,
    selectedCreditNote,
    selectedPostingReceipt,
    selectedReceipt,
    receipts,
    selectedCustomer,
    setSelectedCustomer,
    viewingAttribute,
    productName,
    editingProductFeeId,
    productFeesMap,
    selectedProductId,
    setSidebarCreateProductOpen,
    setCreateInvoiceType,
    setSelectedInvoice,
    invoiceFailuresViewOpen,
    setInvoiceFailuresViewOpen,
    setSelectedCreditNote,
    setSelectedPostingReceipt,
    setSelectedActivity,
    settingsEInvoicingDirty,
    setSettingsEInvoicingDirty,
    settingsEInvoicingSubTab,
    settingsCustomersDirty,
    setSettingsCustomersDirty,
    settingsSalesDirty,
    setSettingsSalesDirty: setSettingsSalesDirtyTopBar,
    settingsCompanyDirty,
    setSettingsCompanyDirty,
    settingsCurrencyDirty,
    setSettingsCurrencyDirty,
    settingsCurrencyEditing,
    settingsAppearanceApi,
    settingsCurrencySave,
    settingsCurrencyCancel,
    setTicketsCreatePanelOpen,
    setContractsCreatePanelOpen,
    setEmailTemplateCreateOpen,
    currentTicket,
    setCurrentTicket,
    selectedContract,
    setSelectedContract,
    contracts,
    billingReports,
    selectedBillingReportId,
    setSelectedBillingReportId,
    setContracts,
    screenHistory,
    handleStartContract,
    invoiceFormApi,
    invoices,
    selectedDebitNote,
    setSelectedDebitNote,
    debitNoteFormApi,
    debitNotes,
    companyProfileDraft,
    defaultBankAccountIdDraft,
    setDefaultBankAccountIdDraft,
    setDefaultBankAccountId,
    setCompanyProfile,
    setCompanyProfileDraft,
    editingActiveContractId,
    setEditingActiveContractId,
    appendContractActivity,
    setEditingAccountId,
    setAccountCreatePanelOpen,
    selectedAccountId,
    chartOfAccounts,
    openingBalancesApi,
    aiPostingSettings,
  } = useApp();
  const { play } = useSound();

  /** Match the same numbering scheme used by ScreenRenderer's create-invoice handler */
  const nextInvoiceNumber = `INV-${String(invoices.length + 1).padStart(4, "0")}`;
  const nextDebitNoteNumber = `DN-${String(debitNotes.length + 1).padStart(4, "0")}`;

  const [magicEmailCopied, setMagicEmailCopied] = useState(false);
  const copyMagicEmail = async () => {
    try {
      await navigator.clipboard.writeText(aiPostingSettings.magicEmail);
      play("copy");
      setMagicEmailCopied(true);
      setTimeout(() => setMagicEmailCopied(false), 1200);
    } catch {
      toast.error("Couldn't copy — please select and copy manually");
    }
  };

  switch (currentScreen) {
    case "products-list":
      return {
        title: "Products",
        icon: <TopIcon icon={ShoppingCart01Icon} />,
        rightActions: (
          <Button
            onClick={() => setSidebarCreateProductOpen(true)}
            variant="primary"
          >
            <HugeiconsIcon icon={PlusSignIcon} size={16} />
            Create Product
          </Button>
        ),
      };
    case "create-product":
      return {
        title: "Create Product",
        breadcrumbs: ["Billing: Products", "Create Product"],
        onBack: () => navigateTo("products-list"),
      };
    case "edit-product":
      return {
        title: "Edit Product",
        breadcrumbs: ["Billing: Products", productName, "Edit"],
        onBack: () => navigateTo("product-detail"),
      };
    case "product-detail":
      return {
        title: productName,
        breadcrumbs: ["Products", productName],
        onBack: () => navigateTo("products-list"),
      };
    case "view-attribute":
      return {
        title: viewingAttribute?.displayName || "Attribute Detail",
        breadcrumbs: [
          "Billing: Products",
          productName,
          viewingAttribute?.displayName || "Attribute",
        ],
        onBack: goBack,
      };
    case "fees-landing":
      return {
        title: "Fees",
        icon: <TopIcon icon={Tag01Icon} />,
        rightActions: <CreateFeeButton />,
      };
    case "create-fee":
    case "create-product-fee":
      return { title: "Create Fee", breadcrumbs: ["Fees", "Create Fee"], onBack: guardedGoBack };
    case "edit-fee": {
      const editingFee =
        selectedProductId && editingProductFeeId
          ? (productFeesMap[selectedProductId] || []).find((f) => f.id === editingProductFeeId)
          : null;
      const name = editingFee?.name || "Edit Fee";
      // If the user navigated here from the contract Add Fees flow, surface
      // the contract context in the breadcrumb so they don't lose orientation.
      const cameFromContract =
        screenHistory[screenHistory.length - 1] === "contract-detail" && !!selectedContract;
      const breadcrumbs = cameFromContract
        ? [
            { label: "Contracts", onClick: () => navigateTo("contracts") },
            { label: selectedContract!.contractNumber, onClick: guardedGoBack },
            name,
          ]
        : ["Fees", name];
      return { title: name, breadcrumbs, onBack: guardedGoBack };
    }
    case "usages-list":
      return {
        title: "Usages",
        hideBorder: true,
        icon: <TopIcon icon={Activity01Icon} />,
        rightActions: <UsageHeaderActions />,
      };
    case "add-usage":
      return { title: "Add Usage", breadcrumbs: ["Billing: Usages", "Add Usage"], onBack: goBack };
    case "billing-reports":
      return {
        title: "Billing Reports",
        icon: <TopIcon icon={Invoice01Icon} />,
        hidden: true,
      };
    case "billing-report-detail": {
      const report = billingReports.find((item) => item.id === selectedBillingReportId);
      if (!report) {
        return {
          title: "Billing Report",
          breadcrumbs: ["Billing Reports", "Billing Report"],
          onBack: goBack,
        };
      }

      const breadcrumbs: BreadcrumbItem[] = [
        {
          label: "Billing Reports",
          onClick: () => navigateTo("billing-reports"),
        },
        report.billId,
      ];
      return {
        title: report.billId,
        breadcrumbs,
        onBack: () => {
          setSelectedBillingReportId(null);
          goBack();
        },
      };
    }
    case "contracts":
      return {
        title: "Contracts",
        hideBorder: true,
        icon: <TopIcon icon={Note01Icon} />,
        rightActions: (
          <Button
            onClick={() => setContractsCreatePanelOpen(true)}
            variant="primary"
          >
            <HugeiconsIcon icon={PlusSignIcon} size={16} />
            Create Contract
          </Button>
        ),
      };
    case "contract-summary": {
      const cnLabel = selectedContract?.contractNumber ?? "Contract Detail";
      const handleEmail = () => {
        if (!selectedContract) return;
        const subject = encodeURIComponent(`${selectedContract.contractNumber} — Contract Summary`);
        const body = encodeURIComponent(
          `Hi ${selectedContract.customerName},\n\nPlease find the contract summary for ${selectedContract.contractNumber}.\n\nThanks`,
        );
        window.location.href = `mailto:?subject=${subject}&body=${body}`;
      };
      return {
        title: "Contract Summary",
        breadcrumbs: [
          { label: "Contracts", onClick: () => navigateTo("contracts") },
          { label: cnLabel, onClick: goBack },
          "Summary",
        ],
        onBack: goBack,
        rightActions: (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              onClick={handleEmail}
              variant="secondary"
            >
              <HugeiconsIcon icon={Mail01Icon} size={16} />
              Send Email
            </Button>
            <Button
              type="button"
              onClick={() => window.print()}
              variant="primary"
            >
              <HugeiconsIcon icon={PrinterIcon} size={16} />
              Print
            </Button>
          </div>
        ),
      };
    }
    case "contract-detail": {
      const cnLabel = selectedContract?.contractNumber ?? "Contract Detail";
      // Start Contract requires at least one fee on the contract; the
      // disabled state is communicated via tooltip on hover.
      const hasFees = (selectedContract?.fees?.length ?? 0) > 0;
      // Topbar action chrome only matters for Draft contracts. For active /
      // scheduled / cancelled / expired states, the read-only view's own
      // action strip provides Summary / Clone / Cancel — putting them in the
      // topbar too would duplicate intent.
      const isDraft = !selectedContract || selectedContract.status === "Draft";
      // When the user clicked Edit on the Active contract action strip, we
      // render the editable Draft layout in-page. Topbar shows a single
      // "Done" button to exit edit mode and return to the read-only view.
      const isEditingActive = !!selectedContract && editingActiveContractId === selectedContract.id;
      if (isEditingActive) {
        const exitEditMode = () => setEditingActiveContractId(null);
        return {
          title: "Edit",
          breadcrumbs: [
            {
              label: "Contracts",
              onClick: () => {
                exitEditMode();
                navigateTo("contracts");
              },
            },
            { label: cnLabel, onClick: exitEditMode },
            "Edit",
          ],
          // Default back = exit edit mode (revert to ActiveContractView).
          onBack: exitEditMode,
          rightActions: (
            <Button
              type="button"
              onClick={() => setEditingActiveContractId(null)}
              variant="primary"
            >
              Done
            </Button>
          ),
        };
      }
      if (!isDraft) {
        return {
          title: cnLabel,
          breadcrumbs: ["Contracts", cnLabel],
          onBack: goBack,
        };
      }
      return {
        title: cnLabel,
        breadcrumbs: ["Contracts", cnLabel],
        onBack: goBack,
        rightActions: (
          <div className="flex items-center gap-3">
            {/* Summary icon — opens contract summary view (placeholder) */}
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label="Contract summary"
                  onClick={() => navigateTo("contract-summary")}
                  className="flex items-center justify-center size-9 bg-white rounded-control border border-neutral-200 shadow-control cursor-pointer hover:bg-neutral-50"
                >
                  <HugeiconsIcon icon={LicenseIcon} size={16} className="text-neutral-700" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Summary</TooltipContent>
            </Tooltip>
            {/* Clone icon — duplicates the contract as a new Draft.
                Customer, fees, controls, and invoicing terms carry over;
                identifier, dates, and contract number are regenerated so
                the user can adjust before starting the new contract. */}
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label="Clone contract"
                  onClick={() => {
                    if (!selectedContract) return;
                    const now = Date.now();
                    const newNumber = nextContractNumber(contracts);
                    const clonedFees: ContractFee[] = (selectedContract.attachedFees ?? []).map(
                      (f, i) => ({
                        ...f,
                        id: `cf_${now}_${i}`,
                      }),
                    );
                    const cloned: Contract = {
                      ...selectedContract,
                      id: `c_${now}`,
                      contractNumber: newNumber,
                      status: "Draft",
                      // Regenerate dates — clone is a fresh deal that the
                      // user is expected to schedule before starting.
                      startDate: "",
                      endDate: "",
                      startDateMs: 0,
                      // Drop the cached title so it regenerates from the
                      // new contract number when next viewed.
                      title: undefined,
                      attachedFees: clonedFees,
                    };
                    setContracts((prev) => [cloned, ...prev]);
                    setSelectedContract(cloned);
                    appendContractActivity(cloned.id, {
                      type: "system",
                      author: "System",
                      message: `Cloned from ${selectedContract.contractNumber}.`,
                    });
                    toast.success(`Cloned to ${newNumber}`);
                  }}
                  className="flex items-center justify-center size-9 bg-white rounded-control border border-neutral-200 shadow-control cursor-pointer hover:bg-neutral-50"
                >
                  <HugeiconsIcon icon={Copy02Icon} size={16} className="text-neutral-700" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Clone</TooltipContent>
            </Tooltip>
            <div className="w-px h-5 bg-neutral-200" />
            <Button
              type="button"
              onClick={goBack}
              variant="secondary"
            >
              Cancel
            </Button>
            {hasFees ? (
              <Button
                type="button"
                onClick={handleStartContract}
                variant="primary"
              >
                Start Contract
              </Button>
            ) : (
              <Tooltip>
                <TooltipTrigger asChild>
                  {/* Span wrapper because disabled buttons swallow pointer
                      events and Radix can't anchor the tooltip to them. */}
                  <span className="inline-flex">
                    <Button
                      type="button"
                      disabled
                      aria-disabled="true"
                      variant="primary"
                    >
                      Start Contract
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent side="bottom">At least one fee is required</TooltipContent>
              </Tooltip>
            )}
          </div>
        ),
      };
    }
    case "customers":
      return {
        title: "Customers",
        hideBorder: true,
        icon: <TopIcon icon={UserGroupIcon} />,
        rightActions: <CreateCustomerButton />,
      };
    case "customer-detail":
      return {
        title: selectedCustomer?.name || "Customer",
        breadcrumbs: ["Customers", selectedCustomer?.name || "Customer"],
        onBack: () => {
          setSelectedCustomer(null);
          goBack();
        },
      };
    case "invoices":
      if (invoiceFailuresViewOpen) {
        return {
          title: "Failed in last action",
          hideBorder: true,
          breadcrumbs: ["Invoices", "Failed in last action"],
          onBack: () => setInvoiceFailuresViewOpen(false),
        };
      }
      return {
        title: "Invoices",
        hideBorder: true,
        icon: <TopIcon icon={Invoice01Icon} />,
        rightActions: (
          <>
            <CreateInvoiceButton
              onCreateInvoice={() => {
                setCreateInvoiceType("invoice");
                navigateTo("create-invoice");
              }}
              onCreateViaExcel={() =>
                toast.info("Creating invoices via Excel is not available in this local preview.")
              }
            />
          </>
        ),
      };
    case "create-invoice":
      return {
        title: "Create Invoice",
        breadcrumbs: ["Invoices", nextInvoiceNumber],
        onBack: goBack,
        rightActions: invoiceFormApi ? <InvoiceFormTopBarActions api={invoiceFormApi} /> : null,
      };
    case "edit-invoice":
      return {
        title: "Edit Invoice",
        breadcrumbs: ["Invoices", selectedInvoice?.number || "Invoice", "Edit Invoice"],
        onBack: goBack,
        // Same TopBar action surface as Create — the form registers an
        // edit-mode `InvoiceFormApi` on mount so Cancel + Save show.
        rightActions: invoiceFormApi ? <InvoiceFormTopBarActions api={invoiceFormApi} /> : null,
      };
    case "invoice-detail":
      return {
        title: "Invoice Detail",
        breadcrumbs: ["Invoices", selectedInvoice?.number || "Invoice"],
        onBack: () => {
          setSelectedInvoice(null);
          goBack();
        },
        rightActions: <InvoicePagerActions />,
      };
    case "credit-notes":
      return {
        title: "Credit Notes",
        hideBorder: true,
        icon: <TopIcon icon={FileMinusIcon} />,
        rightActions: <CreateCreditNoteButton />,
      };
    case "credit-note-detail":
      return {
        title: "Credit Note Detail",
        breadcrumbs: ["Sales: Credit Notes", selectedCreditNote?.number || "Credit Note"],
        onBack: () => {
          setSelectedCreditNote(null);
          goBack();
        },
        rightActions: <CreditNotePagerActions />,
      };
    case "debit-notes":
      return {
        title: "Debit Notes",
        hideBorder: true,
        icon: <TopIcon icon={FilePlusIcon} />,
        rightActions: (
          <>
            <CreateDebitNoteButton
              onCreateDebitNote={() => navigateTo("create-debit-note")}
              onCreateViaExcel={() =>
                toast.info("Creating debit notes via Excel is not available in this local preview.")
              }
            />
          </>
        ),
      };
    case "create-debit-note":
      return {
        title: "Create Debit Note",
        breadcrumbs: ["Debit Notes", nextDebitNoteNumber],
        onBack: goBack,
        rightActions: debitNoteFormApi ? (
          <DebitNoteFormTopBarActions api={debitNoteFormApi} />
        ) : null,
      };
    case "edit-debit-note":
      return {
        title: "Edit Debit Note",
        breadcrumbs: ["Debit Notes", selectedDebitNote?.number || "Debit Note", "Edit Debit Note"],
        onBack: goBack,
        rightActions: debitNoteFormApi ? (
          <DebitNoteFormTopBarActions api={debitNoteFormApi} />
        ) : null,
      };
    case "debit-note-detail":
      return {
        title: "Debit Note Detail",
        breadcrumbs: ["Debit Notes", selectedDebitNote?.number || "Debit Note"],
        onBack: () => {
          setSelectedDebitNote(null);
          goBack();
        },
        rightActions: <DebitNotePagerActions />,
      };
    case "receipt-detail": {
      const receipt = receipts.find((item) => item.id === selectedReceipt?.id);
      return {
        title: "Receipt Detail",
        breadcrumbs: ["Receipts", receipt ? formatCurrency(receipt.amount) : "Receipt"],
        onBack: goBack,
        rightActions: <ReceiptPagerActions />,
      };
    }
    case "receipts":
      return {
        title: "Receipts",
        hideBorder: true,
        icon: <TopIcon icon={ReceiptIndianRupeeIcon} />,
        rightActions: <CreateReceiptButton />,
      };
    case "available-to-post":
      return { title: "Available to Post", hidden: true };
    case "available-to-post-detail":
      return {
        title: "Available to Post Detail",
        breadcrumbs: [
          "Available to Post Receipts",
          selectedPostingReceipt
            ? `₹${selectedPostingReceipt.amount.toLocaleString("en-IN")}.00`
            : "Receipt",
        ],
        onBack: () => {
          setSelectedPostingReceipt(null);
          goBack();
        },
        rightActions: <PostingReceiptStatsHeader />,
      };
    case "posted-receipt":
      return {
        title: "Posted Receipt",
        breadcrumbs: ["Receipts", "Posted Receipt"],
        onBack: goBack,
      };
    case "posted":
      return {
        hidden: true,
        title: "Posted",
        hideBorder: true,
        icon: <TopIcon icon={TaskDone01Icon} />,
      };
    case "ledger":
      return {
        title: "Ledger",
        icon: <TopIcon icon={BookOpen01Icon} />,
        rightActions: (
          <Button variant="secondary">
            <HugeiconsIcon icon={Download01Icon} size={16} />
            Export
          </Button>
        ),
      };
    case "write-offs":
      return {
        title: "Write-Offs",
        hideBorder: true,
        icon: <TopIcon icon={FileXIcon} />,
        rightActions: (
          <Button
            variant="secondary"
            onClick={() =>
              toast.info("Sending write-off emails is not available in this local preview.")
            }
          >
            <HugeiconsIcon icon={Mail01Icon} size={16} />
            Send Mail
          </Button>
        ),
      };
    case "activity": {
      const showMagicEmail =
        aiPostingSettings.enabled && aiPostingSettings.mechanism === "payment-advice";
      return {
        title: "Activity",
        icon: <TopIcon icon={Activity01Icon} />,
        rightActions: (
          <div className="flex items-center gap-[12px]">
            {showMagicEmail && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="secondary"
                    success={magicEmailCopied}
                    successLabel="Copied"
                    onClick={copyMagicEmail}
                  >
                    {aiPostingSettings.magicEmail}
                    <HugeiconsIcon icon={Copy01Icon} size={16} strokeWidth={1.5} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  Buyers or reps can send payment advices here — we'll detect them and generate
                  suggestions.
                </TooltipContent>
              </Tooltip>
            )}
            <Button
              variant="secondary"
              disabled={!activityExportApi || activityExportApi.disabled}
              onClick={() => void activityExportApi?.run()}
            >
              <HugeiconsIcon icon={FileSpreadsheetIcon} size={16} strokeWidth={1.5} />
              {activityExportApi?.exporting ? "Exporting…" : "Export"}
            </Button>
          </div>
        ),
      };
    }
    case "activity-detail":
      return {
        title: "Activity Detail",
        breadcrumbs: ["Activity", "Email Detail"],
        onBack: () => {
          setSelectedActivity(null);
          goBack();
        },
      };
    case "settings":
      return {
        title: "Settings",
        icon: <TopIcon icon={Settings01Icon} />,
      };
    case "settings-user":
      return {
        title: "Date & time",
        breadcrumbs: ["Settings", "Date & time"],
        onBack: goBack,
      };
    case "settings-company":
      return {
        title: "Company",
        breadcrumbs: ["Settings", "Company"],
        onBack: () => {
          // Cancel: discard any unsaved seller draft, clear dirty flag, back.
          setCompanyProfileDraft(null);
          setSettingsCompanyDirty(false);
          goBack();
        },
        rightActions: (
          <div className="flex gap-[16px] items-center">
            <Button
              onClick={() => {
                setCompanyProfileDraft(null);
                setSettingsCompanyDirty(false);
                goBack();
              }}
              variant="secondary"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                // Commit the staged seller-block draft into the live profile.
                if (companyProfileDraft) {
                  setCompanyProfile((prev) => ({ ...prev, ...companyProfileDraft }));
                }
                // Commit the staged default bank account — this is what
                // invoices, debit notes and contracts print by default.
                if (defaultBankAccountIdDraft) {
                  setDefaultBankAccountId(defaultBankAccountIdDraft);
                  setDefaultBankAccountIdDraft(null);
                }
                setSettingsCompanyDirty(false);
              }}
              disabled={!settingsCompanyDirty}
              variant="primary"
            >
              Save
            </Button>
          </div>
        ),
      };
    case "settings-billing":
      return { title: "Billing", breadcrumbs: ["Settings", "Billing"], onBack: guardedGoBack };
    case "settings-sales":
      return {
        title: "Sales",
        breadcrumbs: ["Settings", "Sales"],
        onBack: () => {
          setSettingsSalesDirtyTopBar(false);
          goBack();
        },
        rightActions: (
          <div
            className={`flex gap-[16px] items-center ${!settingsSalesDirty ? "opacity-50 pointer-events-none" : ""}`}
          >
            <Button
              onClick={() => {
                setSettingsSalesDirtyTopBar(false);
                goBack();
              }}
              variant="secondary"
            >
              Cancel
            </Button>
            <Button
              onClick={() => setSettingsSalesDirtyTopBar(false)}
              variant="primary"
            >
              Save
            </Button>
          </div>
        ),
      };
    case "settings-taxes-tds":
      return {
        title: "Taxes & TDS",
        breadcrumbs: ["Settings", "Taxes & TDS"],
        onBack: goBack,
      };
    case "settings-currency":
      return {
        title: "Currency",
        breadcrumbs: ["Settings", "Currency"],
        onBack: () => {
          settingsCurrencyCancel?.();
          setSettingsCurrencyDirty(false);
          goBack();
        },
        rightActions: settingsCurrencyEditing ? (
          <div className="flex gap-[16px] items-center">
            <Button
              onClick={() => settingsCurrencyCancel?.()}
              variant="secondary"
            >
              Cancel
            </Button>
            <Button
              onClick={() => settingsCurrencySave?.()}
              disabled={!settingsCurrencyDirty}
              variant="primary"
            >
              Save
            </Button>
          </div>
        ) : undefined,
      };
    case "settings-custom-fields":
      return { title: "Custom Fields", breadcrumbs: ["Settings", "Custom Fields"], onBack: goBack };
    case "settings-appearance":
      return {
        title: "Appearance",
        breadcrumbs: ["Settings", "Appearance"],
        onBack: guardedGoBack,
        rightActions: (
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              disabled={!settingsAppearanceApi?.dirty}
              onClick={settingsAppearanceApi?.cancel}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="border border-brand-600 bg-brand-600 hover:bg-brand-700"
              disabled={!settingsAppearanceApi?.dirty}
              onClick={settingsAppearanceApi?.save}
            >
              Save
            </Button>
          </div>
        ),
      };
    case "settings-e-invoicing":
      return {
        title: "GST & e-Invoicing",
        breadcrumbs: ["Settings", "GST & e-Invoicing"],
        onBack: () => {
          setSettingsEInvoicingDirty(false);
          goBack();
        },
        // Tax Identifier and LUT/Bond tabs have no page-level save state —
        // all edits go through modals — so hide Cancel/Save entirely on them.
        rightActions:
          settingsEInvoicingSubTab === "tax-identifier" ||
          settingsEInvoicingSubTab === "lut-bond" ? undefined : (
            <div className="flex gap-[16px] items-center">
              <Button
                onClick={() => {
                  setSettingsEInvoicingDirty(false);
                  goBack();
                }}
                variant="secondary"
              >
                Cancel
              </Button>
              <Button
                onClick={() => setSettingsEInvoicingDirty(false)}
                disabled={!settingsEInvoicingDirty}
                variant="primary"
              >
                Save
              </Button>
            </div>
          ),
      };
    case "settings-customers":
      return {
        title: "Customers",
        breadcrumbs: ["Settings", "Customers"],
        onBack: () => {
          setSettingsCustomersDirty(false);
          goBack();
        },
        rightActions: (
          <div
            className={`flex gap-[16px] items-center ${!settingsCustomersDirty ? "opacity-50 pointer-events-none" : ""}`}
          >
            <Button
              onClick={() => {
                setSettingsCustomersDirty(false);
                goBack();
              }}
              variant="secondary"
            >
              Cancel
            </Button>
            <Button
              onClick={() => setSettingsCustomersDirty(false)}
              variant="primary"
            >
              Save
            </Button>
          </div>
        ),
      };
    case "tickets":
      return {
        title: "Tickets",
        icon: <TopIcon icon={Ticket01Icon} />,
        rightActions: (
          <Button
            onClick={() => setTicketsCreatePanelOpen(true)}
            variant="primary"
          >
            <HugeiconsIcon icon={PlusSignIcon} size={16} />
            Create Ticket
          </Button>
        ),
      };
    case "ticket-detail":
      return {
        title: currentTicket?.ticketId || "Ticket",
        breadcrumbs: ["Tickets", currentTicket?.ticketId || "Ticket"],
        onBack: () => {
          setCurrentTicket(null);
          goBack();
        },
      };
    case "workflows":
      return {
        title: "Workflows",
        hideBorder: true,
        icon: <TopIcon icon={HierarchySquare01Icon} />,
        rightActions: (
          <Button
            onClick={() => navigateTo("create-workflow")}
            variant="primary"
          >
            <HugeiconsIcon icon={PlusSignIcon} size={16} />
            Create Workflow
          </Button>
        ),
      };
    case "cashflow-summary":
    case "cashflow-details":
      return {
        title: "Cashflow",
        icon: <TopIcon icon={MoneyExchange02Icon} />,
      };
    case "bank-transactions":
      return {
        title: "Bank Transactions",
        icon: <TopIcon icon={BankIcon} />,
      };
    case "payments":
      return {
        title: "Payments",
        hideBorder: true,
        icon: <TopIcon icon={Money02Icon} />,
      };
    case "plan":
      return {
        title: "Plan",
        icon: <TopIcon icon={TaskDone02Icon} />,
      };
    case "credit-terms":
      return {
        hidden: true,
        title: "Credit Terms",
        icon: <TopIcon icon={Note01Icon} />,
      };
    case "segments":
      return {
        title: "Segments",
        hidden: true,
        icon: <TopIcon icon={UserMultiple02Icon} />,
      };
    case "email-templates":
      return {
        title: "Email Templates",
        hideBorder: true,
        icon: <TopIcon icon={Mail01Icon} />,
        rightActions: (
          <Button
            onClick={() => setEmailTemplateCreateOpen(true)}
            variant="primary"
          >
            <HugeiconsIcon icon={PlusSignIcon} size={16} />
            New Template
          </Button>
        ),
      };
    case "whatsapp-templates":
      return {
        title: "WhatsApp Templates",
        hidden: true,
        icon: <TopIcon icon={HashtagIcon} />,
      };
    case "integration":
      return {
        title: "Integrations",
        icon: <TopIcon icon={PuzzleIcon} />,
        rightActions: <IntegrationFailureNotificationsButton />,
      };
    case "chart-of-accounts":
      return {
        title: "Chart of Accounts",
        hideBorder: true,
        icon: <TopIcon icon={BookOpen01Icon} />,
        rightActions: (
          // Split button: main click opens the Create panel, caret opens a
          // dropdown with secondary entry points (Import via Excel for now,
          // future templates / bulk operations slot in here).
          <div className="inline-flex h-8 rounded-control border border-brand-600 shadow-control overflow-hidden">
            <button
              onClick={() => {
                setEditingAccountId(null);
                setAccountCreatePanelOpen(true);
              }}
              className="flex items-center gap-[8px] h-full px-[12px] bg-brand-600 text-white text-l-compact cursor-pointer hover:bg-brand-700"
            >
              <HugeiconsIcon icon={PlusSignIcon} size={16} />
              <span style={{ fontWeight: 500 }}>Add Account</span>
            </button>
            <div aria-hidden className="w-px self-stretch bg-brand-300" />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  aria-label="More account actions"
                  className="flex items-center justify-center h-full w-[32px] bg-brand-600 text-white cursor-pointer hover:bg-brand-700"
                >
                  <HugeiconsIcon icon={ArrowDown01Icon} size={14} />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem onClick={() => toast.success("Excel import — coming soon.")}>
                  <HugeiconsIcon icon={FileSpreadsheetIcon} size={16} strokeWidth={1.5} />
                  Import via Excel
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      };
    case "chart-of-accounts-account": {
      const txnAccount = chartOfAccounts.find((a) => a.id === selectedAccountId);
      const txnLabel = txnAccount?.name ?? "Account Transactions";
      return {
        title: txnLabel,
        breadcrumbs: ["Chart of Accounts", txnLabel],
        onBack: () => navigateTo("chart-of-accounts"),
      };
    }
    case "account-create":
      return {
        title: "Add Account",
        breadcrumbs: ["Chart of Accounts", "Add Account"],
        onBack: () => navigateTo("chart-of-accounts"),
      };
    case "account-edit":
      return {
        title: "Edit Account",
        breadcrumbs: ["Chart of Accounts", "Edit Account"],
        onBack: () => navigateTo("chart-of-accounts"),
      };
    case "accounting-onboarding":
      return {
        title: "Opening Balances",
        breadcrumbs: ["Settings", "Opening Balances"],
        onBack: () => navigateTo("settings"),
        rightActions: openingBalancesApi ? (
          <div className="flex items-center gap-[8px]">
            <Button variant="secondary" onClick={openingBalancesApi.onImport}>
              <HugeiconsIcon icon={CloudUploadIcon} size={16} className="mr-[6px]" />
              Import opening balances
            </Button>
            <Button
              className="border border-brand-600 bg-brand-600 text-white hover:bg-brand-700"
              onClick={openingBalancesApi.onActivate}
              disabled={!openingBalancesApi.canActivate}
            >
              {openingBalancesApi.isEdit ? "Save opening balances" : "Activate accounting"}
            </Button>
          </div>
        ) : null,
      };
    case "accounting-migration":
      return {
        title: "Opening Balances",
        breadcrumbs: ["Settings", "Opening Balances"],
        onBack: () => navigateTo("settings"),
      };
    case "role-mappings":
      return {
        title: "Role Mappings",
        icon: <TopIcon icon={Calculator01Icon} />,
      };
    case "transaction-locking":
      return {
        title: "Transaction Locking",
        icon: <TopIcon icon={Calculator01Icon} />,
      };
    default:
      return { title: "Billing: Products" };
  }
}
