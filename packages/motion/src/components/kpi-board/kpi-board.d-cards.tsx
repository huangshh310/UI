import { cn } from "@matt-ui/utils";
import { ListFilter } from "lucide-react";
import { useCallback } from "react";
import {
  computeKpiDelta,
  formatKpiMetric,
  resolveOverviewSeries,
  sumKpiPoints,
} from "./kpi-board.a-model.js";
import { KpiDeltaRow, KpiDropdownPicker, KpiRollingValue } from "./kpi-board.b-primitives.js";
import { KpiSparklineChart } from "./kpi-board.c-charts.js";
import { KpiOverviewChart } from "./kpi-board.c-overview-chart.js";
import type {
  KpiBoardLabels,
  KpiBoardOption,
  KpiBoardOverviewData,
  KpiBoardStatItem,
  KpiBoardSurface,
} from "./kpi-board.types.js";
import { kpiBoardCardClass, kpiBoardValueClass } from "./kpi-board.variants.js";

export function KpiTopStatCard({
  item,
  surface,
  compareLabel,
  formatMoney,
  labels,
}: {
  item: KpiBoardStatItem;
  surface: KpiBoardSurface;
  compareLabel: string;
  formatMoney: (value: number) => string;
  labels: KpiBoardLabels;
}) {
  const total = sumKpiPoints(item.points);
  const delta = computeKpiDelta(total, item.previous, item.lowerIsBetter);
  const formatter = useCallback(
    (v: number) => formatKpiMetric(v, item.format, formatMoney, item.formatValue),
    [item.format, item.formatValue, formatMoney],
  );

  return (
    <article
      data-kb-stat={item.id}
      className={kpiBoardCardClass(
        surface,
        cn("@[600px]/kb:col-span-2", surface === "classic" ? "gap-4" : "gap-3"),
      )}
    >
      <div className="flex flex-col gap-1">
        <p className="m-0 truncate text-[13px] leading-5 text-muted-foreground">{item.label}</p>
        <KpiRollingValue value={total} format={formatter} className={kpiBoardValueClass(surface)} />
        <KpiDeltaRow delta={delta} compareLabel={compareLabel} surface={surface} labels={labels} />
      </div>
      <KpiSparklineChart
        points={item.points}
        ariaLabel={labels.sparklineAriaLabel(item.label)}
        formatValue={formatter}
      />
    </article>
  );
}

export interface KpiOverviewCardProps {
  overview: KpiBoardOverviewData;
  segments?: readonly KpiBoardOption[];
  activeSegment?: string;
  onSegmentChange: (next: string) => void;
  surface: KpiBoardSurface;
  compareLabel: string;
  currentLabel: string;
  previousLabel: string;
  formatMoney: (value: number) => string;
  labels: KpiBoardLabels;
}

function OverviewCardHead({
  p,
  total,
  delta,
  formatter,
}: {
  p: KpiOverviewCardProps;
  total: number;
  delta: ReturnType<typeof computeKpiDelta>;
  formatter: (v: number) => string;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <p className="m-0 truncate text-[13px] leading-5 text-muted-foreground">
          {p.overview.label}
        </p>
        <KpiRollingValue
          value={total}
          format={formatter}
          className={kpiBoardValueClass(p.surface)}
        />
        <KpiDeltaRow
          delta={delta}
          compareLabel={p.compareLabel}
          surface={p.surface}
          labels={p.labels}
        />
      </div>
      {p.segments && p.segments.length > 0 && p.activeSegment ? (
        <KpiDropdownPicker
          options={p.segments}
          value={p.activeSegment}
          ariaLabel={p.labels.segmentFilterLabel}
          icon={<ListFilter size={13} strokeWidth={1.7} />}
          surface={p.surface}
          onChange={p.onSegmentChange}
        />
      ) : null}
    </div>
  );
}

export function KpiOverviewCard(p: KpiOverviewCardProps) {
  const series = resolveOverviewSeries(p.overview, p.activeSegment);
  const total = sumKpiPoints(series.current);
  const prevTotal = series.previousTotal ?? sumKpiPoints(series.previous);
  const delta = computeKpiDelta(total, prevTotal);
  const formatter = useCallback(
    (v: number) => formatKpiMetric(v, p.overview.format ?? "money", p.formatMoney),
    [p.overview.format, p.formatMoney],
  );

  return (
    <article
      data-kb-overview=""
      className={kpiBoardCardClass(p.surface, "@[600px]/kb:col-span-6 @[820px]/kb:col-span-4")}
    >
      <OverviewCardHead p={p} total={total} delta={delta} formatter={formatter} />
      <KpiOverviewChart
        current={series.current}
        previous={series.previous}
        ariaLabel={p.labels.sparklineAriaLabel(p.overview.label)}
        currentLabel={p.currentLabel}
        previousLabel={p.previousLabel}
        formatValue={formatter}
      />
    </article>
  );
}
