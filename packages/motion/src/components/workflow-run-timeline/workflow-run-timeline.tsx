"use client";

import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import {
  TimelineFooter,
  TimelineHeader,
  TimelineHeaderTicks,
} from "./workflow-run-timeline.chrome.js";
import {
  clampPct,
  DEFAULT_WORKFLOW_TIMELINE_LABELS,
  defaultFormatTimelineClock,
  defaultFormatTimelineDate,
} from "./workflow-run-timeline.model.js";
import { RunTrackRow } from "./workflow-run-timeline.parts.js";
import type {
  WorkflowRun,
  WorkflowRunTimelineBaseProps,
  WorkflowRunTimelineData,
  WorkflowRunTimelineLabels,
  WorkflowRunTimelineProps,
} from "./workflow-run-timeline.types.js";
import { wrtFrame, wrtPanel, wrtRoot } from "./workflow-run-timeline.variants.js";

function stripTimelineProps<TSource>(raw: WorkflowRunTimelineProps<TSource>) {
  const {
    data: _d,
    adapter: _ad,
    status: _st,
    error: _er,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    title: _ti,
    selectedRunId: _sr,
    defaultSelectedRunId: _dsr,
    onSelectedRunIdChange: _osr,
    labels: _lb,
    formatDate: _fd,
    formatTime: _ft,
    onShift: _os,
    onOpen: _oo,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

interface TimelineTracksProps {
  runs: readonly WorkflowRun[];
  from: number;
  to: number;
  now: number;
  selectedId: string | null;
  labels: WorkflowRunTimelineLabels;
  formatDate: (timestamp: number) => string;
  formatTime: (timestamp: number) => string;
  onSelect: (run: WorkflowRun) => void;
}

function TimelineTracks(p: TimelineTracksProps) {
  const nowPct = clampPct(p.now, p.from, p.to);
  return (
    <div
      data-slot="workflow-run-timeline-tracks"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏下支持键盘横向滚动浏览完整多日时间轴
      tabIndex={0}
      className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="relative min-w-[36rem] pt-1">
        <TimelineHeaderTicks
          formatDate={p.formatDate}
          formatTime={p.formatTime}
          from={p.from}
          now={p.now}
          nowPct={nowPct}
          to={p.to}
        />
        <div className="relative">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="border-l border-dashed border-border/55 first:border-l-0" />
            ))}
          </div>
          <span
            aria-hidden="true"
            style={{ left: `${nowPct}%` }}
            className="pointer-events-none absolute inset-y-0 z-[1] w-[1.5px] bg-context-file/70"
          />
          {p.runs.map((run) => (
            <RunTrackRow
              key={run.id}
              run={run}
              from={p.from}
              to={p.to}
              now={p.now}
              labels={p.labels}
              selected={p.selectedId === run.id}
              dimmed={p.selectedId !== null && p.selectedId !== run.id}
              onOpen={() => p.onSelect(run)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function useSelectedRun({
  selectedRunId,
  defaultSelectedRunId,
  onSelectedRunIdChange,
  onOpen,
}: Pick<
  WorkflowRunTimelineBaseProps,
  "selectedRunId" | "defaultSelectedRunId" | "onSelectedRunIdChange" | "onOpen"
>) {
  const [innerId, setInnerId] = useState<string | null>(defaultSelectedRunId ?? null);
  const currentId = selectedRunId !== undefined ? selectedRunId : innerId;
  const selectRun = (run: WorkflowRun) => {
    const nextId = currentId === run.id ? null : run.id;
    if (selectedRunId === undefined) setInnerId(nextId);
    onSelectedRunIdChange?.(nextId);
    onOpen?.(run);
  };
  return { currentId, selectRun };
}

interface TimelineBodyProps {
  raw: WorkflowRunTimelineBaseProps;
  data: WorkflowRunTimelineData | undefined;
  status: DataStatus;
  labels: WorkflowRunTimelineLabels;
  selectedId: string | null;
  onSelectRun: (run: WorkflowRun) => void;
}

function TimelineBody(p: TimelineBodyProps) {
  const formatDate = p.raw.formatDate ?? defaultFormatTimelineDate;
  const formatTime = p.raw.formatTime ?? defaultFormatTimelineClock;
  return (
    <div data-slot="workflow-run-timeline-body" className={wrtPanel}>
      <DataState
        status={p.status}
        error={p.raw.error}
        onRetry={p.raw.onRetry}
        loadingState={p.raw.loadingState}
        emptyState={p.raw.emptyState}
        errorState={p.raw.errorState}
        labels={p.labels}
        skeletonRows={3}
      >
        {p.data && (
          <>
            <TimelineTracks
              formatDate={formatDate}
              formatTime={formatTime}
              from={p.data.from}
              labels={p.labels}
              now={p.data.now ?? Math.round((p.data.from + p.data.to) / 2)}
              onSelect={p.onSelectRun}
              runs={p.data.runs}
              selectedId={p.selectedId}
              to={p.data.to}
            />
            <TimelineFooter
              formatDate={formatDate}
              from={p.data.from}
              labels={p.labels}
              onShift={p.raw.onShift}
              to={p.data.to}
            />
          </>
        )}
      </DataState>
    </div>
  );
}

export function WorkflowRunTimeline<TSource = WorkflowRunTimelineData>(
  raw: WorkflowRunTimelineProps<TSource>,
) {
  const data = useAdaptedData(raw);
  const status = resolveDataStatus(raw.status, !data || data.runs.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_WORKFLOW_TIMELINE_LABELS, ...raw.labels }),
    [raw.labels],
  );
  const titleId = useId();
  const { currentId, selectRun } = useSelectedRun(raw);
  const summary = useMemo(() => {
    if (status !== "success" || !data) return null;
    const active = data.runs.filter((r) => !r.upcoming).length;
    const upcoming = data.runs.filter((r) => r.upcoming).length;
    return labels.summary(active, upcoming);
  }, [status, data, labels]);

  return (
    <article
      {...stripTimelineProps(raw)}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="workflow-run-timeline"
      data-surface={raw.surface ?? "clean"}
      data-status={status}
      className={cn(wrtRoot, raw.className)}
    >
      <div className={wrtFrame}>
        <TimelineHeader titleId={titleId} title={raw.title ?? labels.title} summary={summary} />
        <TimelineBody
          data={data}
          labels={labels}
          onSelectRun={selectRun}
          raw={raw}
          selectedId={currentId}
          status={status}
        />
      </div>
    </article>
  );
}
