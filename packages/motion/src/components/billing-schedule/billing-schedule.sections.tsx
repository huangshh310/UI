"use client";

import { cn } from "@matt-ui/utils";
import { ArrowRight, Calendar, ChevronDown, Layers, Percent, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { StartDateCalendar } from "./billing-schedule.calendar.js";
import { DropdownTriggerSlot, MenuListbox } from "./billing-schedule.menus.js";
import {
  addMonthsInclusive,
  type BillingView,
  type computeBillingTotals,
  DURATION_VALUES,
  durationMonths,
  isValidIsoDate,
} from "./billing-schedule.model.js";
import type { BillingCatalogItem, BillingDuration } from "./billing-schedule.types.js";
import { bsActionBtn, bsFieldBtn } from "./billing-schedule.variants.js";

function PhaseNameInput({
  phase,
  view,
  onPhaseChange,
}: {
  phase: string;
  view: BillingView;
  onPhaseChange: (next: string) => void;
}) {
  return (
    <span className="inline-grid items-center">
      <span
        aria-hidden="true"
        className="invisible col-start-1 row-start-1 px-1 py-0.5 font-semibold whitespace-pre"
      >
        {phase || view.labels.phasePlaceholder}
      </span>
      <input
        aria-label={view.labels.phaseAria}
        className="col-start-1 row-start-1 w-full min-w-0 rounded px-1 py-0.5 font-semibold text-card-foreground placeholder:font-normal placeholder:text-muted-foreground transition-colors hover:bg-muted/60 focus:bg-muted/60 focus:outline-2 focus:outline-offset-1 focus:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
        disabled={view.disabled}
        onChange={(e) => onPhaseChange(e.target.value)}
        placeholder={view.labels.phasePlaceholder}
        readOnly={view.readOnly}
        required={view.required}
        size={1}
        type="text"
        value={phase}
      />
    </span>
  );
}

export function PhaseSummaryLine({
  phase,
  start,
  duration,
  view,
  onPhaseChange,
}: {
  phase: string;
  start: string;
  duration: BillingDuration;
  view: BillingView;
  onPhaseChange: (next: string) => void;
}) {
  const months = durationMonths(duration);
  const hasStart = isValidIsoDate(start);
  const startLabel = hasStart ? view.formatDate(start) : view.labels.selectDate;
  const endLabel =
    hasStart && months > 0
      ? view.formatDate(addMonthsInclusive(start, months))
      : view.labels.durationLabels[duration];

  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      <PhaseNameInput onPhaseChange={onPhaseChange} phase={phase} view={view} />
      <span aria-hidden="true" className="text-muted-foreground">
        ·
      </span>
      <span className="tabular-nums text-muted-foreground">{startLabel}</span>
      <ArrowRight aria-hidden="true" className="size-3 text-muted-foreground" />
      <motion.span
        key={endLabel}
        animate={{ opacity: 1 }}
        className="tabular-nums text-muted-foreground"
        initial={view.reduced ? false : { opacity: 0 }}
        transition={view.reduced ? { duration: 0 } : { duration: 0.18 }}
      >
        {endLabel}
      </motion.span>
    </div>
  );
}

function StartDateField(p: { start: string; view: BillingView; onChange: (iso: string) => void }) {
  const [open, setOpen] = useState(false);
  const formatted = isValidIsoDate(p.start) ? p.view.formatDate(p.start) : p.view.labels.selectDate;
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium text-muted-foreground">
        {p.view.labels.startDate}
      </span>
      <DropdownTriggerSlot onClose={() => setOpen(false)} open={open}>
        <button
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label={p.view.labels.startDateAria(formatted)}
          className={bsFieldBtn}
          disabled={p.view.disabled || p.view.readOnly}
          onClick={() => setOpen((v) => !v)}
          type="button"
        >
          <span className="tabular-nums">{formatted}</span>
          <Calendar aria-hidden="true" className="size-3.5 text-muted-foreground" />
        </button>
        <StartDateCalendar
          labels={p.view.labels}
          onClose={() => setOpen(false)}
          onSelect={p.onChange}
          open={open}
          value={p.start}
        />
      </DropdownTriggerSlot>
    </div>
  );
}

function DurationField(p: {
  duration: BillingDuration;
  view: BillingView;
  onChange: (next: BillingDuration) => void;
}) {
  const [open, setOpen] = useState(false);
  const dLabel = p.view.labels.durationLabels[p.duration];
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium text-muted-foreground">
        {p.view.labels.duration}
      </span>
      <DropdownTriggerSlot onClose={() => setOpen(false)} open={open}>
        <button
          aria-expanded={open}
          aria-label={p.view.labels.durationAria(dLabel)}
          className={bsFieldBtn}
          disabled={p.view.disabled || p.view.readOnly}
          onClick={() => setOpen((v) => !v)}
          type="button"
        >
          <span>{dLabel}</span>
          <ChevronDown aria-hidden="true" className="size-3.5 text-muted-foreground" />
        </button>
        <MenuListbox<BillingDuration>
          ariaLabel={p.view.labels.durationMenuAria}
          onClose={() => setOpen(false)}
          onSelect={p.onChange}
          open={open}
          options={DURATION_VALUES.map((v) => ({
            value: v,
            label: p.view.labels.durationLabels[v],
          }))}
          selectedValue={p.duration}
        />
      </DropdownTriggerSlot>
    </div>
  );
}

