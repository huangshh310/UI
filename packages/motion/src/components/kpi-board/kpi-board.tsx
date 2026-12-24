"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { Calendar } from "lucide-react";
import { type ComponentProps, useId, useMemo, useState } from "react";
import { DEFAULT_KPI_BOARD_LABELS, defaultFormatKpiMoney } from "./kpi-board.a-model.js";
import { KpiDropdownPicker } from "./kpi-board.b-primitives.js";
import { KpiOverviewCard, KpiTopStatCard } from "./kpi-board.d-cards.js";
import { KpiFocusCard } from "./kpi-board.d-focus-card.js";
import type {
  KpiBoardDataset,
  KpiBoardLabels,
  KpiBoardOption,
  KpiBoardProps,
  KpiBoardRangeData,
  KpiBoardSurface,
} from "./kpi-board.types.js";
import { kpiBoardGridClass, kpiBoardRootClass, kpiBoardTitleClass } from "./kpi-board.variants.js";

const pickKpiSectionAttrs = (
  props: KpiBoardProps<unknown>,
): Omit<ComponentProps<"section">, "title"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    surface: _su,
    title: _ti,
    ranges: _rg,
    range: _ra,
    defaultRange: _dr,
    onRangeChange: _orc,
    segments: _sg,
    segment: _se,
    defaultSegment: _ds,
    onSegmentChange: _osc,
    compareLabel: _cl,
    currentLabel: _cul,
    previousLabel: _pl,
    formatMoney: _fm,
    icon: _ic,
    setup: _set,
    action: _act,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

const deriveRanges = (
  ranges: readonly KpiBoardOption[] | undefined,
  dataset: KpiBoardDataset | undefined,
): readonly KpiBoardOption[] => {
  if (ranges && ranges.length > 0) return ranges;
  if (!dataset) return [];
  return Object.keys(dataset).map((id) => ({ id, label: id }));
};

const resolveKpiDefaults = (props: KpiBoardProps<unknown>, ranges: readonly KpiBoardOption[]) => {
  const firstRange = ranges[0]?.id ?? "";
  const firstSeg = props.segments?.[0]?.id ?? "";
  return {
    firstRange,
    firstSeg,
    initRange: props.defaultRange ?? firstRange,
    initSeg: props.defaultSegment ?? firstSeg,
  };
};

function useKpiBoardControls(
  props: KpiBoardProps<unknown>,
  ranges: readonly KpiBoardOption[],
  dataset: KpiBoardDataset | undefined,
) {
  const d = resolveKpiDefaults(props, ranges);
  const [innerRange, setInnerRange] = useState(d.initRange);
  const [innerSeg, setInnerSeg] = useState(d.initSeg);
  const activeRange = props.range ?? (innerRange || d.firstRange);
  const activeSegment = props.segment ?? (innerSeg || d.firstSeg || undefined);
  const rangeData = dataset?.[activeRange] ?? dataset?.[d.firstRange];

  return {
    activeRange,
    activeSegment,
    rangeData,
    onRangeChange: (nextId: string) => {
      if (props.range === undefined) setInnerRange(nextId);
      props.onRangeChange?.(nextId);
    },
    onSegmentChange: (nextId: string) => {
      if (props.segment === undefined) setInnerSeg(nextId);
      props.onSegmentChange?.(nextId);
    },
  };
}

interface KpiBoardBodyProps {
  rangeData: KpiBoardRangeData;
  ranges: readonly KpiBoardOption[];
  activeRange: string;
  onRangeChange: (id: string) => void;
  activeSegment?: string;
  onSegmentChange: (id: string) => void;
  props: KpiBoardProps<unknown>;
  surface: KpiBoardSurface;
  labels: KpiBoardLabels;
}

function KpiBoardHeader(p: KpiBoardBodyProps) {
  return (
    <div className="flex min-h-7 flex-wrap items-center justify-between gap-2.5">
      <h2 className={kpiBoardTitleClass(p.surface)}>{p.props.title ?? "核心经营看板"}</h2>
      {p.ranges.length > 0 ? (
        <KpiDropdownPicker
          options={p.ranges}
          value={p.activeRange}
          ariaLabel={p.labels.dateRangeLabel}
          icon={<Calendar size={13} strokeWidth={1.7} />}
          surface={p.surface}
          onChange={p.onRangeChange}
        />
      ) : null}
    </div>
  );
}

function KpiBoardBody(p: KpiBoardBodyProps) {
  const compareLabel = p.props.compareLabel ?? "较上一周期";
  const currentLabel = p.props.currentLabel ?? "本周期";
  const previousLabel = p.props.previousLabel ?? "上一周期";
  const formatMoney = p.props.formatMoney ?? defaultFormatKpiMoney;

  return (
    <div className="flex flex-col gap-3">
      <KpiBoardHeader {...p} />
      <div className={kpiBoardGridClass(p.surface)}>
        {p.rangeData.stats.map((item) => (
          <KpiTopStatCard
            key={item.id}
            item={item}
            surface={p.surface}
            compareLabel={compareLabel}
            formatMoney={formatMoney}
            labels={p.labels}
          />
        ))}
        <KpiOverviewCard
          overview={p.rangeData.overview}
          segments={p.props.segments}
          activeSegment={p.activeSegment}
          onSegmentChange={p.onSegmentChange}
          surface={p.surface}
          compareLabel={compareLabel}
          currentLabel={currentLabel}
          previousLabel={previousLabel}
          formatMoney={formatMoney}
          labels={p.labels}
        />
        <KpiFocusCard
          focus={p.rangeData.focus}
          icon={p.props.icon}
          setup={p.props.setup}
          action={p.props.action}
          surface={p.surface}
          compareLabel={compareLabel}
          currentLabel={currentLabel}
          previousLabel={previousLabel}
          labels={p.labels}
        />
      </div>
    </div>
  );
}

export function KpiBoard<TSource = KpiBoardDataset>(props: KpiBoardProps<TSource>) {
  const sectionId = useId();
  const dataset = useAdaptedData<KpiBoardDataset, TSource>(props);
  const surface = props.surface ?? "clean";
  const ranges = useMemo(() => deriveRanges(props.ranges, dataset), [props.ranges, dataset]);
  const ctrl = useKpiBoardControls(props as KpiBoardProps<unknown>, ranges, dataset);
  const labels = useMemo(() => ({ ...DEFAULT_KPI_BOARD_LABELS, ...props.labels }), [props.labels]);

  return (
    <section
      aria-label={`${labels.regionLabel} ${sectionId}`}
      data-surface={surface}
      className={kpiBoardRootClass(props.className)}
      {...pickKpiSectionAttrs(props as KpiBoardProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, !ctrl.rangeData)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
        className="w-full"
      >
        {ctrl.rangeData ? (
          <KpiBoardBody
            rangeData={ctrl.rangeData}
            ranges={ranges}
            activeRange={ctrl.activeRange}
            onRangeChange={ctrl.onRangeChange}
            activeSegment={ctrl.activeSegment}
            onSegmentChange={ctrl.onSegmentChange}
            props={props as KpiBoardProps<unknown>}
            surface={surface}
            labels={labels}
          />
        ) : null}
      </DataState>
    </section>
  );
}
