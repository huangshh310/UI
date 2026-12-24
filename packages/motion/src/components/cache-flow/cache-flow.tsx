"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { useReducedMotion } from "motion/react";
import { type ReactNode, useId, useMemo, useState } from "react";
import { buildCacheFlowModel } from "./cache-flow.a-model.js";
import {
  CachePixelMark,
  CacheRangeTabs,
  CacheRollingValue,
  CacheSourceChips,
  CacheStatCards,
} from "./cache-flow.b-roll.js";
import { CacheFlowPlot } from "./cache-flow.c-canvas.js";
import type {
  CacheFlowData,
  CacheFlowLabels,
  CacheFlowModel,
  CacheFlowProps,
  CacheFlowRibbon,
  CacheFlowSurface,
  CacheModel,
  CacheRange,
  CacheSource,
} from "./cache-flow.types.js";
import {
  cacheFlowDeltaClass,
  cacheFlowRootClass,
  DEFAULT_CACHE_FLOW_LABELS,
  fmtPct,
  pickCacheSectionAttrs,
} from "./cache-flow.variants.js";

const firstDef = <T,>(...vals: readonly (T | undefined)[]): T | undefined =>
  vals.find((v) => v !== undefined);

interface ResolvedCacheInput {
  title: ReactNode;
  subtitle: ReactNode;
  agent: string;
  ranges: readonly CacheRange[];
  activeRangeId: string;
  activeRangeObj?: CacheRange;
  sources: readonly CacheSource[];
  models: readonly CacheModel[];
  previousHitRate?: number;
}

function resolveCacheInput(
  raw: CacheFlowProps<unknown>,
  adapted: CacheFlowData,
  ranges: readonly CacheRange[],
  activeRangeId: string,
): ResolvedCacheInput {
  const activeRangeObj = ranges.find((r) => r.id === activeRangeId) ?? ranges[0];
  const snap = activeRangeObj ? activeRangeObj.snapshot : undefined;
  return {
    title: firstDef<ReactNode>(raw.title, adapted.title, "语义缓存分流"),
    subtitle: firstDef<ReactNode>(raw.subtitle, adapted.subtitle, "多渠道实时命中与模型路由"),
    agent: firstDef(raw.agent, adapted.agent) ?? "semantic-cache-router",
    ranges,
    activeRangeId: activeRangeObj ? activeRangeObj.id : activeRangeId,
    activeRangeObj,
    sources: firstDef(snap?.sources, raw.sources, adapted.sources) ?? [],
    models: firstDef(snap?.models, raw.models, adapted.models) ?? [],
    previousHitRate: firstDef(snap?.previousHitRate, raw.previousHitRate, adapted.previousHitRate),
  };
}

function resolveEffectiveSource(
  rawSel: string | null,
  sources: readonly CacheSource[],
): string | null {
  if (!rawSel) return null;
  return sources.some((s) => s.id === rawSel) ? rawSel : null;
}

function useCacheFlowController<TSource>(props: CacheFlowProps<TSource>, labels: CacheFlowLabels) {
  const raw = props as CacheFlowProps<unknown>;
  const adapted = useAdaptedData<CacheFlowData, TSource>(props) ?? {};
  const ranges = firstDef(raw.ranges, adapted.ranges) ?? [];
  const firstId = ranges[0] ? ranges[0].id : "";
  const [innerRange, setInnerRange] = useState(raw.defaultRange ?? firstId);
  const [innerSource, setInnerSource] = useState<string | null>(raw.defaultSelectedSource ?? null);
  const [hoveredRibbon, setHoveredRibbon] = useState<CacheFlowRibbon | null>(null);

  const rangeId = firstDef(raw.range, innerRange || undefined, firstId) ?? "";
  const resolved = resolveCacheInput(raw, adapted, ranges, rangeId);
  const { sources, models, previousHitRate } = resolved;
  const model = useMemo(
    () => buildCacheFlowModel(sources, models, previousHitRate, labels),
    [sources, models, previousHitRate, labels],
  );
  const rawSel = raw.selectedSource === undefined ? innerSource : raw.selectedSource;

  return {
    resolved,
    model,
    selectedSource: resolveEffectiveSource(rawSel, model.sources),
    hoveredRibbon,
    setHoveredRibbon,
    isEmpty: model.sources.length === 0 || model.models.length === 0,
    handleRangeChange: (nextId: string) => {
      if (raw.range === undefined) setInnerRange(nextId);
      setHoveredRibbon(null);
      raw.onRangeChange?.(nextId);
    },
    handleSourceToggle: (id: string) => {
      const next = rawSel === id ? null : id;
      if (raw.selectedSource === undefined) setInnerSource(next);
      raw.onSelectedSourceChange?.(next);
    },
  };
}

interface CacheFlowBodyProps {
  model: CacheFlowModel;
  resolved: ResolvedCacheInput;
  selectedSource: string | null;
  hoveredRibbon: CacheFlowRibbon | null;
  surface: CacheFlowSurface;
  reducedMotion: boolean;
  labels: CacheFlowLabels;
  onRangeChange: (id: string) => void;
  onToggleSource: (id: string) => void;
  onHoverRibbon: (ribbon: CacheFlowRibbon | null) => void;
}

