"use client";

/**
 * DiffTimeline：用叠加面积曲线与逐文件差异条展示一次智能体运行的编辑轨迹。
 * 业务数据由使用者通过 data 与可选 adapter 提供，非成功态保持顶栏框架可见。
 */
import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { DiffTimelineChart } from "./diff-timeline.chart.js";
import { prepareDiffTimeline } from "./diff-timeline.model.js";
import {
  DEFAULT_DIFF_TIMELINE_LABELS,
  DiffTimelineFooter,
  DiffTimelineHeader,
} from "./diff-timeline.parts.js";
import { DiffTimelineFiles } from "./diff-timeline.rows.js";
import { useDiffTimelineInteraction } from "./diff-timeline.state.js";
import type { DiffEdit, DiffTimelineData, DiffTimelineProps } from "./diff-timeline.types.js";
import { DIFF_TIMELINE_MOTION, diffTimelineVariants } from "./diff-timeline.variants.js";

const EMPTY_EDITS: readonly DiffEdit[] = [];

function nativeSectionProps<TSource>(props: DiffTimelineProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    agent: _agent,
    context: _context,
    elapsed: _elapsed,
    live: _live,
    duration: _duration,
    maxRows: _maxRows,
    openEdit: _openEdit,
    defaultOpenEdit: _defaultOpenEdit,
    onOpenEditChange: _onOpenEditChange,
    formatValue: _formatValue,
    formatDuration: _formatDuration,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function resolveRowLimit(maxRows: number | undefined): number {
  const raw = maxRows ?? 7;
  return Number.isFinite(raw) ? Math.min(50, Math.max(1, Math.floor(raw))) : 7;
}

function resolveRunConfig(
  props: Pick<DiffTimelineProps<unknown>, "agent" | "context" | "elapsed" | "duration" | "live">,
  adapted: DiffTimelineData | undefined,
  defaultAgentName: string,
) {
  const base = adapted ?? { edits: EMPTY_EDITS };
  return {
    edits: base.edits,
    elapsed: props.elapsed ?? base.elapsed,
    duration: props.duration ?? base.duration,
    live: props.live ?? base.live ?? false,
    agent: props.agent ?? base.agent ?? { id: "agent", name: defaultAgentName },
    context: props.context ?? base.context,
  };
}

function useDiffTimelineController<TSource>(props: DiffTimelineProps<TSource>) {
  const adapted = useAdaptedData(props);
  const labels = useMemo(
    () => ({ ...DEFAULT_DIFF_TIMELINE_LABELS, ...props.labels }),
    [props.labels],
  );
  const run = resolveRunConfig(props, adapted, labels.defaultAgent);
  const status = resolveDataStatus(props.status, adapted === undefined || run.edits.length === 0);
  const timeline = useMemo(
    () => prepareDiffTimeline(run.edits, run.elapsed, run.duration),
    [run.edits, run.elapsed, run.duration],
  );
  const interaction = useDiffTimelineInteraction({
    timeline,
    live: run.live,
    openEdit: props.openEdit,
    defaultOpenEdit: props.defaultOpenEdit,
    onOpenEditChange: props.onOpenEditChange,
  });
  return {
    labels,
    agent: run.agent,
    context: run.context,
    live: run.live,
    status,
    timeline,
    rowLimit: resolveRowLimit(props.maxRows),
    interaction,
  };
}

type DiffController = ReturnType<typeof useDiffTimelineController>;

const DiffTimelineBody = ({
  c,
  formatValue,
  formatDuration,
}: {
  c: DiffController;
  formatValue?: (value: number) => string;
  formatDuration?: (seconds: number) => string;
}) => (
  <>
    <DiffTimelineChart
      timeline={c.timeline}
      live={c.live}
      agentName={c.agent.name}
      interaction={c.interaction}
      labels={c.labels}
      formatValue={formatValue}
      formatDuration={formatDuration}
    />
    <DiffTimelineFiles
      timeline={c.timeline}
      maxRows={c.rowLimit}
      activeFile={c.interaction.activeFile}
      labels={c.labels}
      formatValue={formatValue}
      onHoverFile={c.interaction.setHoveredFile}
    />
    <DiffTimelineFooter net={c.timeline.totals.net} labels={c.labels} formatValue={formatValue} />
  </>
);

export function DiffTimeline<TSource = DiffTimelineData>(props: DiffTimelineProps<TSource>) {
  const c = useDiffTimelineController(props);
  return (
    <section
      data-slot="diff-timeline"
      data-status={c.status}
      aria-busy={c.status === "loading" || undefined}
      className={cn(diffTimelineVariants(), props.className)}
      {...nativeSectionProps(props)}
    >
      <style>{DIFF_TIMELINE_MOTION}</style>
      <DiffTimelineHeader
        agent={c.agent}
        context={c.context}
        timeline={c.timeline}
        live={c.status === "success" && c.live}
        showTotals={c.status === "success"}
        labels={c.labels}
        formatValue={props.formatValue}
        formatDuration={props.formatDuration}
      />
      <DataState
        status={c.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={c.labels}
        className="m-4"
      >
        <DiffTimelineBody
          c={c}
          formatValue={props.formatValue}
          formatDuration={props.formatDuration}
        />
      </DataState>
    </section>
  );
}