export function ScheduleControlsGrid(p: {
  start: string;
  duration: BillingDuration;
  view: BillingView;
  onStartChange: (iso: string) => void;
  onDurationChange: (next: BillingDuration) => void;
}) {
  return (
    <div
      data-slot="billing-schedule-controls"
      className="grid grid-cols-1 gap-3 px-4 pt-3 pb-3.5 @min-[26rem]/bs:grid-cols-2 group-data-[surface=classic]/bs:mx-3 group-data-[surface=classic]/bs:mt-2 group-data-[surface=classic]/bs:rounded-xl group-data-[surface=classic]/bs:bg-muted/45 group-data-[surface=classic]/bs:px-3"
    >
      <StartDateField onChange={p.onStartChange} start={p.start} view={p.view} />
      <DurationField duration={p.duration} onChange={p.onDurationChange} view={p.view} />
    </div>
  );
}

function AddProductButton({
  catalog,
  view,
  onAddProduct,
}: {
  catalog: readonly BillingCatalogItem[];
  view: BillingView;
  onAddProduct: (item: BillingCatalogItem) => void;
}) {
  const [open, setOpen] = useState(false);
  if (catalog.length === 0) return null;
  const options = catalog.map((item, idx) => ({
    value: String(idx),
    label: item.name,
    sublabel: `${view.currency}${view.formatValue(item.price)} · ${view.labels.repeatLabels[item.repeat]}`,
  }));
  return (
    <DropdownTriggerSlot onClose={() => setOpen(false)} open={open}>
      <button
        aria-expanded={open}
        className={bsActionBtn}
        disabled={view.disabled}
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        <Plus aria-hidden="true" className="size-3.5 text-muted-foreground" />
        <span>{view.labels.addProduct}</span>
      </button>
      <MenuListbox
        ariaLabel={view.labels.catalogAria}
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

export function ScheduleActionBar(p: {
  catalog: readonly BillingCatalogItem[];
  view: BillingView;
  hasDiscount: boolean;
  hasMinimum: boolean;
  onAddProduct: (item: BillingCatalogItem) => void;
  onAddDiscount: () => void;
  onAddMinimum: () => void;
}) {
  if (p.view.readOnly) return null;
  return (
    <div
      data-slot="billing-schedule-actions"
      className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 px-4 py-3 group-data-[surface=classic]/bs:mx-3 group-data-[surface=classic]/bs:my-3 group-data-[surface=classic]/bs:rounded-xl group-data-[surface=classic]/bs:border-t-0 group-data-[surface=classic]/bs:bg-muted/45 group-data-[surface=classic]/bs:px-3 group-data-[surface=classic]/bs:py-2.5"
    >
      <AddProductButton catalog={p.catalog} onAddProduct={p.onAddProduct} view={p.view} />
      <div className="flex flex-wrap items-center gap-2">
        <button
          className={bsActionBtn}
          disabled={p.view.disabled || p.hasDiscount}
          onClick={p.onAddDiscount}
          type="button"
        >
          <Percent aria-hidden="true" className="size-3.5 text-muted-foreground" />
          <span>{p.view.labels.addDiscount}</span>
        </button>
        <button
          className={bsActionBtn}
          disabled={p.view.disabled || p.hasMinimum}
          onClick={p.onAddMinimum}
          type="button"
        >
          <Layers aria-hidden="true" className="size-3.5 text-muted-foreground" />
          <span>{p.view.labels.addMinimum}</span>
        </button>
      </div>
    </div>
  );
}

export function TotalsFooter({
  view,
  totals,
  classic,
}: {
  view: BillingView;
  totals: ReturnType<typeof computeBillingTotals>;
  classic: boolean;
}) {
  const phaseLabel =
    totals.months > 0 ? view.labels.phaseTotalMonths(totals.months) : view.labels.phaseTotal;
  return (
    <div
      aria-live="polite"
      data-slot="billing-schedule-footer"
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums",
        classic ? "px-2.5 pt-2.5 pb-1" : "border-t border-border/70 px-4 py-3",
      )}
    >
      <div className="flex items-baseline gap-2">
        <span className="text-muted-foreground">{view.labels.firstInvoice}</span>
        <strong className="text-sm font-semibold text-card-foreground">
          {view.currency}
          {view.formatValue(totals.firstInvoice)}
        </strong>
      </div>
      {totals.minimumApplies ? (
        <span className="rounded-md bg-card px-2 py-0.5 text-[11px] font-medium text-trail-strong ring-1 ring-trail-strong/35">
          {view.labels.minimumApplies}
        </span>
      ) : null}
      <div className="flex items-baseline gap-2">
        <span className="text-muted-foreground">{phaseLabel}</span>
        <strong className="text-sm font-semibold text-card-foreground">
          {view.currency}
          {view.formatValue(totals.phaseTotal)}
        </strong>
      </div>
    </div>
  );
}
