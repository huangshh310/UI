"use client";

import { cn } from "@matt-ui/utils";
import { AlertTriangle, Download, X } from "lucide-react";
import { useId } from "react";
import {
  formatSettingsBillingCurrency,
  resolveSettingsBillingInvoiceStatusLabel,
  resolveSettingsBillingInvoiceTone,
} from "./settings-billing-screen.a-model.js";
import type {
  SettingsBillingInvoiceItem,
  SettingsBillingScreenLabels,
  SettingsBillingSubscriptionSummary,
} from "./settings-billing-screen.types.js";
import {
  settingsBillingBadgeVariants,
  settingsBillingCardClass,
  settingsBillingDangerCardClass,
  settingsBillingDangerGhostBtnClass,
  settingsBillingDangerSolidBtnClass,
  settingsBillingSecondaryBtnClass,
} from "./settings-billing-screen.variants.js";

const BillingInvoiceActionCell = ({
  invoiceNumber,
  labels,
  onDownload,
}: {
  invoiceNumber: string;
  labels: SettingsBillingScreenLabels;
  onDownload: () => void;
}) => (
  <td className="px-4 py-3 text-right whitespace-nowrap">
    <button
      type="button"
      aria-label={labels.downloadInvoiceAriaLabel(invoiceNumber)}
      onClick={onDownload}
      className={settingsBillingSecondaryBtnClass}
    >
      <Download className="size-3.5" aria-hidden="true" />
      {labels.downloadInvoiceAction}
    </button>
  </td>
);

const BillingInvoiceRow = ({
  invoice,
  labels,
  formatValue,
  onDownload,
}: {
  invoice: SettingsBillingInvoiceItem;
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
  onDownload: () => void;
}) => {
  const tone = resolveSettingsBillingInvoiceTone(invoice.status);
  const statusLabel = resolveSettingsBillingInvoiceStatusLabel(invoice.status, labels);
  const amount = formatSettingsBillingCurrency(invoice.amount, invoice.currencySymbol, formatValue);

  return (
    <tr
      data-slot="settings-billing-invoice-row"
      data-invoice-id={invoice.id}
      className="border-b border-border/50 last:border-b-0"
    >
      <td className="px-4 py-3 font-mono text-xs font-medium text-foreground tabular-nums">
        <div>{invoice.number}</div>
        {invoice.periodLabel && (
          <div className="font-sans text-[11px] font-normal text-muted-foreground">
            {invoice.periodLabel}
          </div>
        )}
      </td>
      <td className="px-4 py-3 font-mono text-xs whitespace-nowrap text-muted-foreground tabular-nums">
        {invoice.issuedAt}
      </td>
      <td className="px-4 py-3 font-mono text-xs whitespace-nowrap text-foreground tabular-nums">
        {amount}
      </td>
      <td className="px-4 py-3 whitespace-nowrap">
        <span className={settingsBillingBadgeVariants({ tone })}>{statusLabel}</span>
      </td>
      <BillingInvoiceActionCell
        invoiceNumber={invoice.number}
        labels={labels}
        onDownload={onDownload}
      />
    </tr>
  );
};

