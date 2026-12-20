"use client";

import { cn } from "@matt-ui/utils";
import { ArrowRight, Calendar, ChevronDown, Layers, Percent, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { StartDateCalendar } from "./billing-schedule.calendar.js";
import { DropdownTriggerSlot, MenuListbox } from "./billing-schedule.menus.js";
import {
  addMonthsInclusive,
  type computeBillingTotals,
  DURATION_OPTIONS,
  durationLabel,
  durationMonths,
  formatAmount,
  formatShortDate,
  repeatMeta,
} from "./billing-schedule.model.js";
import type { BillingCatalogItem, BillingDuration } from "./billing-schedule.types.js";
import { bsActionBtn, bsFieldBtn } from "./billing-schedule.variants.js";

export function PhaseSummaryLine({
  phase,
  start,
  duration,
  reduced,
  onPhaseChange,
}: {
  phase: string;
  start: string;
  duration: BillingDuration;
  reduced: boolean;
  onPhaseChange: (next: string) => void;
}) {
  const months = durationMonths(duration);
  const endLabel = months > 0 ? formatShortDate(addMonthsInclusive(start, months)) : "里程碑";
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      <span className="inline-grid items-center">
        <span
          aria-hidden="true"
          className="invisible col-start-1 row-start-1 px-1 py-0.5 font-semibold whitespace-pre"
        >
          {phase || "阶段名称"}
        </span>
        <input
          aria-label="阶段名称"
          className="col-start-1 row-start-1 w-full min-w-0 rounded px-1 py-0.5 font-semibold text-card-foreground transition-colors hover:bg-muted/60 focus:bg-muted/60 focus:outline-2 focus:outline-offset-1 focus:outline-ring"
          onChange={(e) => onPhaseChange(e.target.value)}
          size={1}
          type="text"
          value={phase}
        />
      </span>
      <span aria-hidden="true" className="text-muted-foreground">
        ·
      </span>
      <span className="tabular-nums text-muted-foreground">{formatShortDate(start)}</span>
      <ArrowRight aria-hidden="true" className="size-3 text-muted-foreground" />
      <motion.span
        key={endLabel}
        animate={{ opacity: 1 }}
        className="tabular-nums text-muted-foreground"
        initial={reduced ? false : { opacity: 0 }}
        transition={reduced ? { duration: 0 } : { duration: 0.18 }}
      >
        {endLabel}
      </motion.span>
    </div>
  );
}

