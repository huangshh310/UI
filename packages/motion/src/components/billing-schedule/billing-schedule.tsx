"use client";

import { cn } from "@matt-ui/utils";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { computeBillingTotals, DEFAULT_CATALOG } from "./billing-schedule.model.js";
import { DiscountLineRow, MinimumLineRow, ProductLineRow } from "./billing-schedule.rows.js";
import {
  PhaseSummaryLine,
  ScheduleActionBar,
  ScheduleControlsGrid,
  TotalsFooter,
} from "./billing-schedule.sections.js";
import { useScheduleController } from "./billing-schedule.state.js";
import type { BillingScheduleLine, BillingScheduleProps } from "./billing-schedule.types.js";
import { bsFrame, bsInner, bsRoot } from "./billing-schedule.variants.js";

function stripBillingProps(raw: BillingScheduleProps) {
  const {
    title: _t,
    phase: _p,
    currency: _c,
    catalog: _ct,
    defaultLines: _dl,
    defaultStart: _ds,
    defaultDuration: _dd,
    onChange: _oc,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function renderScheduleLine(
  line: BillingScheduleLine,
  currency: string,
  reduced: boolean,
  ctrl: ReturnType<typeof useScheduleController>,
) {
  if (line.kind === "product") {
    return (
      <ProductLineRow
        currency={currency}
        key={line.id}
        line={line}
        onRemove={() => ctrl.removeLine(line.id)}
        onUpdate={(patch) => ctrl.updateProduct(line.id, patch)}
        reduced={reduced}
      />
    );
  }
  if (line.kind === "discount") {
    return (
      <DiscountLineRow
        key={line.id}
        line={line}
        onRemove={() => ctrl.removeLine(line.id)}
        onUpdate={(pct) => ctrl.updateDiscount(line.id, pct)}
        reduced={reduced}
      />
    );
  }
  return (
    <MinimumLineRow
      currency={currency}
      key={line.id}
      line={line}
      onRemove={() => ctrl.removeLine(line.id)}
      onUpdate={(amt) => ctrl.updateMinimum(line.id, amt)}
      reduced={reduced}
    />
  );
}

function ScheduleLinesTable({
  currency,
  reduced,
  ctrl,
}: {
  currency: string;
  reduced: boolean;
  ctrl: ReturnType<typeof useScheduleController>;
}) {
  return (
    <div className="border-t border-border/70">
      <table aria-label="计费明细" className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-border/70 text-[10.5px] font-medium tracking-wider text-muted-foreground uppercase">
            <th className="py-2 pr-2 pl-4 font-medium">项目</th>
            <th className="hidden py-2 px-2 font-medium @min-[28rem]/bs:table-cell">重复周期</th>
            <th className="py-2 pr-1 pl-2 text-right font-medium">价格</th>
            <th className="w-8 py-2 pr-2.5 pl-0">
              <span className="sr-only">操作</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <AnimatePresence initial={false}>
            {ctrl.lines.map((line) => renderScheduleLine(line, currency, reduced, ctrl))}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}

function ScheduleHeaderBlock({
  classic,
  title,
  ctrl,
  reduced,
}: {
  classic: boolean;
  title: string;
  ctrl: ReturnType<typeof useScheduleController>;
  reduced: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 px-4 pt-4 pb-1">
      {!classic ? (
        <div className="text-[15px] leading-6 font-semibold tracking-tight text-card-foreground">
          {title}
        </div>
      ) : null}
      <PhaseSummaryLine
        duration={ctrl.duration}
        onPhaseChange={ctrl.updatePhase}
        phase={ctrl.phase}
        reduced={reduced}
        start={ctrl.start}
      />
    </div>
  );
}

export function BillingSchedule(raw: BillingScheduleProps) {
  const reduced = Boolean(useReducedMotion());
  const surface = raw.surface ?? "clean";
  const classic = surface === "classic";
  const title = raw.title ?? "创建计费排期";
  const currency = raw.currency ?? "$";
  const catalog = raw.catalog?.length ? raw.catalog : DEFAULT_CATALOG;
  const ctrl = useScheduleController(raw);
  const totals = computeBillingTotals(ctrl.lines, ctrl.duration);

  return (
    <div
      {...stripBillingProps(raw)}
      className={cn(bsRoot, raw.className)}
      data-slot="billing-schedule"
      data-surface={surface}
    >
      <div className={bsFrame}>
        {classic ? (
          <div className="px-2.5 pt-1 pb-2 text-sm font-semibold text-card-foreground">{title}</div>
        ) : null}
        <div className={bsInner}>
          <ScheduleHeaderBlock classic={classic} ctrl={ctrl} reduced={reduced} title={title} />
          <ScheduleControlsGrid
            duration={ctrl.duration}
            onDurationChange={ctrl.updateDuration}
            onStartChange={ctrl.updateStart}
            start={ctrl.start}
          />
          <ScheduleLinesTable ctrl={ctrl} currency={currency} reduced={reduced} />
          <ScheduleActionBar
            catalog={catalog}
            currency={currency}
            hasDiscount={ctrl.lines.some((l) => l.kind === "discount")}
            hasMinimum={ctrl.lines.some((l) => l.kind === "minimum")}
            onAddDiscount={ctrl.addDiscount}
            onAddMinimum={ctrl.addMinimum}
            onAddProduct={ctrl.addProduct}
          />
          {!classic ? <TotalsFooter classic={false} currency={currency} totals={totals} /> : null}
        </div>
        {classic ? <TotalsFooter classic currency={currency} totals={totals} /> : null}
      </div>
    </div>
  );
}
