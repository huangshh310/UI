"use client";

import { cn } from "@matt-ui/utils";
import { ArrowDownToLine, Undo2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useId, type KeyboardEvent as ReactKeyboardEvent, type RefObject } from "react";
import type {
  InvoiceCreditDocTab,
  InvoiceCreditLabels,
  InvoiceCreditStyleVariant,
} from "./invoice-credit.types.js";
import { invoiceCreditActionBtnClass } from "./invoice-credit.variants.js";

export const BrandRingMark = () => (
  <span
    aria-hidden="true"
    className="inline-block size-5 shrink-0 rounded-full"
    style={{
      background:
        "conic-gradient(from 210deg, var(--ui-signal), color-mix(in srgb, var(--ui-signal) 35%, white), var(--ui-signal))",
      WebkitMaskImage: "radial-gradient(circle, transparent 42%, black 44%)",
      maskImage: "radial-gradient(circle, transparent 42%, black 44%)",
    }}
  />
);

export interface InvoiceCreditTopBarProps {
  activeTab: InvoiceCreditDocTab;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
  invoiceTabRef: RefObject<HTMLButtonElement | null>;
  creditTabRef: RefObject<HTMLButtonElement | null>;
  onSelectTab: (tab: InvoiceCreditDocTab) => void;
  onDownloadPdf: () => void;
  onJumpToCredit: () => void;
}

const handleTabKeyDown = (
  event: ReactKeyboardEvent<HTMLButtonElement>,
  current: InvoiceCreditDocTab,
  onSelectTab: (tab: InvoiceCreditDocTab) => void,
  invoiceTabRef: RefObject<HTMLButtonElement | null>,
  creditTabRef: RefObject<HTMLButtonElement | null>,
) => {
  const key = event.key;
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
  event.preventDefault();
  const next: InvoiceCreditDocTab =
    key === "Home"
      ? "invoice"
      : key === "End"
        ? "credit"
        : current === "invoice"
          ? "credit"
          : "invoice";
  onSelectTab(next);
  (next === "invoice" ? invoiceTabRef : creditTabRef).current?.focus();
};

const DocSegmentTabButton = ({
  tab,
  label,
  active,
  pillId,
  reduced,
  buttonRef,
  onClick,
  onKeyDown,
}: {
  tab: InvoiceCreditDocTab;
  label: string;
  active: boolean;
  pillId: string;
  reduced: boolean | null;
  buttonRef: RefObject<HTMLButtonElement | null>;
  onClick: () => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}) => (
  <button
    ref={buttonRef}
    type="button"
    role="tab"
    id={`${pillId}-tab-${tab}`}
    aria-selected={active}
    aria-controls={`${pillId}-panel-${tab}`}
    tabIndex={active ? 0 : -1}
    onClick={onClick}
    onKeyDown={onKeyDown}
    className={cn(
      "relative box-border inline-flex h-6.5 cursor-pointer appearance-none items-center justify-center rounded-[6px] border-0 bg-transparent px-3 text-xs font-medium whitespace-nowrap transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
      active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
    )}
  >
    {active && (
      <motion.span
        layoutId={`invoice-credit-seg-${pillId}`}
        transition={reduced ? { duration: 0 } : { duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
        className="absolute inset-0 rounded-[6px] bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]"
      />
    )}
    <span className="relative z-1">{label}</span>
  </button>
);

const DocSegmentControl = (
  props: Pick<
    InvoiceCreditTopBarProps,
    "activeTab" | "labels" | "invoiceTabRef" | "creditTabRef" | "onSelectTab"
  >,
) => {
  const pillId = useId();
  const reduced = useReducedMotion();
  const tabs: readonly {
    tab: InvoiceCreditDocTab;
    label: string;
    ref: RefObject<HTMLButtonElement | null>;
  }[] = [
    { tab: "invoice", label: props.labels.tabInvoice, ref: props.invoiceTabRef },
    { tab: "credit", label: props.labels.tabCredit, ref: props.creditTabRef },
  ];

  return (
    <div
      role="tablist"
      aria-label={props.labels.tabListLabel}
      className="grid grid-cols-2 items-center gap-0.5 rounded-lg bg-secondary/75 p-0.5"
    >
      {tabs.map(({ tab, label, ref }) => (
        <DocSegmentTabButton
          key={tab}
          tab={tab}
          label={label}
          active={props.activeTab === tab}
          pillId={pillId}
          reduced={reduced}
          buttonRef={ref}
          onClick={() => props.onSelectTab(tab)}
          onKeyDown={(ev) =>
            handleTabKeyDown(ev, tab, props.onSelectTab, props.invoiceTabRef, props.creditTabRef)
          }
        />
      ))}
    </div>
  );
};

export const InvoiceCreditTopBar = (props: InvoiceCreditTopBarProps) => (
  <div
    data-slot="invoice-credit-bar"
    className="mb-3 flex flex-wrap items-center justify-between gap-2"
  >
    <DocSegmentControl
      activeTab={props.activeTab}
      labels={props.labels}
      invoiceTabRef={props.invoiceTabRef}
      creditTabRef={props.creditTabRef}
      onSelectTab={props.onSelectTab}
    />
    <div className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        onClick={props.onDownloadPdf}
        className={cn(invoiceCreditActionBtnClass(props.variant), "hidden @[560px]:inline-flex")}
      >
        <ArrowDownToLine className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <span>{props.labels.downloadPdfAction}</span>
      </button>
      {props.activeTab === "invoice" && (
        <button
          type="button"
          onClick={props.onJumpToCredit}
          className={invoiceCreditActionBtnClass(props.variant)}
        >
          <Undo2 className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <span>{props.labels.creditInvoiceAction}</span>
        </button>
      )}
    </div>
  </div>
);
