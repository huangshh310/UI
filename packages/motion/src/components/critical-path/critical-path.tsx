"use client";

import { cn } from "@matt-ui/utils";
import { RotateCcw } from "lucide-react";
import { motion, useReducedMotion, type Transition } from "motion/react";
import { useId, useMemo } from "react";
import { Connections, Ruler } from "./critical-path.chart.js";
import { LaneLabels, SpanDetail } from "./critical-path.detail.js";
import {
  buildRun,
  difference,
  durationText,
  type Run,
  type ScheduledSpan,
} from "./critical-path.model.js";
import { useCriticalTimeline, type TimelineState } from "./critical-path.state.js";
import type { CriticalPathProps } from "./critical-path.types.js";
import {
  criticalPathVariants,
  pathStyles,
  resetClass,
  rowHeight,
  spanClass,
} from "./critical-path.variants.js";

interface ChartProps {
  run: Run;
  state: TimelineState;
  title: string;
  format: (ms: number) => string;
}
function PathHeader({ title, state, format }: Omit<ChartProps, "run">) {
  const {
    timeline: { end, critical },
    edited,
    reset,
    scale,
  } = state;
  const total = critical.reduce((sum, item) => sum + item.duration, 0);
  return (
    <>
      <div className="flex min-h-[60px] items-center justify-between gap-2 px-4 py-2">
        <div className="min-w-0">
          <div className="truncate text-[13px] leading-5 font-medium">{title}</div>
          <div className="text-muted-foreground tabular-nums">
            Critical path · {critical.length} {critical.length === 1 ? "span" : "spans"} ·{" "}
            {format(total)} of {format(end)}
          </div>
        </div>
        <button type="button" disabled={!edited} className={resetClass} onClick={reset}>
          <RotateCcw size={12} aria-hidden />
          Reset
        </button>
      </div>
      <div className="relative border-0 border-y border-solid border-border/60">
        <span className="absolute top-1.5 left-4 hidden text-[10px] font-medium tracking-wider text-muted-foreground @min-[520px]/path:inline">
          AGENT
        </span>
        <Ruler scale={scale} format={format} />
      </div>
    </>
  );
}
function PathFooter({
  run,
  state,
  format,
  hint,
}: Omit<ChartProps, "title"> & Pick<CriticalPathProps, "hint">) {
  const { baseEnd } = run;
  const {
    edited,
    timeline: { end },
    announcement,
  } = state;
  return (
    <>
      <div className="flex min-h-9 items-center justify-end px-3 text-muted-foreground @min-[520px]/path:pr-8 @min-[520px]/path:pl-(--gutter)">
        {edited ? (
          <span
            className={cn(
              "rounded-sm px-1.5 py-0.5 font-medium tabular-nums",
              end < baseEnd && "bg-success/10 text-success",
              end > baseEnd && "bg-warning/10 text-warning",
            )}
          >
            {difference(end - baseEnd, format)}
          </span>
        ) : (
          <span className="mr-auto hidden @min-[520px]/path:block">{hint}</span>
        )}
      </div>
      <output className="sr-only" aria-atomic="true">
        {announcement}
      </output>
    </>
  );
}
function BarContent({ item, changed }: { item: ScheduledSpan; changed: boolean }) {
  const { span, slack, row } = item;
  return (
    <>
      <span
        aria-hidden
        className="pointer-events-none flex w-full min-w-0 items-center justify-center gap-1 overflow-hidden @min-[44px]/bar:justify-start @min-[44px]/bar:px-1.5"
      >
        {span.logo && <span className="hidden shrink-0 @min-[16px]/bar:flex">{span.logo}</span>}
        <span className="hidden min-w-0 truncate @min-[44px]/bar:block">{span.name}</span>
      </span>
      <span
        aria-hidden
        data-resize=""
        className="absolute -inset-y-1 flex items-center justify-end"
      >
        <span
          className={cn(
            "pointer-events-none absolute -right-0.5 hidden size-2 rounded-full border border-solid border-card-foreground/50 bg-card group-hover/bar:block group-focus-visible/bar:block",
            item.next.some((i) => i.row !== row) && "block",
            slack > 0 && "opacity-50",
          )}
        />
      </span>
      {changed && (
        <span
          aria-hidden
          className="pointer-events-none absolute -top-1 -right-1 size-2 rounded-full bg-info ring-1 ring-card"
        />
      )}
    </>
  );
}
interface BarProps extends Omit<ChartProps, "title"> {
  item: ScheduledSpan;
  index: number;
  detailId: string;
  transition: Transition;
}
function TaskBar({ item, index, run, state, format, detailId, transition }: BarProps) {
  const { lanes } = run;
  const { scale, selected, bindings, dragging } = state;
  const { span, slack, duration, row } = item;
  const lane = lanes[row]!;
  const pressed = item === selected;

  const label = [
    span.name,
    lane.name,
    format(duration),
    duration !== span.duration && `was ${format(span.duration)}`,
    span.failed && "failed",
    slack <= 0 ? "on the critical path" : `${format(slack)} slack`,
  ]
    .filter(Boolean)
    .join(", ");
  return (
    <motion.button
      type="button"
      className={spanClass}
      aria-pressed={pressed}
      aria-describedby={pressed ? detailId : undefined}
      aria-label={label}
      data-cp-kind={span.failed ? "failed" : span.kind}
      data-critical={slack <= 0}
      {...bindings(item)}
      initial={false}
      animate={{
        left: `${(item.start / scale) * 100}%`,
        width: `${(duration / scale) * 100}%`,
        top: row * rowHeight + 7,
      }}
      transition={transition}
      style={{
        animationDelay: `calc(var(--ui-duration-instant) * ${Math.min(index, 20) / 4})`,
        transitionDelay: `calc(var(--ui-duration-instant) * ${slack <= 0 && !dragging ? Math.min(index, 16) / 6 : 0})`,
      }}
    >
      <BarContent item={item} changed={span.duration !== duration || span.lane !== lane.id} />
    </motion.button>
  );
}
function TaskChart(props: ChartProps & { detailId: string }) {
  const { run, state, title } = props;
  const { timeline, chart, scale, dragging } = state;
  const { baseEnd } = run;
  const { end } = timeline;
  const reduced = useReducedMotion();
  const transition: Transition =
    reduced || dragging ? { type: false } : { type: "spring", stiffness: 340, damping: 36 };
  return (
    <fieldset
      aria-label={title}
      ref={chart}
      className="absolute inset-y-0 right-4 left-(--gutter) m-0 min-w-0 border-0 p-0"
    >
      {timeline.items.length > 0 && (
        <>
          <Connections
            timeline={timeline}
            scale={scale}
            baseEnd={baseEnd}
            transition={transition}
          />
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -inset-y-1 w-px bg-card-foreground/40"
            initial={false}
            animate={{ left: `${(end / scale) * 100}%` }}
            transition={transition}
          >
            <span className="absolute -top-px -left-0.5 size-[5px] rounded-full bg-card-foreground/60" />
          </motion.div>
        </>
      )}
      {timeline.items.map((item, index) => (
        <TaskBar {...props} key={item.span.id} item={item} index={index} transition={transition} />
      ))}
    </fieldset>
  );
}
function RunTimeline({
  run,
  title = "Agent run",
  step = 500,
  hint = "Drag the end of a span to change its duration",
  formatDuration: format = durationText,
  onChange,
}: { run: Run } & Pick<
  CriticalPathProps,
  "title" | "step" | "hint" | "formatDuration" | "onChange"
>) {
  const state = useCriticalTimeline(run, step, format, onChange);
  const { selected, scale } = state;
  const { lanes } = run;
  const detailId = useId();
  const props = { run, state, title, format };
  return (
    <div className="[--gutter:36px] @min-[520px]/path:[--gutter:180px]">
      <PathHeader {...props} />
      <div className="relative">
        <LaneLabels lanes={lanes} />
        <TaskChart {...props} detailId={detailId} />{" "}
        {selected && (
          <SpanDetail
            id={detailId}
            item={selected}
            lane={lanes[selected.row]!}
            scale={scale}
            rows={lanes.length}
            format={format}
          />
        )}
      </div>
      <PathFooter {...props} hint={hint} />
    </div>
  );
}
export function CriticalPath({
  lanes,
  spans,
  step,
  hint,
  title,
  formatDuration,
  onChange,
  className,
  ...props
}: CriticalPathProps) {
  const run = useMemo(() => buildRun(lanes, spans), [lanes, spans]);
  const key = useMemo(
    () =>
      JSON.stringify([
        lanes.map((l) => l.id),
        run.ordered.map(({ span, row, start, deps }) => [span.id, row, start, span.duration, deps]),
      ]),
    [run, lanes],
  );
  return (
    <div {...props} className={cn(criticalPathVariants, className)} data-slot="critical-path">
      <style>{pathStyles}</style>
      <RunTimeline
        key={key}
        run={run}
        title={title}
        step={step}
        hint={hint}
        onChange={onChange}
        formatDuration={formatDuration}
      />
    </div>
  );
}
