"use client";

import { cn } from "@matt-ui/utils";
import { type ReactNode, useId, useMemo } from "react";
import { SwimlanesBoard } from "./handoff-swimlanes.canvas.js";
import { buildSwimGraph, type SwimGraphModel } from "./handoff-swimlanes.model.js";
import type { HandoffSwimlanesProps, SwimlanesSurface } from "./handoff-swimlanes.types.js";
import {
  swimlanesMotion,
  swimRunStatusStyle,
  swimSurfaceStyles,
} from "./handoff-swimlanes.variants.js";

function extractSwimSectionProps(props: HandoffSwimlanesProps) {
  const {
    lanes: _l,
    tasks: _t,
    title: _ti,
    surface: _sf,
    laneHeight: _lh,
    fitHeight: _fh,
    onSelect: _os,
    onApprove: _oa,
    onReject: _or,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function SwimlanesHeader({
  headingId,
  title,
  model,
  surface,
}: {
  headingId: string;
  title: ReactNode;
  model: SwimGraphModel;
  surface: SwimlanesSurface;
}) {
  const runStyle = swimRunStatusStyle[model.runStatus];
  return (
    <header data-slot="swim-header" className="flex items-center justify-between gap-3 px-4 py-3">
      <h2
        id={headingId}
        className="m-0 truncate text-[14.5px] leading-5 font-semibold tracking-tight text-foreground"
      >
        {title}
      </h2>
      <div className="flex shrink-0 items-center gap-2.5 tabular-nums">
        <span className="text-[12px] text-muted-foreground">
          {model.doneCount} / {model.totalCount}
        </span>
        <span
          data-slot="swim-status"
          className={cn(
            "inline-flex items-center gap-1.5 px-2 py-0.5 text-[11.5px] leading-4 font-medium ring-1 ring-inset",
            swimSurfaceStyles[surface].badgeRadius,
            runStyle.cls,
          )}
        >
          {runStyle.dot && <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
          <span>{runStyle.label}</span>
        </span>
      </div>
    </header>
  );
}

export function HandoffSwimlanes(props: HandoffSwimlanesProps) {
  const { lanes, tasks, title = "交接泳道", surface = "clean", fitHeight } = props;
  const laneHeight = Math.max(48, props.laneHeight ?? 60);
  const headingId = useId();
  const model = useMemo(() => buildSwimGraph(lanes, tasks), [lanes, tasks]);
  const runStyle = swimRunStatusStyle[model.runStatus];

  return (
    <section
      aria-labelledby={headingId}
      data-slot="handoff-swimlanes"
      data-surface={surface}
      className={cn(swimSurfaceStyles[surface].shell, props.className)}
      {...extractSwimSectionProps(props)}
    >
      <style>{swimlanesMotion}</style>
      <SwimlanesHeader headingId={headingId} title={title} model={model} surface={surface} />
      <SwimlanesBoard
        model={model}
        surface={surface}
        laneHeight={laneHeight}
        fitHeight={fitHeight}
        onSelect={props.onSelect}
        onApprove={props.onApprove}
        onReject={props.onReject}
      />
      <output aria-live="polite" className="sr-only">
        {`${runStyle.label}，已完成 ${model.doneCount} / ${model.totalCount}`}
      </output>
    </section>
  );
}