const BillingInvoicesTable = ({
  invoices,
  labels,
  formatValue,
  onDownloadInvoice,
}: {
  invoices: readonly SettingsBillingInvoiceItem[];
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
  onDownloadInvoice: (invoiceId: string) => void;
}) => (
  <div className={settingsBillingCardClass}>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="overflow-x-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-border/50 text-[11px] font-medium text-muted-foreground">
            <th className="px-4 py-2.5 font-medium">{labels.invoiceNumberColumn}</th>
            <th className="px-4 py-2.5 font-medium">{labels.invoiceDateColumn}</th>
            <th className="px-4 py-2.5 font-medium">{labels.invoiceAmountColumn}</th>
            <th className="px-4 py-2.5 font-medium">{labels.invoiceStatusColumn}</th>
            <th className="px-4 py-2.5 text-right font-medium">{labels.invoiceActionColumn}</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((invoice) => (
            <BillingInvoiceRow
              key={invoice.id}
              invoice={invoice}
              labels={labels}
              formatValue={formatValue}
              onDownload={() => onDownloadInvoice(invoice.id)}
            />
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export interface SettingsBillingInvoicesSectionProps {
  invoices: readonly SettingsBillingInvoiceItem[];
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
  onDownloadInvoice: (invoiceId: string) => void;
}

export const SettingsBillingInvoicesSection = ({
  invoices,
  labels,
  formatValue,
  onDownloadInvoice,
}: SettingsBillingInvoicesSectionProps) => (
  <section data-slot="settings-billing-invoices-section" className="flex min-w-0 flex-col gap-2.5">
    <div className="flex flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.invoicesSectionTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.invoicesSectionDescription}</p>
    </div>
    {invoices.length === 0 ? (
      <p className="m-0 rounded-[10px] bg-secondary/45 px-4 py-5 text-center text-xs text-muted-foreground">
        {labels.invoicesEmpty}
      </p>
    ) : (
      <BillingInvoicesTable
        invoices={invoices}
        labels={labels}
        formatValue={formatValue}
        onDownloadInvoice={onDownloadInvoice}
      />
    )}
  </section>
);

export interface SettingsBillingCancelSectionProps {
  subscription?: SettingsBillingSubscriptionSummary;
  canceled: boolean;
  labels: SettingsBillingScreenLabels;
  onOpenCancelDialog: () => void;
}

export const SettingsBillingCancelSection = ({
  subscription,
  canceled,
  labels,
  onOpenCancelDialog,
}: SettingsBillingCancelSectionProps) => {
  if (!subscription) return null;

  return (
    <section data-slot="settings-billing-cancel-section" className="flex min-w-0 flex-col gap-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 text-sm font-semibold text-destructive">{labels.cancelSectionTitle}</h2>
        {canceled && (
          <span className={settingsBillingBadgeVariants({ tone: "warning" })}>
            {labels.canceledBadge}
          </span>
        )}
      </div>
      <div className={cn(settingsBillingDangerCardClass, "px-4 py-4")}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="m-0 text-xs text-muted-foreground">
              {subscription.cancelNote ?? labels.cancelSectionDescription}
            </p>
            {canceled && (
              <span className="text-[11px] font-medium text-warning">{labels.canceledNotice}</span>
            )}
          </div>
          <button
            type="button"
            disabled={canceled}
            data-slot="settings-billing-cancel-trigger"
            onClick={onOpenCancelDialog}
            className={settingsBillingDangerGhostBtnClass}
          >
            {labels.cancelSubscriptionAction}
          </button>
        </div>
      </div>
    </section>
  );
};

const BillingCancelDialogHeader = ({
  titleId,
  labels,
  onClose,
}: {
  titleId: string;
  labels: SettingsBillingScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex items-start justify-between gap-2">
    <div className="flex items-center gap-2">
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-destructive/12 text-destructive">
        <AlertTriangle className="size-4" aria-hidden="true" />
      </span>
      <h2 id={titleId} className="m-0 text-sm font-semibold text-foreground">
        {labels.cancelDialogTitle}
      </h2>
    </div>
    <button
      type="button"
      aria-label={labels.cancelAction}
      onClick={onClose}
      className="box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none"
    >
      <X className="size-4" aria-hidden="true" />
    </button>
  </div>
);

export interface SettingsBillingCancelDialogProps {
  open: boolean;
  planName: string;
  nextBillingDate: string;
  labels: SettingsBillingScreenLabels;
  onClose: () => void;
  onConfirm: () => void;
}

export const SettingsBillingCancelDialog = ({
  open,
  planName,
  nextBillingDate,
  labels,
  onClose,
  onConfirm,
}: SettingsBillingCancelDialogProps) => {
  const titleId = useId();
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/20 p-4">
      <dialog
        open
        aria-labelledby={titleId}
        data-slot="settings-billing-cancel-dialog"
        className="static m-0 box-border flex w-full max-w-md flex-col gap-4 rounded-2xl border-0 bg-card p-5 text-foreground shadow-[0_0_0_0.5px_var(--ui-border),var(--ui-shadow-lg)]"
      >
        <BillingCancelDialogHeader titleId={titleId} labels={labels} onClose={onClose} />
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">
          {labels.cancelDialogDescription(planName, nextBillingDate)}
        </p>
        <div className="flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className={settingsBillingSecondaryBtnClass}>
            {labels.cancelDialogKeepAction}
          </button>
          <button
            type="button"
            data-slot="settings-billing-cancel-confirm"
            onClick={onConfirm}
            className={settingsBillingDangerSolidBtnClass}
          >
            {labels.cancelDialogConfirmAction}
          </button>
        </div>
      </dialog>
    </div>
  );
};