function CacheFlowHeader(
  p: Pick<CacheFlowBodyProps, "resolved" | "surface" | "labels" | "onRangeChange">,
) {
  const { resolved } = p;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex min-w-0 items-center gap-2">
        <CachePixelMark seed={resolved.agent} />
        <h2 className="m-0 truncate text-[14px] leading-5 font-medium text-foreground">
          {resolved.title}
        </h2>
        {resolved.subtitle ? (
          <>
            <span aria-hidden="true" className="h-3.5 w-px shrink-0 bg-border-strong" />
            <span className="truncate text-xs text-muted-foreground">{resolved.subtitle}</span>
          </>
        ) : null}
      </div>
      {resolved.ranges.length > 0 ? (
        <CacheRangeTabs
          ranges={resolved.ranges}
          value={resolved.activeRangeId}
          surface={p.surface}
          ariaLabel={p.labels.rangeGroupLabel}
          onChange={p.onRangeChange}
        />
      ) : null}
    </div>
  );
}

function CacheFlowHero(
  p: Pick<CacheFlowBodyProps, "model" | "resolved" | "surface" | "reducedMotion" | "labels">,
) {
  const { deltaPts } = p.model;
  const deltaText =
    deltaPts === null
      ? null
      : `${deltaPts >= 0 ? "+" : ""}${deltaPts.toFixed(1)} ${p.labels.deltaUnit}`;
  const periodLong = p.resolved.activeRangeObj?.long;
  return (
    <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
      <div className="flex flex-wrap items-baseline gap-2.5">
        <CacheRollingValue
          value={`${fmtPct(p.model.hitPct)}%`}
          reducedMotion={p.reducedMotion}
          className="text-[30px] leading-9 font-semibold tracking-[-0.025em] text-foreground"
        />
        {deltaText !== null ? (
          <span className={cacheFlowDeltaClass(p.surface, (deltaPts ?? 0) >= 0)}>{deltaText}</span>
        ) : null}
        {periodLong ? (
          <span className="text-xs text-muted-foreground">
            {p.labels.periodCompare(periodLong)}
          </span>
        ) : null}
      </div>
      <span className="text-xs text-muted-foreground">{p.labels.hitRateLabel}</span>
    </div>
  );
}

function CacheFlowBody(p: CacheFlowBodyProps) {
  const stats = (p.selectedSource && p.model.sourceStats[p.selectedSource]) || p.model.globalStats;
  return (
    <div className="flex flex-col">
      <CacheFlowHeader
        resolved={p.resolved}
        surface={p.surface}
        labels={p.labels}
        onRangeChange={p.onRangeChange}
      />
      <CacheFlowHero
        model={p.model}
        resolved={p.resolved}
        surface={p.surface}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
      />
      <div className="mt-2">
        <CacheFlowPlot
          nodes={p.model.nodes}
          ribbons={p.model.ribbons}
          focusSourceId={p.hoveredRibbon?.sourceId ?? p.selectedSource}
          hoveredRibbon={p.hoveredRibbon}
          reducedMotion={p.reducedMotion}
          chartAriaLabel={p.labels.chartAriaLabel}
          onHoverRibbon={p.onHoverRibbon}
        />
      </div>
      <div className="mt-2.5 flex flex-col gap-3">
        <CacheSourceChips
          sources={p.model.sources}
          selectedSource={p.selectedSource}
          labels={p.labels}
          onToggleSource={p.onToggleSource}
        />
        <CacheStatCards
          stats={stats}
          surface={p.surface}
          reducedMotion={p.reducedMotion}
          labels={p.labels}
        />
      </div>
    </div>
  );
}

export function CacheFlow<TSource = CacheFlowData>(props: CacheFlowProps<TSource>) {
  const sectionId = useId();
  const surface = props.surface ?? "clean";
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo(() => ({ ...DEFAULT_CACHE_FLOW_LABELS, ...props.labels }), [props.labels]);
  const ctrl = useCacheFlowController(props, labels);

  return (
    <section
      aria-label={props.label ?? `${labels.regionLabel} ${sectionId}`}
      data-surface={surface}
      className={cacheFlowRootClass(surface, props.className)}
      {...pickCacheSectionAttrs(props as CacheFlowProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, ctrl.isEmpty)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={5}
        className="w-full"
      >
        <CacheFlowBody
          model={ctrl.model}
          resolved={ctrl.resolved}
          selectedSource={ctrl.selectedSource}
          hoveredRibbon={ctrl.hoveredRibbon}
          surface={surface}
          reducedMotion={reducedMotion}
          labels={labels}
          onRangeChange={ctrl.handleRangeChange}
          onToggleSource={ctrl.handleSourceToggle}
          onHoverRibbon={ctrl.setHoveredRibbon}
        />
      </DataState>
    </section>
  );
}
