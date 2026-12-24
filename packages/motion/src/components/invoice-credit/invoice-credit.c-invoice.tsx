"use client";

import { cn } from "@matt-ui/utils";
import { Fragment } from "react";
import {
  computeLineSubtotal,
  formatInvoiceCurrency,
  formatQuantity,
  formatTaxRate,
  isSafeInvoiceHref,
  parseNumericRate,
} from "./invoice-credit.a-model.js";
import { BrandRingMark } from "./invoice-credit.b-bar.js";
import type {
  InvoiceCreditData,
  InvoiceCreditLabels,
  InvoiceCreditLine,
  InvoiceCreditStyleVariant,
} from "./invoice-credit.types.js";
import { invoiceCreditSectionHeadingClass } from "./invoice-credit.variants.js";

const InvoiceHeaderBand = ({
  data,
  total,
  labels,
}: {
  data: InvoiceCreditData;
  total: number;
  labels: InvoiceCreditLabels;
}) => {
  const safePayHref = isSafeInvoiceHref(data.payOnlineHref) ? data.payOnlineHref : undefined;
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex flex-col gap-1">
        <p className="m-0 font-mono text-2xl leading-8 font-medium tracking-[-0.02em] text-foreground tabular-nums">
          {formatInvoiceCurrency(total, data.currency)}
        </p>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {data.dueDate && (
            <span className="text-muted-foreground tabular-nums">
              {labels.duePrefix} {data.dueDate}
            </span>
          )}
          {safePayHref && (
            <a
              href={safePayHref}
              className="font-medium text-info no-underline outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {labels.payOnlineAction}
            </a>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <BrandRingMark />
        <span className="text-xs font-medium text-muted-foreground">{data.seller.name}</span>
      </div>
    </div>
  );
};

const InvoicePartiesBlock = ({
  data,
  variant,
  labels,
}: {
  data: InvoiceCreditData;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
}) => (
  <div className="mt-7 grid grid-cols-1 gap-5 @[560px]:grid-cols-2 @[560px]:gap-6">
    {(
      [
        [labels.fromHeading, data.seller],
        [labels.toHeading, data.buyer],
      ] as const
    ).map(([heading, party]) => (
      <div key={heading} className="flex flex-col gap-1">
        <h3 className={invoiceCreditSectionHeadingClass(variant)}>{heading}</h3>
        <p className="m-0 mt-1 text-[13px] font-medium text-foreground">{party.name}</p>
        {party.lines.map((line, i) => (
          <p key={`${heading}-${i}`} className="m-0 text-xs leading-relaxed text-muted-foreground">
            {line}
          </p>
        ))}
      </div>
    ))}
  </div>
);

const InvoiceTermsBlock = ({
  data,
  variant,
  labels,
  onJumpToCredit,
}: {
  data: InvoiceCreditData;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
  onJumpToCredit: () => void;
}) => {
  const rows: readonly { label: string; value?: string; action?: boolean }[] = [
    { label: labels.invoiceNoLabel, value: data.invoiceNo, action: true },
    { label: labels.invoiceDateLabel, value: data.invoiceDate },
    { label: labels.dueDateLabel, value: data.dueDate },
    { label: labels.billingPeriodLabel, value: data.period },
  ].filter((item) => Boolean(item.value));

  return (
    <div className="mt-7 flex flex-col gap-2">
      <h3 className={invoiceCreditSectionHeadingClass(variant)}>{labels.termsHeading}</h3>
      <dl className="m-0 grid grid-cols-[112px_minmax(0,1fr)] gap-y-1.5 text-xs @[560px]:grid-cols-[140px_minmax(0,1fr)]">
        {rows.map((row) => (
          <Fragment key={row.label}>
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="m-0 font-mono text-foreground tabular-nums">
              {row.action ? (
                <button
                  type="button"
                  onClick={onJumpToCredit}
                  className="cursor-pointer appearance-none border-0 bg-transparent p-0 font-mono text-xs font-medium text-info outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {row.value}
                </button>
              ) : (
                row.value
              )}
            </dd>
          </Fragment>
        ))}
      </dl>
    </div>
  );
};

const InvoiceLineRow = ({
  line,
  currency,
  variant,
  indented,
}: {
  line: InvoiceCreditLine;
  currency?: string;
  variant: InvoiceCreditStyleVariant;
  indented: boolean;
}) => {
  const rate = parseNumericRate(line.rate);
  return (
    <tr className={cn(variant === "classic" && "border-b border-border/50 last:border-b-0")}>
      <td className={cn("py-2.5 pr-3 text-[13px] font-medium text-foreground", indented && "pl-4")}>
        {line.name}
      </td>
      <td className="px-2 py-2.5 text-right font-mono text-xs text-muted-foreground tabular-nums">
        {formatQuantity(line.qty)}
      </td>
      <td className="hidden px-2 py-2.5 text-right font-mono text-xs text-muted-foreground tabular-nums @[560px]:table-cell">
        {rate !== null ? formatInvoiceCurrency(rate, currency) : "—"}
      </td>
      <td className="hidden px-2 py-2.5 text-right font-mono text-xs text-muted-foreground tabular-nums @[560px]:table-cell">
        {formatTaxRate(line.tax)}
      </td>
      <td className="py-2.5 pl-3 text-right font-mono text-[13px] font-medium text-foreground tabular-nums">
        {formatInvoiceCurrency(computeLineSubtotal(line), currency)}
      </td>
    </tr>
  );
};

const InvoiceLinesThead = ({
  variant,
  labels,
}: {
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
}) => {
  const th = cn(
    "pb-2 font-medium text-muted-foreground",
    variant === "classic"
      ? "text-xs"
      : "text-[10px] leading-4 font-semibold tracking-[0.05em] uppercase",
  );
  const cols = [
    [labels.colName, "pr-3 text-left"],
    [labels.colQty, "px-2 text-right"],
    [labels.colRate, "hidden px-2 text-right @[560px]:table-cell"],
    [labels.colTax, "hidden px-2 text-right @[560px]:table-cell"],
    [labels.colPrice, "pl-3 text-right"],
  ] as const;
  return (
    <thead>
      <tr className="shadow-[inset_0_-0.5px_0_var(--ui-border)]">
        {cols.map(([label, cls]) => (
          <th key={label} scope="col" className={cn(th, cls)}>
            {label}
          </th>
        ))}
      </tr>
    </thead>
  );
};

const InvoiceLinesTable = ({
  lines,
  currency,
  variant,
  labels,
}: {
  lines: readonly InvoiceCreditLine[];
  currency?: string;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
}) => {
  const seenGroups = new Set<string>();
  return (
    <div className="mt-7 w-full overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <InvoiceLinesThead variant={variant} labels={labels} />
        <tbody>
          {lines.map((line) => {
            const showGroup = Boolean(line.group && !seenGroups.has(line.group));
            if (line.group) seenGroups.add(line.group);
            return (
              <Fragment key={line.id}>
                {showGroup && (
                  <tr>
                    <td colSpan={5} className="pt-3.5 pb-1 text-xs font-medium text-foreground">
                      {line.group}
                    </td>
                  </tr>
                )}
                <InvoiceLineRow
                  line={line}
                  currency={currency}
                  variant={variant}
                  indented={Boolean(line.group)}
                />
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

const InvoiceTotalsBox = ({
  totals,
  currency,
  labels,
}: {
  totals: { subtotal: number; tax: number; total: number };
  currency?: string;
  labels: InvoiceCreditLabels;
}) => (
  <div className="mt-5 ml-auto flex w-full max-w-[280px] flex-col gap-1.5 text-xs">
    {[
      { label: labels.subtotalLabel, value: totals.subtotal },
      { label: labels.taxLabel, value: totals.tax },
    ].map((row) => (
      <div key={row.label} className="flex items-center justify-between gap-4">
        <span className="text-muted-foreground">{row.label}</span>
        <span className="font-mono text-foreground tabular-nums">
          {formatInvoiceCurrency(row.value, currency)}
        </span>
      </div>
    ))}
    <div className="mt-1 flex items-center justify-between gap-4 pt-2.5 text-[13px] font-semibold text-foreground shadow-[inset_0_0.5px_0_var(--ui-border)]">
      <span>{labels.totalLabel}</span>
      <span className="font-mono tabular-nums">
        {formatInvoiceCurrency(totals.total, currency)}
      </span>
    </div>
  </div>
);

export interface InvoiceSheetContentProps {
  data: InvoiceCreditData;
  totals: { subtotal: number; tax: number; total: number };
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
  onJumpToCredit: () => void;
}

export const InvoiceSheetContent = (p: InvoiceSheetContentProps) => (
  <>
    <InvoiceHeaderBand data={p.data} total={p.totals.total} labels={p.labels} />
    <InvoicePartiesBlock data={p.data} variant={p.variant} labels={p.labels} />
    <InvoiceTermsBlock
      data={p.data}
      variant={p.variant}
      labels={p.labels}
      onJumpToCredit={p.onJumpToCredit}
    />
    <InvoiceLinesTable
      lines={p.data.lines}
      currency={p.data.currency}
      variant={p.variant}
      labels={p.labels}
    />
    <InvoiceTotalsBox totals={p.totals} currency={p.data.currency} labels={p.labels} />
  </>
);