function StartDateField({ start, onChange }: { start: string; onChange: (iso: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium text-muted-foreground">开始日期</span>
      <DropdownTriggerSlot onClose={() => setOpen(false)} open={open}>
        <button
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label={`开始日期：${formatShortDate(start)}`}
          className={bsFieldBtn}
          onClick={() => setOpen((v) => !v)}
          type="button"
        >
          <span className="tabular-nums">{formatShortDate(start)}</span>
          <Calendar aria-hidden="true" className="size-3.5 text-muted-foreground" />
        </button>
        <StartDateCalendar
          onClose={() => setOpen(false)}
          onSelect={onChange}
          open={open}
          value={start}
        />
      </DropdownTriggerSlot>
    </div>
  );
}

function DurationField({
  duration,
  onChange,
}: {
  duration: BillingDuration;
  onChange: (next: BillingDuration) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium text-muted-foreground">持续周期</span>
      <DropdownTriggerSlot onClose={() => setOpen(false)} open={open}>
        <button
          aria-expanded={open}
          aria-label={`持续周期：${durationLabel(duration)}`}
          className={bsFieldBtn}
          onClick={() => setOpen((v) => !v)}
          type="button"
        >
          <span>{durationLabel(duration)}</span>
          <ChevronDown aria-hidden="true" className="size-3.5 text-muted-foreground" />
        </button>
        <MenuListbox<BillingDuration>
          ariaLabel="持续周期选项"
          onClose={() => setOpen(false)}
          onSelect={onChange}
          open={open}
          options={DURATION_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          selectedValue={duration}
        />
      </DropdownTriggerSlot>
    </div>
  );
}

export function ScheduleControlsGrid({
  start,
  duration,
  onStartChange,
  onDurationChange,
}: {
  start: string;
  duration: BillingDuration;
  onStartChange: (iso: string) => void;
  onDurationChange: (next: BillingDuration) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 px-4 pt-3 pb-3.5 @min-[26rem]/bs:grid-cols-2 group-data-[surface=classic]/bs:mx-3 group-data-[surface=classic]/bs:mt-2 group-data-[surface=classic]/bs:rounded-xl group-data-[surface=classic]/bs:bg-muted/45 group-data-[surface=classic]/bs:px-3">
      <StartDateField onChange={onStartChange} start={start} />
      <DurationField duration={duration} onChange={onDurationChange} />
    </div>
  );
}

function AddProductButton({
  catalog,
  currency,
  onAddProduct,
}: {
  catalog: readonly BillingCatalogItem[];
  currency: string;
  onAddProduct: (item: BillingCatalogItem) => void;
}) {
  const [open, setOpen] = useState(false);
  const options = catalog.map((item, idx) => ({
    value: String(idx),
    label: item.name,
    sublabel: `${currency}${formatAmount(item.price)} · ${repeatMeta(item.repeat).label}`,
  }));
  return (
    <DropdownTriggerSlot onClose={() => setOpen(false)} open={open}>
      <button
        aria-expanded={open}
        className={bsActionBtn}
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        <Plus aria-hidden="true" className="size-3.5 text-muted-foreground" />
        <span>添加产品</span>
      </button>
      <MenuListbox
        ariaLabel="产品目录"
        onClose={() => setOpen(false)}
        onSelect={(val) => {
          const item = catalog[Number(val)];
          if (item) onAddProduct(item);
        }}
        open={open}
        options={options}
        placement="top"
      />
    </DropdownTriggerSlot>
  );
}

export function ScheduleActionBar({
  catalog,
  currency,
  hasDiscount,
  hasMinimum,
  onAddProduct,
  onAddDiscount,
  onAddMinimum,
}: {
  catalog: readonly BillingCatalogItem[];
  currency: string;
  hasDiscount: boolean;
  hasMinimum: boolean;
  onAddProduct: (item: BillingCatalogItem) => void;
  onAddDiscount: () => void;
  onAddMinimum: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 px-4 py-3 group-data-[surface=classic]/bs:mx-3 group-data-[surface=classic]/bs:my-3 group-data-[surface=classic]/bs:rounded-xl group-data-[surface=classic]/bs:border-t-0 group-data-[surface=classic]/bs:bg-muted/45 group-data-[surface=classic]/bs:px-3 group-data-[surface=classic]/bs:py-2.5">
      <AddProductButton catalog={catalog} currency={currency} onAddProduct={onAddProduct} />
      <div className="flex flex-wrap items-center gap-2">
        <button
          className={bsActionBtn}
          disabled={hasDiscount}
          onClick={onAddDiscount}
          type="button"
        >
          <Percent aria-hidden="true" className="size-3.5 text-muted-foreground" />
          <span>添加折扣</span>
        </button>
        <button className={bsActionBtn} disabled={hasMinimum} onClick={onAddMinimum} type="button">
          <Layers aria-hidden="true" className="size-3.5 text-muted-foreground" />
          <span>添加最低消费</span>
        </button>
      </div>
    </div>
  );
}

export function TotalsFooter({
  currency,
  totals,
  classic,
}: {
  currency: string;
  totals: ReturnType<typeof computeBillingTotals>;
  classic: boolean;
}) {
  const phaseLabel = totals.months > 0 ? `阶段总计（${totals.months} 个月）` : "阶段总计";
  return (
    <div
      aria-live="polite"
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums",
        classic ? "px-2.5 pt-2.5 pb-1" : "border-t border-border/70 px-4 py-3",
      )}
    >
      <div className="flex items-baseline gap-2">
        <span className="text-muted-foreground">首期账单</span>
        <strong className="text-sm font-semibold text-card-foreground">
          {currency}
          {formatAmount(totals.firstInvoice)}
        </strong>
      </div>
      {totals.minimumApplies ? (
        <span className="rounded-md bg-card px-2 py-0.5 text-[11px] font-medium text-trail-strong ring-1 ring-trail-strong/35">
          适用最低消费
        </span>
      ) : null}
      <div className="flex items-baseline gap-2">
        <span className="text-muted-foreground">{phaseLabel}</span>
        <strong className="text-sm font-semibold text-card-foreground">
          {currency}
          {formatAmount(totals.phaseTotal)}
        </strong>
      </div>
    </div>
  );
}
