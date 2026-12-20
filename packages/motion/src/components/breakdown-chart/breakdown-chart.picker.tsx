"use client";

import { cn } from "@matt-ui/utils";
import { Check, ChevronDown } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type KeyboardEvent, type RefObject, useEffect, useRef, useState } from "react";
import type { BreakdownChartLabels } from "./breakdown-chart.types.js";
import { bcMenuPanel, bcPickerBtn } from "./breakdown-chart.variants.js";

export interface PickerOption {
  value: string;
  label: string;
}

function usePickerDismiss(
  open: boolean,
  ref: RefObject<HTMLDivElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, ref, onClose]);
}

function handlePickerKey(
  e: KeyboardEvent<HTMLDivElement>,
  count: number,
  activeIdx: number,
  setActiveIdx: (next: number) => void,
  onPickIndex: (idx: number) => void,
) {
  const nav: Record<string, number> = {
    ArrowDown: (activeIdx + 1) % count,
    ArrowUp: (activeIdx - 1 + count) % count,
    Home: 0,
    End: count - 1,
  };
  if (Object.hasOwn(nav, e.key)) {
    e.preventDefault();
    setActiveIdx(nav[e.key]!);
    return;
  }
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    onPickIndex(activeIdx);
  }
}

function PickerOptionRow({
  opt,
  selected,
  highlighted,
  onHover,
  onPick,
}: {
  opt: PickerOption;
  selected: boolean;
  highlighted: boolean;
  onHover: () => void;
  onPick: () => void;
}) {
  return (
    <button
      aria-pressed={selected}
      className={cn(
        "m-0 flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-2.5 py-1.5 text-left text-xs transition-colors",
        highlighted
          ? "bg-muted font-medium text-foreground"
          : "bg-transparent text-popover-foreground",
      )}
      onClick={onPick}
      onMouseEnter={onHover}
      type="button"
    >
      <span className="truncate">{opt.label}</span>
      {selected ? (
        <Check aria-hidden="true" className="size-3.5 shrink-0 text-trail-strong" />
      ) : null}
    </button>
  );
}

interface PickerMenuProps {
  ariaLabel: string;
  options: readonly PickerOption[];
  value: string;
  onSelect: (val: string) => void;
  onClose: () => void;
}

function PickerMenuContent(p: PickerMenuProps) {
  const reduced = Boolean(useReducedMotion());
  const [focusIdx, setFocusIdx] = useState(() =>
    Math.max(
      0,
      p.options.findIndex((o) => o.value === p.value),
    ),
  );
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  const pickAt = (idx: number) => {
    const opt = p.options[idx];
    if (opt) p.onSelect(opt.value);
    p.onClose();
  };

  return (
    <motion.div
      ref={panelRef}
      aria-label={p.ariaLabel}
      tabIndex={-1}
      initial={reduced ? false : { opacity: 0, scale: 0.96, y: -4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={reduced ? { duration: 0 } : { duration: 0.14, ease: "easeOut" }}
      onKeyDown={(e) => handlePickerKey(e, p.options.length, focusIdx, setFocusIdx, pickAt)}
      className={bcMenuPanel}
    >
      {p.options.map((opt, idx) => (
        <PickerOptionRow
          highlighted={idx === focusIdx}
          key={opt.value}
          onHover={() => setFocusIdx(idx)}
          onPick={() => pickAt(idx)}
          opt={opt}
          selected={opt.value === p.value}
        />
      ))}
    </motion.div>
  );
}

export function DimensionPicker({
  label,
  value,
  options,
  labels,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly PickerOption[];
  labels: BreakdownChartLabels;
  onChange: (next: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.value === value)?.label ?? value;
  usePickerDismiss(open, wrapRef, () => setOpen(false));

  return (
    <div ref={wrapRef} className="relative flex min-w-0 flex-col gap-1">
      <span className="text-[11px] font-medium text-muted-foreground">{label}</span>
      <button
        aria-expanded={open}
        aria-label={labels.pickerAria(label, current)}
        className={bcPickerBtn}
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        <span className="truncate">{current}</span>
        <ChevronDown aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
      </button>
      <AnimatePresence>
        {open ? (
          <PickerMenuContent
            ariaLabel={labels.pickerOptions(label)}
            onClose={() => setOpen(false)}
            onSelect={onChange}
            options={options}
            value={value}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}
