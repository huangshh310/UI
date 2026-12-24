import { cn } from "@matt-ui/utils";
import { Box, SlidersHorizontal } from "lucide-react";
import { type ReactNode, useCallback, useState } from "react";
import {
  computeKpiDelta,
  formatFocusMetric,
  formatKpiNumber,
  sumKpiPoints,
} from "./kpi-board.a-model.js";
import { KpiDeltaRow, KpiRollingValue } from "./kpi-board.b-primitives.js";
import { KpiSparklineChart } from "./kpi-board.c-charts.js";
import type {
  KpiBoardAction,
  KpiBoardFocusData,
  KpiBoardLabels,
  KpiBoardPoint,
  KpiBoardSurface,
} from "./kpi-board.types.js";
import {
  kpiBoardActionBtnClass,
  kpiBoardCardClass,
  kpiBoardValueClass,
} from "./kpi-board.variants.js";

function FocusCardHeader({
  focus,
  icon,
  setup,
  surface,
}: {
  focus: KpiBoardFocusData;
  icon?: ReactNode;
  setup?: KpiBoardAction;
  surface: KpiBoardSurface;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2",
        surface === "classic" && "border-b border-border/80 pb-3.5",
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex shrink-0 items-center justify-center rounded-lg bg-secondary/75 text-muted-foreground ring-1 ring-border/70",
            surface === "classic" ? "size-9 rounded-[9px]" : "size-8",
          )}
        >
          {icon ?? <Box size={15} strokeWidth={1.6} />}
        </span>
        <div className="min-w-0">
          <p className="m-0 truncate text-[13px] leading-4 font-medium text-foreground">
            {focus.title}
          </p>
          {focus.subtitle ? (
            <p className="m-0 mt-0.5 truncate text-xs leading-4 text-muted-foreground">
              {focus.subtitle}
            </p>
          ) : null}
        </div>
      </div>
      {setup ? (
        <button type="button" onClick={setup.onClick} className={kpiBoardActionBtnClass(surface)}>
          <SlidersHorizontal size={12} strokeWidth={1.7} aria-hidden="true" />
          <span>{setup.label}</span>
        </button>
      ) : null}
    </div>
  );
}

function FocusCardFooter({
  previousLabel,
  currentLabel,
  previousTotal,
  currentTotal,
  action,
  surface,
}: {
  previousLabel: string;
  currentLabel: string;
  previousTotal: number;
  currentTotal: number;
  action?: KpiBoardAction;
  surface: KpiBoardSurface;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-4 tabular-nums">
        <span className="text-muted-foreground">
          {previousLabel} <span>{formatKpiNumber(previousTotal)}</span>
        </span>
        <span className="text-muted-foreground">
          {currentLabel}{" "}
          <strong className="font-medium text-foreground">{formatKpiNumber(currentTotal)}</strong>
        </span>
      </div>
      {action ? (
        <button
          type="button"
          onClick={action.onClick}
          className={kpiBoardActionBtnClass(surface, true)}
        >
          {action.label}
        </button>
      ) : null}
    </div>
  );
}

export interface KpiFocusCardProps {
  focus: KpiBoardFocusData;
  icon?: ReactNode;
  setup?: KpiBoardAction;
  action?: KpiBoardAction;
  surface: KpiBoardSurface;
  compareLabel: string;
  currentLabel: string;
  previousLabel: string;
  labels: KpiBoardLabels;
}

function FocusMetricSummary({
  p,
  total,
  delta,
  formatUnit,
  scrubText,
}: {
  p: KpiFocusCardProps;
  total: number;
  delta: ReturnType<typeof computeKpiDelta>;
  formatUnit: (v: number) => string;
  scrubText?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <p className="m-0 text-xs leading-4 text-muted-foreground">{p.focus.metricLabel}</p>
      <KpiRollingValue
        value={total}
        format={formatUnit}
        staticText={scrubText}
        className={kpiBoardValueClass(p.surface, true)}
      />
      <KpiDeltaRow
        delta={delta}
        compareLabel={p.compareLabel}
        surface={p.surface}
        labels={p.labels}
      />
      <output aria-live="polite" className="sr-only">
        {scrubText ?? ""}
      </output>
    </div>
  );
}

export function KpiFocusCard(p: KpiFocusCardProps) {
  const [scrubPoint, setScrubPoint] = useState<KpiBoardPoint | null>(null);
  const total = sumKpiPoints(p.focus.points);
  const delta = computeKpiDelta(total, p.focus.previous);
  const formatUnit = useCallback(
    (v: number) => formatFocusMetric(v, p.focus.unit, p.focus.unitOne),
    [p.focus.unit, p.focus.unitOne],
  );
  const scrubText =
    scrubPoint && typeof scrubPoint.value === "number"
      ? `${formatUnit(scrubPoint.value)} · ${scrubPoint.label}`
      : undefined;

  return (
    <article
      data-kb-focus=""
      className={kpiBoardCardClass(
        p.surface,
        "justify-between gap-3 @[600px]/kb:col-span-6 @[820px]/kb:col-span-2",
      )}
    >
      <FocusCardHeader focus={p.focus} icon={p.icon} setup={p.setup} surface={p.surface} />
      <FocusMetricSummary
        p={p}
        total={total}
        delta={delta}
        formatUnit={formatUnit}
        scrubText={scrubText}
      />
      <KpiSparklineChart
        points={p.focus.points}
        ariaLabel={p.labels.sparklineAriaLabel(p.focus.metricLabel)}
        formatValue={formatUnit}
        height={64}
        showAxis={false}
        showTag={false}
        onActivePointChange={setScrubPoint}
      />
      <FocusCardFooter
        previousLabel={p.previousLabel}
        currentLabel={p.currentLabel}
        previousTotal={p.focus.previous}
        currentTotal={total}
        action={p.action}
        surface={p.surface}
      />
    </article>
  );
}
