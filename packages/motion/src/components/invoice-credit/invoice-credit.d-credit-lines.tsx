"use client";

import { cn } from "@matt-ui/utils";
import { motion, useReducedMotion } from "motion/react";
import { useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import {
  clampCreditAmount,
  computeLineSubtotal,
  formatInvoiceCurrency,
} from "./invoice-credit.a-model.js";
import type {
  InvoiceCreditLabels,
  InvoiceCreditLine,
  InvoiceCreditStyleVariant,
} from "./invoice-credit.types.js";
import {
  invoiceCreditAmountInputClass,
  invoiceCreditCheckboxClass,
} from "./invoice-credit.variants.js";

const AnimatedCheckMark = ({ checked }: { checked: boolean }) => {
  const reduced = useReducedMotion();
  return (
    <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <motion.path
        d="M2.2 6.3 4.8 8.9 9.8 3.4"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
        transition={{ duration: reduced ? 0 : 0.24, ease: "easeOut" }}
      />
    </svg>
  );
};

const CreditLineCheckbox = ({
  checked,
  disabled,
  label,
  onToggle,
}: {
  checked: boolean;
  disabled: boolean;
  label: string;
  onToggle: () => void;
}) => (
  <label className="relative inline-flex size-4 shrink-0 items-center justify-center">
    <input
      type="checkbox"
      aria-label={label}
      checked={checked}
      disabled={disabled}
      onChange={onToggle}
      className="peer sr-only"
    />
    <span
      className={cn(
        invoiceCreditCheckboxClass(checked, disabled),
        "peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
      )}
    >
      <AnimatedCheckMark checked={checked} />
    </span>
  </label>
);

const CreditLineAmountInput = ({
  line,
  maxAmount,
  value,
  disabled,
  variant,
  labels,
  onCommit,
}: {
  line: InvoiceCreditLine;
  maxAmount: number;
  value: number;
  disabled: boolean;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
  onCommit: (next: number) => void;
}) => {
  const formatted = value.toFixed(2);
  const [editingText, setEditingText] = useState<string | null>(null);

  const commitDraft = (raw: string) => {
    onCommit(clampCreditAmount(raw, maxAmount, value));
    setEditingText(null);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitDraft(editingText ?? formatted);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setEditingText(null);
    }
  };

  return (
    <input
      type="text"
      inputMode="decimal"
      aria-label={labels.creditAmountInputLabel(line.name)}
      disabled={disabled}
      value={editingText ?? formatted}
      onFocus={() => setEditingText(formatted)}
      onChange={(event) => setEditingText(event.target.value)}
      onBlur={() => {
        if (editingText !== null) commitDraft(editingText);
      }}
      onKeyDown={handleKeyDown}
      className={invoiceCreditAmountInputClass(variant)}
    />
  );
};

export interface CreditLineItemRowProps {
  line: InvoiceCreditLine;
  currency?: string;
  checked: boolean;
  amount: number;
  issued: boolean;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
  onToggleChecked: () => void;
  onCommitAmount: (next: number) => void;
}

export const CreditLineItemRow = (props: CreditLineItemRowProps) => {
  const maxAmount = Math.max(0, computeLineSubtotal(props.line));
  return (
    <div className="grid min-h-12 grid-cols-[16px_minmax(0,1fr)_auto] items-center gap-3 py-2 @[560px]:grid-cols-[16px_minmax(0,1fr)_auto_auto]">
      <CreditLineCheckbox
        checked={props.checked}
        disabled={props.issued}
        label={props.labels.creditLineCheckboxLabel(props.line.name)}
        onToggle={props.onToggleChecked}
      />
      <span
        className={cn(
          "truncate text-[13px] font-medium text-foreground transition-opacity duration-(--ui-duration-fast)",
          !props.checked && "opacity-45",
        )}
      >
        {props.line.name}
      </span>
      <span
        className={cn(
          "hidden font-mono text-xs text-muted-foreground tabular-nums transition-opacity duration-(--ui-duration-fast) @[560px]:inline",
          !props.checked && "opacity-45",
        )}
      >
        {formatInvoiceCurrency(maxAmount, props.currency)}
      </span>
      <CreditLineAmountInput
        line={props.line}
        maxAmount={maxAmount}
        value={props.amount}
        disabled={props.issued || !props.checked}
        variant={props.variant}
        labels={props.labels}
        onCommit={props.onCommitAmount}
      />
    </div>
  );
};
