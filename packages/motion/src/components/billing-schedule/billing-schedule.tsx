"use client";

import { cn } from "@matt-ui/utils";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { useId, useMemo, type ReactNode } from "react";
import {
  type BillingView,
  computeBillingTotals,
  DEFAULT_BILLING_SCHEDULE_LABELS,
  formatAmount,
  formatShortDate,
} from "./billing-schedule.model.js";
import { DiscountLineRow, MinimumLineRow, ProductLineRow } from "./billing-schedule.rows.js";
import {
  PhaseSummaryLine,
  ScheduleActionBar,
  ScheduleControlsGrid,
  TotalsFooter,
} from "./billing-schedule.sections.js";
import { useScheduleController } from "./billing-schedule.state.js";
import type {
  BillingCatalogItem,
  BillingScheduleLabels,
  BillingScheduleLine,
  BillingScheduleProps,
} from "./billing-schedule.types.js";
import { bsFrame, bsInner, bsRoot } from "./billing-schedule.variants.js";

const NO_CATALOG: readonly BillingCatalogItem[] = [];

function stripBillingProps(raw: BillingScheduleProps) {
  const {
    title: _t,
    currency: _c,
    catalog: _ct,
    value: _v,
    defaultValue: _dv,
    onValueChange: _ovc,
    surface: _sf,
    disabled: _d,
    readOnly: _ro,
    required: _rq,
    error: _e,
    formatValue: _fv,
    formatDate: _fd,
    labels: _l,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function mergeLabels(custom?: Partial<BillingScheduleLabels>): BillingScheduleLabels {
  if (!custom) return DEFAULT_BILLING_SCHEDULE_LABELS;
  return {
    ...DEFAULT_BILLING_SCHEDULE_LABELS,
    ...custom,
    durationLabels: { ...DEFAULT_BILLING_SCHEDULE_LABELS.durationLabels, ...custom.durationLabels },
    repeatLabels: { ...DEFAULT_BILLING_SCHEDULE_LABELS.repeatLabels, ...custom.repeatLabels },
    repeatUnits: { ...DEFAULT_BILLING_SCHEDULE_LABELS.repeatUnits, ...custom.repeatUnits },
    timingLabels: { ...DEFAULT_BILLING_SCHEDULE_LABELS.timingLabels, ...custom.timingLabels },
  };
}

function renderScheduleLine(
  line: BillingScheduleLine,
  view: BillingView,
  ctrl: ReturnType<typeof useScheduleController>,
) {
  if (line.kind === "product") {
    return (
      <ProductLineRow
        key={line.id}
        line={line}
        onRemove={() => ctrl.removeLine(line.id)}
        onUpdate={(patch) => ctrl.updateProduct(line.id, patch)}
        view={view}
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
        view={view}
      />
    );
  }
  return (
    <MinimumLineRow
      key={line.id}
      line={line}
      onRemove={() => ctrl.removeLine(line.id)}
      onUpdate={(amt) => ctrl.updateMinimum(line.id, amt)}
      view={view}
    />
  );
}

function ScheduleLinesTable({
  view,
  ctrl,
}: {
  view: BillingView;
  ctrl: ReturnType<typeof useScheduleController>;
}) {
  return (
    <div data-slot="billing-schedule-table" className="border-t border-border/70">
      <table aria-label={view.labels.tableAria} className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-border/70 text-[10.5px] font-medium tracking-wider text-muted-foreground uppercase">
            <th className="py-2 pr-2 pl-4 font-medium">{view.labels.colItem}</th>
            <th className="hidden py-2 px-2 font-medium @min-[28rem]/bs:table-cell">
              {view.labels.colRepeat}
            </th>
            <th className="py-2 pr-1 pl-2 text-right font-medium">{view.labels.colPrice}</th>
            <th className="w-8 py-2 pr-2.5 pl-0">
              <span className="sr-only">{view.labels.colAction}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {ctrl.lines.length === 0 ? (
            <tr>
              <td className="px-4 py-5 text-center text-xs text-muted-foreground" colSpan={4}>
                {view.labels.emptyLines}
              </td>
            </tr>
          ) : (
            <AnimatePresence initial={false}>
              {ctrl.lines.map((line) => renderScheduleLine(line, view, ctrl))}
            </AnimatePresence>
          )}
        </tbody>
      </table>
    </div>
  );
}

function ScheduleHeaderBlock({
  classic,
  title,
  titleId,
  ctrl,
  view,
}: {
  classic: boolean;
  title: ReactNode;
  titleId: string;
  ctrl: ReturnType<typeof useScheduleController>;
  view: BillingView;
}) {
  return (
    <div data-slot="billing-schedule-header" className="flex flex-col gap-1 px-4 pt-4 pb-1">
      {!classic ? (
        <div
          id={titleId}
          className="text-[15px] leading-6 font-semibold tracking-tight text-card-foreground"
        >
          {title}
        </div>
      ) : null}
      <PhaseSummaryLine
        duration={ctrl.duration}
        onPhaseChange={ctrl.updatePhase}
        phase={ctrl.phase}
        start={ctrl.start}
        view={view}
      />
    </div>
  );
}

function useBillingView(raw: BillingScheduleProps): BillingView {
  const reduced = Boolean(useReducedMotion());
  const labels = useMemo(() => mergeLabels(raw.labels), [raw.labels]);
  return {
    currency: raw.currency ?? "$",
    disabled: Boolean(raw.disabled),
    readOnly: Boolean(raw.readOnly),
    required: Boolean(raw.required),
    reduced,
    labels,
    formatValue: raw.formatValue ?? formatAmount,
    formatDate: raw.formatDate ?? formatShortDate,
  };
}

function BillingErrorAlert({ id, error }: { id: string; error?: ReactNode }) {
  if (!error) return null;
  return (
    <p
      id={id}
      role="alert"
      data-slot="billing-schedule-error"
      className="m-0 mt-2 rounded-xl border border-solid border-destructive/40 bg-destructive/6 px-3 py-2 text-xs text-destructive"
    >
      {error}
    </p>
  );
}

function BillingCardFrame(p: {
  classic: boolean;
  invalid: boolean;
  title: ReactNode;
  titleId: string;
  catalog: readonly BillingCatalogItem[];
  ctrl: ReturnType<typeof useScheduleController>;
  view: BillingView;
}) {
  const totals = computeBillingTotals(p.ctrl.lines, p.ctrl.duration);
  return (
    <div className={cn(bsFrame, p.invalid && "ring-1 ring-destructive/60")}>
      {p.classic ? (
        <div id={p.titleId} className="px-2.5 pt-1 pb-2 text-sm font-semibold text-card-foreground">
          {p.title}
        </div>
      ) : null}
      <div className={bsInner}>
        <ScheduleHeaderBlock
          classic={p.classic}
          ctrl={p.ctrl}
          title={p.title}
          titleId={p.titleId}
          view={p.view}
        />
        <ScheduleControlsGrid
          duration={p.ctrl.duration}
          onDurationChange={p.ctrl.updateDuration}
          onStartChange={p.ctrl.updateStart}
          start={p.ctrl.start}
          view={p.view}
        />
        <ScheduleLinesTable ctrl={p.ctrl} view={p.view} />
        <ScheduleActionBar
          catalog={p.catalog}
          hasDiscount={p.ctrl.lines.some((l) => l.kind === "discount")}
          hasMinimum={p.ctrl.lines.some((l) => l.kind === "minimum")}
          onAddDiscount={p.ctrl.addDiscount}
          onAddMinimum={p.ctrl.addMinimum}
          onAddProduct={p.ctrl.addProduct}
          view={p.view}
        />
        {!p.classic ? <TotalsFooter classic={false} totals={totals} view={p.view} /> : null}
      </div>
      {p.classic ? <TotalsFooter classic totals={totals} view={p.view} /> : null}
    </div>
  );
}

export function BillingSchedule(raw: BillingScheduleProps) {
  const titleId = useId();
  const errorId = useId();
  const surface = raw.surface ?? "clean";
  const view = useBillingView(raw);
  const ctrl = useScheduleController(raw);
  const invalid = Boolean(raw.error);

  return (
    <div
      {...stripBillingProps(raw)}
      aria-labelledby={titleId}
      aria-invalid={invalid || undefined}
      aria-required={view.required || undefined}
      aria-describedby={invalid ? errorId : undefined}
      className={cn(bsRoot, raw.className)}
      data-slot="billing-schedule"
      data-surface={surface}
      data-disabled={view.disabled ? "" : undefined}
      data-readonly={view.readOnly ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
    >
      <BillingCardFrame
        catalog={raw.catalog ?? NO_CATALOG}
        classic={surface === "classic"}
        ctrl={ctrl}
        invalid={invalid}
        title={raw.title ?? view.labels.title}
        titleId={titleId}
        view={view}
      />
      <BillingErrorAlert error={raw.error} id={errorId} />
    </div>
  );
}
