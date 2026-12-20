"use client";

import { ChevronDown, Layers, Percent, Repeat, X } from "lucide-react";
import { motion } from "motion/react";
import { type ReactNode, useState } from "react";
import { DropdownTriggerSlot, MenuListbox } from "./billing-schedule.menus.js";
import {
  formatAmount,
  parseNumericText,
  REPEAT_OPTIONS,
  repeatMeta,
  TIMING_OPTIONS,
  timingLabel,
} from "./billing-schedule.model.js";
import type {
  BillingDiscountLine,
  BillingMinimumLine,
  BillingProductLine,
  BillingRepeat,
  BillingTiming,
} from "./billing-schedule.types.js";

function InlineNumericInput({
  value,
  ariaLabel,
  format,
  onCommit,
}: {
  value: number;
  ariaLabel: string;
  format: (n: number) => string;
  onCommit: (next: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const shown = editing ? draft : format(value);

  const commit = () => {
    setEditing(false);
    onCommit(parseNumericText(draft));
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
        aria-label={ariaLabel}
        className="col-start-1 row-start-1 w-full min-w-0 rounded-md border border-transparent bg-transparent px-1 py-0.5 text-right text-xs font-semibold tabular-nums text-card-foreground transition-colors hover:border-border/80 focus:border-border focus:bg-muted/40 focus:outline-2 focus:outline-offset-1 focus:outline-ring"
        inputMode="decimal"
        onBlur={commit}
        onChange={(e) => setDraft(e.target.value)}
        onFocus={(e) => {
          setDraft(format(value));
          setEditing(true);
          e.currentTarget.select();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
        size={1}
        type="text"
        value={shown}
      />
    </span>
  );
}

function RemoveLineButton({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      aria-label={`移除 ${label}`}
      className="m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground opacity-55 transition-all hover:bg-muted hover:text-foreground group-hover/row:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
      onClick={onRemove}
      type="button"
    >
      <X aria-hidden="true" className="size-3.5" />
    </button>
  );
}

function AnimatedLineRow({ reduced, children }: { reduced: boolean; children: ReactNode }) {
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

function ProductRepeatCell({
  line,
  onUpdate,
}: {
  line: BillingProductLine;
  onUpdate: (patch: Partial<BillingProductLine>) => void;
}) {
  const [open, setOpen] = useState(false);
  const rMeta = repeatMeta(line.repeat);
  return (
    <DropdownTriggerSlot onClose={() => setOpen(false)} open={open}>
      <button
        aria-expanded={open}
        aria-label={`${line.name} 重复周期：${rMeta.label}`}
        className="m-0 inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-transparent px-1.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        <Repeat aria-hidden="true" className="size-3" />
        <span>{rMeta.label}</span>
        <ChevronDown aria-hidden="true" className="size-3" />
      </button>
      <MenuListbox<BillingRepeat>
        ariaLabel={`${line.name} 重复周期选项`}
        onClose={() => setOpen(false)}
        onSelect={(repeat) => onUpdate({ repeat })}
        open={open}
        options={REPEAT_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
        selectedValue={line.repeat}
      />
    </DropdownTriggerSlot>
  );
}

function ProductPriceCell({
  line,
  currency,
  unit,
  onUpdate,
}: {
  line: BillingProductLine;
  currency: string;
  unit: string;
  onUpdate: (patch: Partial<BillingProductLine>) => void;
}) {
  const [timingOpen, setTimingOpen] = useState(false);
  return (
    <div className="flex flex-col items-end gap-0.5">
      <div className="flex items-center justify-end gap-0.5">
        <span className="text-xs font-semibold text-card-foreground">{currency}</span>
        <InlineNumericInput
          ariaLabel={`${line.name} 价格`}
          format={formatAmount}
          onCommit={(price) => onUpdate({ price })}
          value={line.price}
        />
        <span className="ml-0.5 text-[11px] text-muted-foreground">{unit}</span>
      </div>
      <DropdownTriggerSlot onClose={() => setTimingOpen(false)} open={timingOpen}>
        <button
          aria-expanded={timingOpen}
          aria-label={`${line.name} 计费时机：${timingLabel(line.billed)}`}
          className="m-0 inline-flex cursor-pointer appearance-none items-center gap-1 rounded border-0 bg-transparent px-1 py-0.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          onClick={() => setTimingOpen((v) => !v)}
          type="button"
        >
          <span>{timingLabel(line.billed)}</span>
          <ChevronDown aria-hidden="true" className="size-3" />
        </button>
        <MenuListbox<BillingTiming>
          align="end"
          ariaLabel={`${line.name} 计费时机选项`}
          onClose={() => setTimingOpen(false)}
          onSelect={(billed) => onUpdate({ billed })}
          open={timingOpen}
          options={TIMING_OPTIONS}
          selectedValue={line.billed}
        />
      </DropdownTriggerSlot>
    </div>
  );
}

export function ProductLineRow({
  line,
  currency,
  reduced,
  onUpdate,
  onRemove,
}: {
  line: BillingProductLine;
  currency: string;
  reduced: boolean;
  onUpdate: (patch: Partial<BillingProductLine>) => void;
  onRemove: () => void;
}) {
  const rMeta = repeatMeta(line.repeat);
  return (
    <AnimatedLineRow reduced={reduced}>
      <td className="py-3 pr-2 pl-4 align-middle text-xs font-semibold text-card-foreground">
        {line.name}
      </td>
      <td className="hidden py-3 px-2 align-middle @min-[28rem]/bs:table-cell">
        <ProductRepeatCell line={line} onUpdate={onUpdate} />
      </td>
      <td className="py-2.5 pr-1 pl-2 text-right align-middle">
        <ProductPriceCell currency={currency} line={line} onUpdate={onUpdate} unit={rMeta.unit} />
      </td>
      <td className="w-8 py-2.5 pr-2.5 pl-0 text-right align-middle">
        <RemoveLineButton label={line.name} onRemove={onRemove} />
      </td>
    </AnimatedLineRow>
  );
}

export function DiscountLineRow({
  line,
  reduced,
  onUpdate,
  onRemove,
}: {
  line: BillingDiscountLine;
  reduced: boolean;
  onUpdate: (percent: number) => void;
  onRemove: () => void;
}) {
  return (
    <AnimatedLineRow reduced={reduced}>
      <td className="py-3 pr-2 pl-4 align-middle text-xs font-semibold text-card-foreground">
        <span
          aria-hidden="true"
          className="mr-2 inline-flex size-5 items-center justify-center rounded-md bg-muted align-middle text-muted-foreground"
        >
          <Percent className="size-3" />
        </span>
        折扣
      </td>
      <td className="hidden py-3 px-2 align-middle text-xs text-muted-foreground @min-[28rem]/bs:table-cell">
        整个阶段
      </td>
      <td className="py-2.5 pr-1 pl-2 text-right align-middle">
        <div className="flex items-center justify-end gap-0.5">
          <InlineNumericInput
            ariaLabel="阶段折扣百分比"
            format={(n) => String(Math.min(100, Math.round(n)))}
            onCommit={(n) => onUpdate(Math.min(100, Math.round(n)))}
            value={line.percent}
          />
          <span className="text-xs font-semibold text-card-foreground">%</span>
          <span className="ml-0.5 text-[11px] text-muted-foreground">优惠</span>
        </div>
      </td>
      <td className="w-8 py-2.5 pr-2.5 pl-0 text-right align-middle">
        <RemoveLineButton label="折扣" onRemove={onRemove} />
      </td>
    </AnimatedLineRow>
  );
}

export function MinimumLineRow({
  line,
  currency,
  reduced,
  onUpdate,
  onRemove,
}: {
  line: BillingMinimumLine;
  currency: string;
  reduced: boolean;
  onUpdate: (amount: number) => void;
  onRemove: () => void;
}) {
  return (
    <AnimatedLineRow reduced={reduced}>
      <td className="py-3 pr-2 pl-4 align-middle text-xs font-semibold text-card-foreground">
        <span
          aria-hidden="true"
          className="mr-2 inline-flex size-5 items-center justify-center rounded-md bg-muted align-middle text-muted-foreground"
        >
          <Layers className="size-3" />
        </span>
        最低承诺消费
      </td>
      <td className="hidden py-3 px-2 align-middle text-xs text-muted-foreground @min-[28rem]/bs:table-cell">
        每阶段
      </td>
      <td className="py-2.5 pr-1 pl-2 text-right align-middle">
        <div className="flex items-center justify-end gap-0.5">
          <span className="text-xs font-semibold text-card-foreground">{currency}</span>
          <InlineNumericInput
            ariaLabel="最低承诺消费金额"
            format={formatAmount}
            onCommit={onUpdate}
            value={line.amount}
          />
          <span className="ml-0.5 text-[11px] text-muted-foreground">保底</span>
        </div>
      </td>
      <td className="w-8 py-2.5 pr-2.5 pl-0 text-right align-middle">
        <RemoveLineButton label="最低承诺消费" onRemove={onRemove} />
      </td>
    </AnimatedLineRow>
  );
}
