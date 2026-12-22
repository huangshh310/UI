"use client";

import { ChevronDown, Layers, Percent, Repeat } from "lucide-react";
import { useState } from "react";
import { DropdownTriggerSlot, MenuListbox } from "./billing-schedule.menus.js";
import { type BillingView, REPEAT_VALUES, TIMING_VALUES } from "./billing-schedule.model.js";
import {
  AnimatedLineRow,
  InlineNumericInput,
  RemoveLineButton,
} from "./billing-schedule.row-parts.js";
import type {
  BillingDiscountLine,
  BillingMinimumLine,
  BillingProductLine,
  BillingRepeat,
  BillingTiming,
} from "./billing-schedule.types.js";

function ProductRepeatCell({
  line,
  view,
  onUpdate,
}: {
  line: BillingProductLine;
  view: BillingView;
  onUpdate: (patch: Partial<BillingProductLine>) => void;
}) {
  const [open, setOpen] = useState(false);
  const label = view.labels.repeatLabels[line.repeat];
  return (
    <DropdownTriggerSlot onClose={() => setOpen(false)} open={open}>
      <button
        aria-expanded={open}
        aria-label={view.labels.repeatButtonAria(line.name, label)}
        className="m-0 inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-transparent px-1.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
        disabled={view.disabled || view.readOnly}
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        <Repeat aria-hidden="true" className="size-3" />
        <span>{label}</span>
        <ChevronDown aria-hidden="true" className="size-3" />
      </button>
      <MenuListbox<BillingRepeat>
        ariaLabel={view.labels.repeatMenuAria(line.name)}
        onClose={() => setOpen(false)}
        onSelect={(repeat) => onUpdate({ repeat })}
        open={open}
        options={REPEAT_VALUES.map((v) => ({ value: v, label: view.labels.repeatLabels[v] }))}
        selectedValue={line.repeat}
      />
    </DropdownTriggerSlot>
  );
}

function ProductTimingMenu({
  line,
  view,
  onUpdate,
}: {
  line: BillingProductLine;
  view: BillingView;
  onUpdate: (patch: Partial<BillingProductLine>) => void;
}) {
  const [open, setOpen] = useState(false);
  const tLabel = view.labels.timingLabels[line.billed];
  return (
    <DropdownTriggerSlot onClose={() => setOpen(false)} open={open}>
      <button
        aria-expanded={open}
        aria-label={view.labels.timingButtonAria(line.name, tLabel)}
        className="m-0 inline-flex cursor-pointer appearance-none items-center gap-1 rounded border-0 bg-transparent px-1 py-0.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
        disabled={view.disabled || view.readOnly}
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        <span>{tLabel}</span>
        <ChevronDown aria-hidden="true" className="size-3" />
      </button>
      <MenuListbox<BillingTiming>
        align="end"
        ariaLabel={view.labels.timingMenuAria(line.name)}
        onClose={() => setOpen(false)}
        onSelect={(billed) => onUpdate({ billed })}
        open={open}
        options={TIMING_VALUES.map((v) => ({ value: v, label: view.labels.timingLabels[v] }))}
        selectedValue={line.billed}
      />
    </DropdownTriggerSlot>
  );
}

function ProductPriceCell({
  line,
  view,
  onUpdate,
}: {
  line: BillingProductLine;
  view: BillingView;
  onUpdate: (patch: Partial<BillingProductLine>) => void;
}) {
  return (
    <div className="flex flex-col items-end gap-0.5">
      <div className="flex items-center justify-end gap-0.5">
        <span className="text-xs font-semibold text-card-foreground">{view.currency}</span>
        <InlineNumericInput
          ariaLabel={view.labels.priceAria(line.name)}
          disabled={view.disabled}
          format={view.formatValue}
          onCommit={(price) => onUpdate({ price })}
          readOnly={view.readOnly}
          value={line.price}
        />
        <span className="ml-0.5 text-[11px] text-muted-foreground">
          {view.labels.repeatUnits[line.repeat]}
        </span>
      </div>
      <ProductTimingMenu line={line} onUpdate={onUpdate} view={view} />
    </div>
  );
}

