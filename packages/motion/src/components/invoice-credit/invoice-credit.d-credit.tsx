"use client";

import { cn } from "@matt-ui/utils";
import { Fragment, type RefObject } from "react";
import {
  computeLineSubtotal,
  formatInvoiceCurrency,
  isIsoCurrencyCode,
} from "./invoice-credit.a-model.js";
import { BrandRingMark } from "./invoice-credit.b-bar.js";
import { CreditLineItemRow } from "./invoice-credit.d-credit-lines.js";
import type {
  InvoiceCreditData,
  InvoiceCreditLabels,
  InvoiceCreditStyleVariant,
} from "./invoice-credit.types.js";
import {
  invoiceCreditActionBtnClass,
  invoiceCreditPrimaryBtnClass,
  invoiceCreditSectionHeadingClass,
} from "./invoice-credit.variants.js";

const CreditHeaderBand = ({
  data,
  creditTotal,
  issued,
  labels,
}: {
  data: InvoiceCreditData;
  creditTotal: number;
  issued: boolean;
  labels: InvoiceCreditLabels;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-4">
    <div className="flex flex-col gap-1">
      <p className="m-0 text-2xl leading-8 font-medium tracking-[-0.02em] text-foreground">
        {labels.creditNoteTitle}
      </p>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-muted-foreground tabular-nums">
          {labels.creditedSummary(
            formatInvoiceCurrency(creditTotal, data.currency),
            data.invoiceDate,
          )}
        </span>
        {issued && (
          <span className="inline-flex items-center rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[11px] leading-4 font-medium text-success">
            {labels.issuedBadge}
          </span>
        )}
      </div>
    </div>
    <div className="flex items-center gap-2">
      <BrandRingMark />
      <span className="text-xs font-medium text-muted-foreground">{data.seller.name}</span>
    </div>
  </div>
);

const CreditTermsBlock = ({
  data,
  variant,
  labels,
  onJumpToInvoice,
}: {
  data: InvoiceCreditData;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
  onJumpToInvoice: () => void;
}) => {
  const rows: readonly { label: string; value?: string; action?: boolean }[] = [
    { label: labels.creditNoLabel, value: data.creditNo },
    { label: labels.relatedInvoiceLabel, value: data.invoiceNo, action: true },
    { label: labels.billingPeriodLabel, value: data.period },
    { label: labels.dateOfIssueLabel, value: data.invoiceDate },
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
                  onClick={onJumpToInvoice}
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

const CreditTotalsActions = ({
  issued,
  disabled,
  variant,
  labels,
  actionButtonRef,
  onIssue,
  onEdit,
}: {
  issued: boolean;
  disabled: boolean;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
  actionButtonRef: RefObject<HTMLButtonElement | null>;
  onIssue: () => void;
  onEdit: () => void;
}) => (
  <div className="mt-3 flex justify-end">
    {issued ? (
      <button
        ref={actionButtonRef}
        type="button"
        onClick={onEdit}
        className={invoiceCreditActionBtnClass(variant)}
      >
        {labels.editCreditAction}
      </button>
    ) : (
      <button
        ref={actionButtonRef}
        type="button"
        disabled={disabled}
        onClick={onIssue}
        className={invoiceCreditPrimaryBtnClass(variant)}
      >
        {labels.issueCreditAction}
      </button>
    )}
  </div>
);

interface CreditTotalsFooterProps {
  creditTotals: { subtotal: number; tax: number; total: number };
  currency?: string;
  issued: boolean;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
  actionButtonRef: RefObject<HTMLButtonElement | null>;
  onIssue: () => void;
  onEdit: () => void;
}

const CreditTotalsFooter = (p: CreditTotalsFooterProps) => {
  const formattedAdjustment =
    p.creditTotals.total > 0
      ? formatInvoiceCurrency(-p.creditTotals.total, p.currency)
      : `−${formatInvoiceCurrency(0, p.currency)}`;
  const isoSuffix = isIsoCurrencyCode(p.currency) ? ` ${p.currency!.trim()}` : "";

  return (
    <div className="mt-5 ml-auto flex w-full max-w-[280px] flex-col gap-1.5 text-xs">
      <div className="flex items-center justify-between gap-4">
        <span className="text-muted-foreground">{p.labels.subtotalLabel}</span>
        <span className="font-mono text-foreground tabular-nums">
          {formatInvoiceCurrency(p.creditTotals.subtotal, p.currency)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-muted-foreground">{p.labels.taxLabel}</span>
        <span className="font-mono text-foreground tabular-nums">
          {formatInvoiceCurrency(p.creditTotals.tax, p.currency)}
        </span>
      </div>
      <div className="mt-1 flex items-center justify-between gap-4 pt-2.5 text-[13px] font-semibold text-foreground shadow-[inset_0_0.5px_0_var(--ui-border)]">
        <span>{p.labels.adjustmentTotalLabel}</span>
        <span className="font-mono tabular-nums">{formattedAdjustment}</span>
      </div>
      <div className="flex items-center justify-between gap-4 text-[11.5px] text-muted-foreground">
        <span>{p.labels.appliedToInvoiceLabel}</span>
        <span className="font-mono tabular-nums">
          {formattedAdjustment}
          {isoSuffix}
        </span>
      </div>
      <CreditTotalsActions
        issued={p.issued}
        disabled={p.creditTotals.total <= 0}
        variant={p.variant}
        labels={p.labels}
        actionButtonRef={p.actionButtonRef}
        onIssue={p.onIssue}
        onEdit={p.onEdit}
      />
    </div>
  );
};

type CreditLinesListProps = Pick<
  CreditSheetContentProps,
  | "data"
  | "checkedMap"
  | "amountsMap"
  | "issued"
  | "variant"
  | "labels"
  | "onToggleLine"
  | "onCommitAmount"
>;

const CreditLinesListSection = (p: CreditLinesListProps) => (
  <div className="mt-7 flex flex-col gap-2">
    <h3 className={invoiceCreditSectionHeadingClass(p.variant)}>{p.labels.linesToCreditHeading}</h3>
    <div
      className={cn(
        "divide-y divide-border/50",
        p.variant === "classic" &&
          "rounded-xl bg-secondary/40 p-2 shadow-[0_0_0_0.5px_var(--ui-border)]",
      )}
    >
      <div
        className={cn(
          "divide-y divide-border/50",
          p.variant === "classic" &&
            "rounded-lg bg-card px-3 shadow-[0_0_0_0.5px_var(--ui-border)]",
        )}
      >
        {p.data.lines.map((line) => (
          <CreditLineItemRow
            key={line.id}
            line={line}
            currency={p.data.currency}
            checked={p.checkedMap[line.id] !== false}
            amount={p.amountsMap[line.id] ?? Math.max(0, computeLineSubtotal(line))}
            issued={p.issued}
            variant={p.variant}
            labels={p.labels}
            onToggleChecked={() => p.onToggleLine(line.id)}
            onCommitAmount={(next) => p.onCommitAmount(line.id, next)}
          />
        ))}
      </div>
    </div>
  </div>
);

export interface CreditSheetContentProps {
  data: InvoiceCreditData;
  checkedMap: Record<string, boolean>;
  amountsMap: Record<string, number>;
  creditTotals: { subtotal: number; tax: number; total: number };
  issued: boolean;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
  actionButtonRef: RefObject<HTMLButtonElement | null>;
  onJumpToInvoice: () => void;
  onToggleLine: (lineId: string) => void;
  onCommitAmount: (lineId: string, next: number) => void;
  onIssue: () => void;
  onEdit: () => void;
}

export const CreditSheetContent = (props: CreditSheetContentProps) => (
  <>
    <CreditHeaderBand
      data={props.data}
      creditTotal={props.creditTotals.total}
      issued={props.issued}
      labels={props.labels}
    />
    <CreditTermsBlock
      data={props.data}
      variant={props.variant}
      labels={props.labels}
      onJumpToInvoice={props.onJumpToInvoice}
    />
    <CreditLinesListSection
      data={props.data}
      checkedMap={props.checkedMap}
      amountsMap={props.amountsMap}
      issued={props.issued}
      variant={props.variant}
      labels={props.labels}
      onToggleLine={props.onToggleLine}
      onCommitAmount={props.onCommitAmount}
    />
    <CreditTotalsFooter
      creditTotals={props.creditTotals}
      currency={props.data.currency}
      issued={props.issued}
      variant={props.variant}
      labels={props.labels}
      actionButtonRef={props.actionButtonRef}
      onIssue={props.onIssue}
      onEdit={props.onEdit}
    />
  </>
);
