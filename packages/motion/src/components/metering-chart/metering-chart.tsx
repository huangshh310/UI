"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useId, useMemo, useState, type ReactNode } from "react";
import {
  DEFAULT_METERING_ACCENT,
  DEFAULT_METERING_CHART_LABELS,
  DEFAULT_METERING_COLORS,
  defaultCompactFormat,
  defaultValueFormat,
  stripMeteringChartProps,
  useRollingTotals,
} from "./metering-chart.a-math.js";
import { MeteringPlot } from "./metering-chart.b-plot.js";
import type {
  MeteringChartBaseProps,
  MeteringChartData,
  MeteringChartLabels,
  MeteringChartProps,
  MeteringTotal,
} from "./metering-chart.types.js";
import {
  mcHeader,
  mcInner,
  mcLiveBadge,
  mcPeriod,
  mcRoot,
  mcTitle,
  mcTitleGroup,
  mcTotalItem,
  mcTotalLabel,
  mcTotalsRow,
  mcTotalValue,
} from "./metering-chart.variants.js";

const LiveArcIcon = ({ reducedMotion }: { reducedMotion: boolean }) => (
  <svg
    viewBox="0 0 12 12"
    fill="none"
    aria-hidden="true"
    className={cn("size-3 shrink-0", !reducedMotion && "animate-spin")}
  >
    <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.5" />
    <path
      d="M6 1.5A4.5 4.5 0 0 1 10.5 6"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const MeteringHeader = ({
  titleId,
  title,
  live,
  badgeText,
  period,
  reducedMotion,
}: {
  titleId: string;
  title: ReactNode;
  live: boolean;
  badgeText: string;
  period?: string;
  reducedMotion: boolean;
}) => (
  <header data-slot="metering-chart-header" className={mcHeader}>
    <div className={mcTitleGroup}>
      <h3 id={titleId} className={mcTitle}>
        {title}
      </h3>
      {live && (
        <span data-slot="metering-chart-live-badge" className={mcLiveBadge}>
          <LiveArcIcon reducedMotion={reducedMotion} />
          <span>{badgeText}</span>
        </span>
      )}
    </div>
    {period && (
      <span data-slot="metering-chart-period" className={mcPeriod}>
        {period}
      </span>
    )}
  </header>
);

const MeteringTotalsStrip = ({
  totals,
  reducedMotion,
}: {
  totals: readonly MeteringTotal[];
  reducedMotion: boolean;
}) => {
  const displayed = useRollingTotals(totals, reducedMotion);
  return (
    <div data-slot="metering-chart-totals" className={mcTotalsRow}>
      {totals.map((item, idx) => {
        const val = displayed[idx] ?? item.value;
        const formatted = item.format ? item.format(val) : defaultCompactFormat(val);
        return (
          <div key={item.label} className={mcTotalItem}>
            <span className={mcTotalLabel}>{item.label}</span>
            <span className={mcTotalValue}>{formatted}</span>
          </div>
        );
      })}
    </div>
  );
};

interface MeteringModel {
  status: ReturnType<typeof resolveDataStatus>;
  settled: MeteringChartData | undefined;
  labels: MeteringChartLabels;
  reducedMotion: boolean;
  activeIndex: number | null;
  handleActiveChange: (index: number | null) => void;
  title: { node: ReactNode; text: string };
  badgeText: string;
}

const MeteringBody = ({
  props,
  model,
}: {
  props: MeteringChartBaseProps;
  model: MeteringModel;
}) => (
  <DataState
    status={model.status}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={model.labels}
    skeletonRows={4}
  >
    {model.settled && (
      <>
        {model.settled.totals && model.settled.totals.length > 0 && (
          <MeteringTotalsStrip totals={model.settled.totals} reducedMotion={model.reducedMotion} />
        )}
        <MeteringPlot
          days={model.settled.days}
          titleText={model.title.text}
          live={Boolean(props.live)}
          badgeText={model.badgeText}
          colors={props.colors ?? DEFAULT_METERING_COLORS}
          accent={props.accent ?? DEFAULT_METERING_ACCENT}
          height={props.height ?? 168}
          breakdownLimit={props.breakdownLimit ?? 4}
          format={props.format ?? defaultValueFormat}
          axisFormat={props.axisFormat ?? defaultCompactFormat}
          labels={model.labels}
          activeIndex={model.activeIndex}
          onActiveIndexChange={model.handleActiveChange}
          reducedMotion={model.reducedMotion}
        />
      </>
    )}
  </DataState>
);

function useControllableIndex(
  controlled: number | null | undefined,
  onChange?: (index: number | null) => void,
): [number | null, (index: number | null) => void] {
  const [inner, setInner] = useState<number | null>(null);
  const value = controlled !== undefined ? controlled : inner;
  const update = (next: number | null) => {
    if (controlled === undefined) setInner(next);
    onChange?.(next);
  };
  return [value, update];
}

function resolveTitle(propTitle: ReactNode, dataTitle: string | undefined, fallback: string) {
  const node = propTitle ?? dataTitle ?? fallback;
  return { node, text: typeof node === "string" ? node : (dataTitle ?? fallback) };
}

function useMeteringModel<TSource>(props: MeteringChartProps<TSource>): MeteringModel {
  const data = useAdaptedData(props);
  const isMissing = !data || data.days.length === 0;
  const status = resolveDataStatus(props.status, isMissing);
  const settled = status === "success" && !isMissing ? data : undefined;
  const labels = useMemo(
    () => ({ ...DEFAULT_METERING_CHART_LABELS, ...props.labels }),
    [props.labels],
  );
  const reducedMotion = Boolean(useReducedMotion());
  const [activeIndex, handleActiveChange] = useControllableIndex(
    props.activeIndex,
    props.onActiveIndexChange,
  );
  return {
    status,
    settled,
    labels,
    reducedMotion,
    activeIndex,
    handleActiveChange,
    title: resolveTitle(props.title, data?.title, labels.defaultTitle),
    badgeText: props.badge ?? labels.live,
  };
}

export function MeteringChart<TSource = MeteringChartData>(props: MeteringChartProps<TSource>) {
  const titleId = useId();
  const model = useMeteringModel(props);

  return (
    <section
      aria-labelledby={titleId}
      aria-busy={model.status === "loading" || undefined}
      data-slot="metering-chart"
      data-surface={props.surface ?? "clean"}
      data-status={model.status}
      className={cn(mcRoot, props.className)}
      {...stripMeteringChartProps(props)}
    >
      <div className={mcInner}>
        <MeteringHeader
          titleId={titleId}
          title={model.title.node}
          live={Boolean(props.live)}
          badgeText={model.badgeText}
          period={model.settled?.period}
          reducedMotion={model.reducedMotion}
        />
        <MeteringBody props={props} model={model} />
      </div>
    </section>
  );
}