export function ProductLineRow({
  line,
  view,
  onUpdate,
  onRemove,
}: {
  line: BillingProductLine;
  view: BillingView;
  onUpdate: (patch: Partial<BillingProductLine>) => void;
  onRemove: () => void;
}) {
  return (
    <AnimatedLineRow reduced={view.reduced}>
      <td className="py-3 pr-2 pl-4 align-middle text-xs font-semibold text-card-foreground">
        {line.name}
      </td>
      <td className="hidden py-3 px-2 align-middle @min-[28rem]/bs:table-cell">
        <ProductRepeatCell line={line} onUpdate={onUpdate} view={view} />
      </td>
      <td className="py-2.5 pr-1 pl-2 text-right align-middle">
        <ProductPriceCell line={line} onUpdate={onUpdate} view={view} />
      </td>
      <td className="w-8 py-2.5 pr-2.5 pl-0 text-right align-middle">
        <RemoveLineButton
          ariaLabel={view.labels.removeItem(line.name)}
          onRemove={onRemove}
          view={view}
        />
      </td>
    </AnimatedLineRow>
  );
}

interface DiscountRowProps {
  line: BillingDiscountLine;
  view: BillingView;
  onUpdate: (percent: number) => void;
  onRemove: () => void;
}

export function DiscountLineRow({ line, view, onUpdate, onRemove }: DiscountRowProps) {
  return (
    <AnimatedLineRow reduced={view.reduced}>
      <td className="py-3 pr-2 pl-4 align-middle text-xs font-semibold text-card-foreground">
        <span
          aria-hidden="true"
          className="mr-2 inline-flex size-5 items-center justify-center rounded-md bg-muted align-middle text-muted-foreground"
        >
          <Percent className="size-3" />
        </span>
        {view.labels.discountLabel}
      </td>
      <td className="hidden py-3 px-2 align-middle text-xs text-muted-foreground @min-[28rem]/bs:table-cell">
        {view.labels.discountScope}
      </td>
      <td className="py-2.5 pr-1 pl-2 text-right align-middle">
        <div className="flex items-center justify-end gap-0.5">
          <InlineNumericInput
            ariaLabel={view.labels.discountAria}
            disabled={view.disabled}
            format={(n) => String(Math.min(100, Math.round(n)))}
            onCommit={(n) => onUpdate(Math.min(100, Math.round(n)))}
            readOnly={view.readOnly}
            value={line.percent}
          />
          <span className="text-xs font-semibold text-card-foreground">%</span>
          <span className="ml-0.5 text-[11px] text-muted-foreground">
            {view.labels.discountSuffix}
          </span>
        </div>
      </td>
      <td className="w-8 py-2.5 pr-2.5 pl-0 text-right align-middle">
        <RemoveLineButton
          ariaLabel={view.labels.removeItem(view.labels.discountLabel)}
          onRemove={onRemove}
          view={view}
        />
      </td>
    </AnimatedLineRow>
  );
}

interface MinimumRowProps {
  line: BillingMinimumLine;
  view: BillingView;
  onUpdate: (amount: number) => void;
  onRemove: () => void;
}

export function MinimumLineRow({ line, view, onUpdate, onRemove }: MinimumRowProps) {
  return (
    <AnimatedLineRow reduced={view.reduced}>
      <td className="py-3 pr-2 pl-4 align-middle text-xs font-semibold text-card-foreground">
        <span
          aria-hidden="true"
          className="mr-2 inline-flex size-5 items-center justify-center rounded-md bg-muted align-middle text-muted-foreground"
        >
          <Layers className="size-3" />
        </span>
        {view.labels.minimumLabel}
      </td>
      <td className="hidden py-3 px-2 align-middle text-xs text-muted-foreground @min-[28rem]/bs:table-cell">
        {view.labels.minimumScope}
      </td>
      <td className="py-2.5 pr-1 pl-2 text-right align-middle">
        <div className="flex items-center justify-end gap-0.5">
          <span className="text-xs font-semibold text-card-foreground">{view.currency}</span>
          <InlineNumericInput
            ariaLabel={view.labels.minimumAria}
            disabled={view.disabled}
            format={view.formatValue}
            onCommit={onUpdate}
            readOnly={view.readOnly}
            value={line.amount}
          />
          <span className="ml-0.5 text-[11px] text-muted-foreground">
            {view.labels.minimumSuffix}
          </span>
        </div>
      </td>
      <td className="w-8 py-2.5 pr-2.5 pl-0 text-right align-middle">
        <RemoveLineButton
          ariaLabel={view.labels.removeItem(view.labels.minimumLabel)}
          onRemove={onRemove}
          view={view}
        />
      </td>
    </AnimatedLineRow>
  );
}
