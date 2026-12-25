"use client";

import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useId, useMemo, useState, type ReactNode } from "react";
import {
  DEFAULT_KPI_CHART_LABELS,
  formatCompactNumber,
  formatDeltaValue,
  normalizeIndex,
  resolveDeltaSentiment,
  stripKpiChartProps,
} from "./kpi-chart.a-math.js";
import { KpiChartPlot } from "./kpi-chart.b-plot.js";
import type {
  KpiChartBaseProps,
  KpiChartData,
  KpiChartLabels,
  KpiChartProps,
} from "./kpi-chart.types.js";
import {
  DELTA_SENTIMENT_CLASSES,
  kcBody,
  kcDeltaPill,
  kcFooter,
  kcInner,
  kcRoot,
  kcValue,
} from "./kpi-chart.variants.js";

function useActiveIndexState(
  controlled: number | null | undefined,
  defaultIndex: number | undefined,
  count: number,
  onChange?: (index: number | null) => void,
) {
  const restIndex = normalizeIndex(defaultIndex, count);
  const [innerIndex, setInnerIndex] = useState<number | null>(restIndex);
  const isControlled = controlled !== undefined;
  const activeIndex = normalizeIndex(isControlled ? controlled : innerIndex, count);

  const setActiveIndex = (next: number | null) => {
    const normalized = normalizeIndex(next, count);
    if (normalized === activeIndex) return;
    if (!isControlled) setInnerIndex(normalized);
    onChange?.(normalized);
  };

  return { activeIndex, restIndex, setActiveIndex };
}

interface KpiChartHeaderProps {
  titleId: string;
  title: ReactNode;
  value: string;
  delta?: number;
  deltaText?: string;
  lowerIsBetter: boolean;
}

const KpiChartHeader = ({
  titleId,
  title,
  value,
  delta,
  deltaText,
  lowerIsBetter,
}: KpiChartHeaderProps) => {
  const sentiment = delta !== undefined ? resolveDeltaSentiment(delta, lowerIsBetter) : "neutral";
  return (
    <div data-slot="kpi-chart-header" className="grid min-w-0 gap-1">
      <p
        id={titleId}
        data-slot="kpi-chart-title"
        className="m-0 truncate text-[13px] leading-5 font-medium text-card-foreground"
      >
        {title}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <p data-slot="kpi-chart-value" className={kcValue}>
          {value}
        </p>
        {deltaText !== undefined && (
          <span
            data-slot="kpi-chart-delta"
            data-sentiment={sentiment}
            className={cn(kcDeltaPill, DELTA_SENTIMENT_CLASSES[sentiment])}
          >
            {deltaText}
          </span>
        )}
      </div>
    </div>
  );
};

interface KpiChartEmptyShellProps {
  props: KpiChartBaseProps;
  status: DataStatus;
  titleId: string;
  labels: KpiChartLabels;
}

const KpiChartEmptyShell = ({ props, status, titleId, labels }: KpiChartEmptyShellProps) => (
  <div className={kcBody}>
    <p
      id={titleId}
      data-slot="kpi-chart-title"
      className="m-0 mb-2 truncate text-[13px] leading-5 font-medium text-card-foreground"
    >
      {props.title ?? labels.defaultTitle}
    </p>
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={4}
      className="min-h-[172px] p-2"
    />
  </div>
);

interface KpiChartSettledProps {
  settled: KpiChartData;
  props: KpiChartBaseProps;
  titleId: string;
  labels: KpiChartLabels;
  reducedMotion: boolean;
}

const KpiChartFooter = ({ footer }: { footer?: string }) =>
  footer ? (
    <div data-slot="kpi-chart-footer" className={kcFooter}>
      {footer}
    </div>
  ) : null;

const KpiChartSettled = (c: KpiChartSettledProps) => {
  const { settled, props, titleId, labels, reducedMotion } = c;
  const format = props.format ?? formatCompactNumber;
  const title = props.title ?? settled.title;
  const titleText = typeof title === "string" ? title : settled.title;
  const deltaText =
    settled.delta !== undefined
      ? (props.deltaFormat?.(settled.delta) ?? formatDeltaValue(settled.delta, format))
      : undefined;
  const state = useActiveIndexState(
    props.activeIndex,
    props.defaultIndex,
    settled.labels.length,
    props.onActiveIndexChange,
  );
  return (
    <>
      <div className={kcBody}>
        <KpiChartHeader
          titleId={titleId}
          title={title}
          value={settled.value}
          delta={settled.delta}
          deltaText={deltaText}
          lowerIsBetter={Boolean(props.lowerIsBetter)}
        />
        <KpiChartPlot
          labels={settled.labels}
          tooltipLabels={settled.tooltipLabels}
          series={settled.series}
          activeIndex={state.activeIndex}
          restIndex={state.restIndex}
          plotAria={labels.plotAria(titleText)}
          format={format}
          reducedMotion={reducedMotion}
          onActiveIndexChange={state.setActiveIndex}
        />
      </div>
      <KpiChartFooter footer={settled.footer} />
    </>
  );
};

export function KpiChart<TSource = KpiChartData>(props: KpiChartProps<TSource>) {
  const data = useAdaptedData(props);
  const isMissing = !data || data.labels.length === 0 || data.series.length === 0;
  const status = resolveDataStatus(props.status, isMissing);
  const settled = status === "success" && !isMissing ? data : undefined;
  const reducedMotion = Boolean(useReducedMotion());
  const titleId = useId();
  const labels = useMemo(() => ({ ...DEFAULT_KPI_CHART_LABELS, ...props.labels }), [props.labels]);

  return (
    <section
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="kpi-chart"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      className={cn(kcRoot, props.className)}
      {...stripKpiChartProps(props)}
    >
      <div className={kcInner}>
        {settled ? (
          <KpiChartSettled
            settled={settled}
            props={props}
            titleId={titleId}
            labels={labels}
            reducedMotion={reducedMotion}
          />
        ) : (
          <KpiChartEmptyShell props={props} status={status} titleId={titleId} labels={labels} />
        )}
      </div>
    </section>
  );
}
