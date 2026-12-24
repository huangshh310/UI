"use client";

import { DataState } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { InvoiceCreditTopBar } from "./invoice-credit.b-bar.js";
import { InvoiceSheetContent } from "./invoice-credit.c-invoice.js";
import { CreditSheetContent } from "./invoice-credit.d-credit.js";
import { useInvoiceCreditState } from "./invoice-credit.e-state.js";
import type {
  InvoiceCreditData,
  InvoiceCreditProps,
  InvoiceCreditStyleVariant,
} from "./invoice-credit.types.js";
import { invoiceCreditRootClass, invoiceCreditSheetClass } from "./invoice-credit.variants.js";

const SHEET_EASE = [0.22, 1, 0.36, 1] as const;

const stripInvoiceCreditProps = <TSource,>(props: InvoiceCreditProps<TSource>) => {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    onRetry: _onRetry,
    variant: _variant,
    defaultTab: _defaultTab,
    activeTab: _activeTab,
    labels: _labels,
    onTabChange: _onTabChange,
    onDownloadPdf: _onDownloadPdf,
    onIssue: _onIssue,
    className: _className,
    ...rest
  } = props;
  return rest;
};

const StackedDocSheet = ({
  active,
  variant,
  slot,
  children,
}: {
  active: boolean;
  variant: InvoiceCreditStyleVariant;
  slot: string;
  children: ReactNode;
}) => {
  const reduced = useReducedMotion();
  return (
    <motion.div
      role="tabpanel"
      aria-hidden={!active}
      inert={!active}
      data-slot={slot}
      data-active={active ? "true" : undefined}
      initial={false}
      animate={{ y: active ? 0 : -12, scale: active ? 1 : 0.965 }}
      transition={{ duration: reduced ? 0 : 0.62, ease: SHEET_EASE }}
      style={{ transformOrigin: "top center" }}
      className={invoiceCreditSheetClass(variant, active)}
    >
      <motion.div
        initial={false}
        animate={{ opacity: active ? 1 : 0 }}
        transition={{
          duration: reduced ? 0 : active ? 0.36 : 0.2,
          delay: reduced ? 0 : active ? 0.2 : 0,
          ease: SHEET_EASE,
        }}
        className="flex min-w-0 flex-1 flex-col"
      >
        {children}
      </motion.div>
    </motion.div>
  );
};

const InvoiceCreditSheetStack = <TSource,>({
  state,
  data,
  variant,
}: {
  state: ReturnType<typeof useInvoiceCreditState<TSource>>;
  data: InvoiceCreditData;
  variant: InvoiceCreditStyleVariant;
}) => (
  <div data-slot="invoice-credit-stack" className="grid pt-3">
    <StackedDocSheet
      active={state.activeTab === "invoice"}
      variant={variant}
      slot="invoice-credit-invoice-sheet"
    >
      <InvoiceSheetContent
        data={data}
        totals={state.invoiceTotals}
        variant={variant}
        labels={state.labels}
        onJumpToCredit={() => state.selectTab("credit", true)}
      />
    </StackedDocSheet>
    <StackedDocSheet
      active={state.activeTab === "credit"}
      variant={variant}
      slot="invoice-credit-credit-sheet"
    >
      <CreditSheetContent
        data={data}
        checkedMap={state.checkedMap}
        amountsMap={state.amountsMap}
        creditTotals={state.creditTotals}
        issued={state.issued}
        variant={variant}
        labels={state.labels}
        actionButtonRef={state.actionButtonRef}
        onJumpToInvoice={() => state.selectTab("invoice", true)}
        onToggleLine={state.handleToggleLine}
        onCommitAmount={state.handleCommitAmount}
        onIssue={state.handleIssue}
        onEdit={state.handleEdit}
      />
    </StackedDocSheet>
  </div>
);

const InvoiceCreditWorkspace = <TSource,>({
  state,
  variant,
  onDownloadPdf,
}: {
  state: ReturnType<typeof useInvoiceCreditState<TSource>>;
  variant: InvoiceCreditStyleVariant;
  onDownloadPdf?: (doc: "invoice" | "credit") => void;
}) => {
  const data = state.model;
  if (!data) return null;
  return (
    <>
      <InvoiceCreditTopBar
        activeTab={state.activeTab}
        variant={variant}
        labels={state.labels}
        invoiceTabRef={state.invoiceTabRef}
        creditTabRef={state.creditTabRef}
        onSelectTab={(tab) => state.selectTab(tab)}
        onDownloadPdf={() => onDownloadPdf?.(state.activeTab)}
        onJumpToCredit={() => state.selectTab("credit", true)}
      />
      <InvoiceCreditSheetStack state={state} data={data} variant={variant} />
    </>
  );
};

export const InvoiceCredit = <TSource = InvoiceCreditData,>(props: InvoiceCreditProps<TSource>) => {
  const variant: InvoiceCreditStyleVariant = props.variant ?? "clean";
  const state = useInvoiceCreditState(props);

  return (
    <section
      {...stripInvoiceCreditProps(props)}
      aria-label={props["aria-label"] ?? state.labels.regionLabel}
      data-slot="invoice-credit"
      data-variant={variant}
      data-status={state.resolvedStatus}
      aria-busy={state.resolvedStatus === "loading" || undefined}
      className={cn(invoiceCreditRootClass(variant), props.className)}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
      >
        <InvoiceCreditWorkspace
          state={state}
          variant={variant}
          onDownloadPdf={props.onDownloadPdf}
        />
      </DataState>
    </section>
  );
};
