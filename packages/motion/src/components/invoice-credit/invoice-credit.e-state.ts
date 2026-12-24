"use client";

import { resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { useRef, useState } from "react";
import {
  computeCreditTotals,
  computeInvoiceTotals,
  DEFAULT_INVOICE_CREDIT_LABELS,
  isInvoiceCreditEmpty,
  normalizeInvoiceCreditData,
} from "./invoice-credit.a-model.js";
import type { InvoiceCreditDocTab, InvoiceCreditProps } from "./invoice-credit.types.js";

const focusRef = (ref: { current: HTMLButtonElement | null }) =>
  queueMicrotask(() => ref.current?.focus());

export const useInvoiceCreditState = <TSource>(props: InvoiceCreditProps<TSource>) => {
  const adapted = useAdaptedData(props);
  const model = normalizeInvoiceCreditData(adapted);
  const labels = { ...DEFAULT_INVOICE_CREDIT_LABELS, ...props.labels };
  const [innerTab, setInnerTab] = useState<InvoiceCreditDocTab>(props.defaultTab ?? "invoice");
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [amountsMap, setAmountsMap] = useState<Record<string, number>>({});
  const [issued, setIssued] = useState(false);
  const invoiceTabRef = useRef<HTMLButtonElement>(null);
  const creditTabRef = useRef<HTMLButtonElement>(null);
  const actionButtonRef = useRef<HTMLButtonElement>(null);

  const activeTab = props.activeTab ?? innerTab;
  const lines = model?.lines ?? [];
  const invoiceTotals = computeInvoiceTotals(lines);
  const creditTotals = computeCreditTotals(lines, checkedMap, amountsMap);

  const selectTab = (tab: InvoiceCreditDocTab, focusTarget?: boolean) => {
    setInnerTab(tab);
    props.onTabChange?.(tab);
    if (focusTarget) focusRef(tab === "invoice" ? invoiceTabRef : creditTabRef);
  };

  const handleIssue = () => {
    if (creditTotals.total <= 0) return;
    setIssued(true);
    props.onIssue?.(creditTotals.creditsById, creditTotals.total);
    focusRef(actionButtonRef);
  };

  return {
    model,
    labels,
    activeTab,
    checkedMap,
    amountsMap,
    issued,
    invoiceTotals,
    creditTotals,
    invoiceTabRef,
    creditTabRef,
    actionButtonRef,
    resolvedStatus: resolveDataStatus(props.status, isInvoiceCreditEmpty(model)),
    selectTab,
    handleToggleLine: (id: string) => setCheckedMap((p) => ({ ...p, [id]: p[id] === false })),
    handleCommitAmount: (id: string, next: number) => setAmountsMap((p) => ({ ...p, [id]: next })),
    handleIssue,
    handleEdit: () => {
      setIssued(false);
      focusRef(actionButtonRef);
    },
  };
};
