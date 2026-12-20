"use client";

import { cn } from "@matt-ui/utils";
import { type ReactNode, useCallback, useId, useMemo, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { SwimlanesBoard } from "./handoff-swimlanes.canvas.js";
import { buildSwimGraph, type SwimGraphModel } from "./handoff-swimlanes.model.js";
import type {
  HandoffSwimlanesBaseProps,
  HandoffSwimlanesData,
  HandoffSwimlanesProps,
  SwimTask,
  SwimlanesSurface,
} from "./handoff-swimlanes.types.js";
import {
  DEFAULT_HANDOFF_SWIMLANES_LABELS,
  formatSwimCount,
  swimlanesMotion,
  swimRunStatusStyle,
  swimSurfaceStyles,
  type SwimView,
} from "./handoff-swimlanes.variants.js";

function extractSwimSectionProps<TSource>(props: HandoffSwimlanesProps<TSource>) {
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
    surface: _sf,
    laneHeight: _lh,
    fitHeight: _fh,
    selectedTaskId: _sti,
    defaultSelectedTaskId: _dsti,
    onSelectedTaskIdChange: _ostic,
    formatValue: _fv,
    labels: _lb,
    onSelect: _os,
    onApprove: _oa,
    onReject: _orj,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function useSwimView(props: Pick<HandoffSwimlanesBaseProps, "labels" | "formatValue">): SwimView {
  const labels = useMemo(
    () => ({
      ...DEFAULT_HANDOFF_SWIMLANES_LABELS,
      ...props.labels,
      runStatus: { ...DEFAULT_HANDOFF_SWIMLANES_LABELS.runStatus, ...props.labels?.runStatus },
      taskStatus: { ...DEFAULT_HANDOFF_SWIMLANES_LABELS.taskStatus, ...props.labels?.taskStatus },
      laneKind: { ...DEFAULT_HANDOFF_SWIMLANES_LABELS.laneKind, ...props.labels?.laneKind },
      taskKind: { ...DEFAULT_HANDOFF_SWIMLANES_LABELS.taskKind, ...props.labels?.taskKind },
    }),
    [props.labels],
  );
  return { labels, formatValue: props.formatValue ?? formatSwimCount };
}

function useSelectedTask(
  props: Pick<
    HandoffSwimlanesBaseProps,
    "selectedTaskId" | "defaultSelectedTaskId" | "onSelectedTaskIdChange" | "onSelect"
  >,
) {
  const {
    selectedTaskId: controlled,
    defaultSelectedTaskId,
    onSelectedTaskIdChange,
    onSelect,
  } = props;
  const [innerId, setInnerId] = useState<string | null>(() => defaultSelectedTaskId ?? null);
  const selectedTaskId = controlled !== undefined ? controlled : innerId;

  const onTaskOpenChange = useCallback(
    (task: SwimTask, open: boolean) => {
      const nextId = open ? task.id : selectedTaskId === task.id ? null : selectedTaskId;
      if (controlled === undefined) setInnerId(nextId);
      onSelectedTaskIdChange?.(open ? task.id : null);
      onSelect?.(open ? task : null);
    },
    [controlled, onSelect, onSelectedTaskIdChange, selectedTaskId],
  );

  return { selectedTaskId, onTaskOpenChange };
}

interface SwimlanesHeaderProps {
  headingId: string;
  title: ReactNode;
  showMetrics: boolean;
  model: SwimGraphModel;
  surface: SwimlanesSurface;
  view: SwimView;
}

function SwimlanesHeader({
  headingId,
  title,
  showMetrics,
  model,
  surface,
  view,
}: SwimlanesHeaderProps) {
  const runStyle = swimRunStatusStyle[model.runStatus];
  return (
    <header data-slot="swim-header" className="flex items-center justify-between gap-3 px-4 py-3">
      <h2
        id={headingId}
        className="m-0 truncate text-[14.5px] leading-5 font-semibold tracking-tight text-foreground"
      >
        {title}
      </h2>
      {showMetrics && (
        <div className="flex shrink-0 items-center gap-2.5 tabular-nums">
          <span className="text-[12px] text-muted-foreground">
            {view.labels.progress(
              view.formatValue(model.doneCount),
              view.formatValue(model.totalCount),
            )}
          </span>
          <span
            data-slot="swim-status"
            className={cn(
              "inline-flex items-center gap-1.5 px-2 py-0.5 text-[11.5px] leading-4 font-medium ring-1 ring-inset",
              swimSurfaceStyles[surface].badgeRadius,
              runStyle.cls,
            )}
          >
            {runStyle.dot && (
              <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
            )}
            <span>{view.labels.runStatus[model.runStatus]}</span>
          </span>
        </div>
      )}
    </header>
  );
}

function SwimlanesDataRegion(p: {
  props: HandoffSwimlanesBaseProps;
  status: "loading" | "empty" | "error" | "success";
  model: SwimGraphModel;
  surface: SwimlanesSurface;
  view: SwimView;
  selectedTaskId: string | null;
  onTaskOpenChange: (task: SwimTask, open: boolean) => void;
}) {
  const { props, status, model, surface, view } = p;
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={view.labels}
      skeletonRows={4}
    >
      <SwimlanesBoard
        model={model}
        surface={surface}
        view={view}
        laneHeight={Math.max(48, props.laneHeight ?? 60)}
        fitHeight={props.fitHeight}
        selectedTaskId={p.selectedTaskId}
        onTaskOpenChange={p.onTaskOpenChange}
        onApprove={props.onApprove}
        onReject={props.onReject}
      />
    </DataState>
  );
}

export function HandoffSwimlanes<TSource = HandoffSwimlanesData>(
  props: HandoffSwimlanesProps<TSource>,
) {
  const surface = props.surface ?? "clean";
  const headingId = useId();
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.lanes.length === 0);
  const view = useSwimView(props);
  const { selectedTaskId, onTaskOpenChange } = useSelectedTask(props);
  const model = useMemo(() => buildSwimGraph(data?.lanes ?? [], data?.tasks ?? []), [data]);

  return (
    <section
      aria-labelledby={headingId}
      aria-busy={status === "loading" || undefined}
      data-slot="handoff-swimlanes"
      data-surface={surface}
      data-status={status}
      className={cn(swimSurfaceStyles[surface].shell, props.className)}
      {...extractSwimSectionProps(props)}
    >
      <style>{swimlanesMotion}</style>
      <SwimlanesHeader
        headingId={headingId}
        title={props.title ?? view.labels.title}
        showMetrics={status === "success"}
        model={model}
        surface={surface}
        view={view}
      />
      <SwimlanesDataRegion
        props={props}
        status={status}
        model={model}
        surface={surface}
        view={view}
        selectedTaskId={selectedTaskId}
        onTaskOpenChange={onTaskOpenChange}
      />
      {status === "success" && (
        <output aria-live="polite" className="sr-only">
          {view.labels.announceStatus(
            view.labels.runStatus[model.runStatus],
            view.formatValue(model.doneCount),
            view.formatValue(model.totalCount),
          )}
        </output>
      )}
    </section>
  );
}
