import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps } from "react";

export type InvoiceCreditStyleVariant = "clean" | "classic";
export type InvoiceCreditDocTab = "invoice" | "credit";

export interface InvoiceCreditParty {
  name: string;
  lines: readonly string[];
}

export interface InvoiceCreditLine {
  id: string;
  name: string;
  qty: number;
  rate: number | string;
  tax: number;
  group?: string;
}

export interface InvoiceCreditData {
  seller: InvoiceCreditParty;
  buyer: InvoiceCreditParty;
  invoiceNo: string;
  creditNo: string;
  invoiceDate?: string;
  dueDate?: string;
  period?: string;
  payOnlineHref?: string;
  currency?: string;
  lines: readonly InvoiceCreditLine[];
}

export interface InvoiceCreditLabels extends DataStateLabels {
  regionLabel: string;
  tabListLabel: string;
  tabInvoice: string;
  tabCredit: string;
  downloadPdfAction: string;
  creditInvoiceAction: string;
  duePrefix: string;
  payOnlineAction: string;
  fromHeading: string;
  toHeading: string;
  termsHeading: string;
  invoiceNoLabel: string;
  creditNoLabel: string;
  relatedInvoiceLabel: string;
  invoiceDateLabel: string;
  dueDateLabel: string;
  billingPeriodLabel: string;
  dateOfIssueLabel: string;
  colName: string;
  colQty: string;
  colRate: string;
  colTax: string;
  colPrice: string;
  subtotalLabel: string;
  taxLabel: string;
  totalLabel: string;
  creditNoteTitle: string;
  creditedSummary: (amount: string, date?: string) => string;
  issuedBadge: string;
  linesToCreditHeading: string;
  creditLineCheckboxLabel: (name: string) => string;
  creditAmountInputLabel: (name: string) => string;
  adjustmentTotalLabel: string;
  appliedToInvoiceLabel: string;
  issueCreditAction: string;
  editCreditAction: string;
}

export interface InvoiceCreditBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  variant?: InvoiceCreditStyleVariant;
  defaultTab?: InvoiceCreditDocTab;
  activeTab?: InvoiceCreditDocTab;
  labels?: Partial<InvoiceCreditLabels>;
  onTabChange?: (tab: InvoiceCreditDocTab) => void;
  onDownloadPdf?: (doc: InvoiceCreditDocTab) => void;
  onIssue?: (credits: Record<string, number>, total: number) => void;
}

export type InvoiceCreditProps<TSource = InvoiceCreditData> = InvoiceCreditBaseProps &
  DataSourceProps<InvoiceCreditData, TSource>;
