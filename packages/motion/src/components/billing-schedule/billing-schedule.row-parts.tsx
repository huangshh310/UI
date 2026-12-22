"use client";

import { X } from "lucide-react";
import { motion } from "motion/react";
import { type ReactNode, useState } from "react";
import { type BillingView, parseNumericText } from "./billing-schedule.model.js";

export interface InlineNumericInputProps {
  value: number;
  ariaLabel: string;
  disabled: boolean;
  readOnly: boolean;
  format: (n: number) => string;
  onCommit: (next: number) => void;
}

export function InlineNumericInput(p: InlineNumericInputProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const shown = editing ? draft : p.format(p.value);
  const commit = () => {
    setEditing(false);
    if (!p.disabled && !p.readOnly) p.onCommit(parseNumericText(draft));
  };

  return (
    <span className="inline-grid items-center">
      <span
        aria-hidden="true"
        className="invisible col-start-1 row-start-1 px-1 py-0.5 text-xs font-semibold tabular-nums whitespace-pre"
      >
        {shown || "0"}
      </span>
      <input
        aria-label={p.ariaLabel}
        className="col-start-1 row-start-1 w-full min-w-0 rounded-md border border-transparent bg-transparent px-1 py-0.5 text-right text-xs font-semibold tabular-nums text-card-foreground transition-colors hover:border-border/80 focus:border-border focus:bg-muted/40 focus:outline-2 focus:outline-offset-1 focus:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
        disabled={p.disabled}
        inputMode="decimal"
        onBlur={commit}
        onChange={(e) => setDraft(e.target.value)}
        onFocus={(e) => {
          if (p.readOnly) return;
          setDraft(p.format(p.value));
          setEditing(true);
          e.currentTarget.select();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
        readOnly={p.readOnly}
        size={1}
        type="text"
        value={shown}
      />
    </span>
  );
}

export function RemoveLineButton({
  ariaLabel,
  view,
  onRemove,
}: {
  ariaLabel: string;
  view: BillingView;
  onRemove: () => void;
}) {
  if (view.readOnly) return null;
  return (
    <button
      aria-label={ariaLabel}
      className="m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground opacity-55 transition-all hover:bg-muted hover:text-foreground group-hover/row:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-35"
      disabled={view.disabled}
      onClick={onRemove}
      type="button"
    >
      <X aria-hidden="true" className="size-3.5" />
    </button>
  );
}

export function AnimatedLineRow({ reduced, children }: { reduced: boolean; children: ReactNode }) {
  return (
    <motion.tr
      animate={{ opacity: 1, y: 0 }}
      className="group/row border-b border-border/60 transition-colors hover:bg-muted/35 last:border-b-0"
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
      initial={reduced ? false : { opacity: 0, y: 6 }}
      transition={reduced ? { duration: 0 } : { duration: 0.18, ease: "easeOut" }}
    >
      {children}
    </motion.tr>
  );
}
