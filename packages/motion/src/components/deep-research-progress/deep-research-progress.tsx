"use client";

/**
 * DeepResearchProgress：深度研究进度与引用视图。
 * 数据由使用者提供（data，可经 adapter 从自有接口数据转换），
 * 支持来源阅读状态、章节撰写进度、引用连线、深入研究与加载/空/错误状态。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useRef, useState } from "react";
import { ResearchFooter, ResearchHeader, ResearchStatus } from "./deep-research-progress.chrome.js";
import { ResearchLines } from "./deep-research-progress.lines.js";
import {
  DEFAULT_DEEP_RESEARCH_LABELS,
  formatResearchDuration,
  formatResearchNumber,
} from "./deep-research-progress.model.js";
import { Report } from "./deep-research-progress.report.js";
import { SourceList } from "./deep-research-progress.sources.js";
import type {
  DeepResearchPhase,
  DeepResearchProgressData,
  DeepResearchProgressLabels,
  DeepResearchProgressProps,
  ResearchSource,
} from "./deep-research-progress.types.js";
import { deepResearchProgressVariants } from "./deep-research-progress.variants.js";

function nativeSectionProps<TSource>(props: DeepResearchProgressProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    agent: _agent,
    phase: _phase,
    elapsed: _elapsed,
    rows: _rows,
    activeSourceId: _activeSourceId,
    defaultActiveSourceId: _defaultActiveSourceId,
    onActiveSourceIdChange: _onActiveSourceIdChange,
    onSourceSelect: _onSourceSelect,
    onStop: _onStop,
    onDeeper: _onDeeper,
    onOpen: _onOpen,
    formatValue: _formatValue,
    formatDuration: _formatDuration,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useActiveSource({
  activeSourceId,
  defaultActiveSourceId = null,
  onActiveSourceIdChange,
}: Pick<
  DeepResearchProgressProps,
  "activeSourceId" | "defaultActiveSourceId" | "onActiveSourceIdChange"
>) {
  const [inner, setInner] = useState<string | null>(defaultActiveSourceId);
  const active = activeSourceId !== undefined ? activeSourceId : inner;
  const setActive = (next: string | null) => {
    if (activeSourceId === undefined) setInner(next);
    onActiveSourceIdChange?.(next);
  };
  return { active, setActive };
}

interface ContentProps {
  data: DeepResearchProgressData;
  phase: DeepResearchPhase;
  rows: number;
  active: string | null;
  setActive: (id: string | null) => void;
  labels: DeepResearchProgressLabels;
  formatValue: (value: number) => string;
  onDeeper?: (sectionId: string) => void;
  onSourceSelect?: (source: ResearchSource) => void;
  onOpen?: () => void;
}

function ResearchContent(p: ContentProps) {
  const root = useRef<HTMLDivElement>(null);
  const shared = {
    sources: p.data.sources,
    sections: p.data.sections,
    running: p.phase === "running",
    active: p.active,
  };
  return (
    <>
      <div className="px-2.5 pt-3 pb-3.5 @min-[620px]/research:px-3.5">
        <div
          ref={root}
          data-slot="deep-research-body"
          className="relative grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3.5 @min-[620px]/research:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] @min-[620px]/research:gap-9"
        >
          <SourceList
            {...shared}
            labels={p.labels}
            highlight={p.setActive}
            onSourceSelect={p.onSourceSelect}
            rows={p.rows}
          />
          <Report {...shared} labels={p.labels} formatValue={p.formatValue} onDeeper={p.onDeeper} />
          <ResearchLines {...shared} root={root} />
        </div>
      </div>
      <ResearchFooter
        sections={p.data.sections}
        sources={p.data.sources}
        phase={p.phase}
        labels={p.labels}
        formatValue={p.formatValue}
        onOpen={p.onOpen}
      />
      <ResearchStatus
        phase={p.phase}
        sections={p.data.sections}
        sources={p.data.sources}
        labels={p.labels}
      />
    </>
  );
}

function resolveFormatters<TSource>(props: DeepResearchProgressProps<TSource>) {
  return {
    formatValue: props.formatValue ?? formatResearchNumber,
    formatDuration: props.formatDuration ?? formatResearchDuration,
  };
}

function resolveRuntime<TSource>(
  props: DeepResearchProgressProps<TSource>,
  data: DeepResearchProgressData | undefined,
) {
  return {
    phase: props.phase ?? data?.phase ?? "running",
    elapsed: props.elapsed ?? data?.elapsed ?? 0,
    agent: props.agent ?? data?.agent,
    ...resolveFormatters(props),
  };
}

function useResearchConfig<TSource>(props: DeepResearchProgressProps<TSource>) {
  const data = useAdaptedData(props);
  const isEmpty = !data || (data.sources.length === 0 && data.sections.length === 0);
  const dataStatus = resolveDataStatus(props.status, isEmpty);
  const labels = useMemo(
    () => ({ ...DEFAULT_DEEP_RESEARCH_LABELS, ...props.labels }),
    [props.labels],
  );
  const { active, setActive } = useActiveSource(props);
  return { data, dataStatus, labels, active, setActive, ...resolveRuntime(props, data) };
}

function ResearchDataRegion<TSource>({
  props,
  cfg,
}: {
  props: DeepResearchProgressProps<TSource>;
  cfg: ReturnType<typeof useResearchConfig<TSource>>;
}) {
  return (
    <DataState
      status={cfg.dataStatus}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={cfg.labels}
      skeletonRows={4}
      className="px-3.5 py-6"
    >
      {cfg.data && (
        <ResearchContent
          data={cfg.data}
          phase={cfg.phase}
          rows={props.rows ?? 4}
          active={cfg.active}
          setActive={cfg.setActive}
          labels={cfg.labels}
          formatValue={cfg.formatValue}
          onDeeper={props.onDeeper}
          onSourceSelect={props.onSourceSelect}
          onOpen={props.onOpen}
        />
      )}
    </DataState>
  );
}

export function DeepResearchProgress<TSource = DeepResearchProgressData>(
  props: DeepResearchProgressProps<TSource>,
) {
  const uid = useId();
  const cfg = useResearchConfig(props);
  const regionName = `${cfg.labels.regionLabel(cfg.data?.question ?? "")} ${uid}`;

  return (
    <section
      {...nativeSectionProps(props)}
      data-slot="deep-research-progress"
      data-status={cfg.dataStatus}
      data-phase={cfg.phase}
      aria-busy={cfg.dataStatus === "loading" || undefined}
      aria-label={props["aria-label"] ?? regionName}
      className={cn(deepResearchProgressVariants, props.className)}
    >
      <ResearchHeader
        title={props.title}
        agent={cfg.agent}
        elapsed={cfg.elapsed}
        phase={cfg.phase}
        dataStatus={cfg.dataStatus}
        labels={cfg.labels}
        formatDuration={cfg.formatDuration}
        onStop={props.onStop}
      />
      <ResearchDataRegion props={props} cfg={cfg} />
    </section>
  );
}
