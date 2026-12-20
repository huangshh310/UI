"use client";

/**
 * CriticalPath：按智能体泳道展示任务依赖与关键路径。泳道与任务由使用者提供（data，可经 adapter 转换），
 * 组件负责排程、拖动/键盘假设调整（受控 edits 或非受控 defaultEdits）、加载 / 空 / 错误状态与结果回调。
 */
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { motion, useReducedMotion, type Transition } from "motion/react";
import { useId, useMemo } from "react";
import { Connections } from "./critical-path.chart.js";
import { LaneLabels, SpanDetail } from "./critical-path.detail.js";
import { PathFooter, PathHeader, PathTitleBar, type ChartProps } from "./critical-path.frame.js";
import {
  buildRun,
  DEFAULT_CRITICAL_PATH_LABELS,
  durationText,
  type Run,
  type ScheduledSpan,
} from "./critical-path.model.js";
import { useCriticalTimeline } from "./critical-path.state.js";
import type {
  CriticalPathBaseProps,
  CriticalPathData,
  CriticalPathLabels,
  CriticalPathProps,
} from "./critical-path.types.js";
import {
  criticalPathVariants,
  pathStyles,
  rowHeight,
  spanClass,
} from "./critical-path.variants.js";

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
function spanLabel(
  item: ScheduledSpan,
  laneName: string,
  props: Pick<ChartProps, "format" | "labels">,
) {
  const { format, labels } = props;
  const { span, slack, duration } = item;
  return [
    span.name,
    laneName,
    format(duration),
    duration !== span.duration && labels.was(format(span.duration)),
    span.failed && labels.failed,
    slack <= 0 ? labels.onCriticalPath : labels.slack(format(slack)),
  ]
    .filter(Boolean)
    .join(", ");
}
function TaskBar(props: BarProps) {
  const { item, index, run, state, detailId, transition } = props;
  const { lanes } = run;
  const { scale, selected, bindings, dragging } = state;
  const { span, slack, duration, row } = item;
  const lane = lanes[row]!;
  const pressed = item === selected;
  const label = spanLabel(item, lane.name, props);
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
interface RunTimelineProps extends Pick<
  CriticalPathBaseProps,
  "step" | "edits" | "defaultEdits" | "onEditsChange"
> {
  run: Run;
  title: string;
  format: (ms: number) => string;
  labels: CriticalPathLabels;
}
function RunTimeline({ run, title, format, labels, step = 500, ...options }: RunTimelineProps) {
  const state = useCriticalTimeline(run, step, { ...options, format, labels });
  const { selected, scale } = state;
  const { lanes } = run;
  const detailId = useId();
  const props = { run, state, title, format, labels };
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
            labels={labels}
          />
        )}
      </div>
      <PathFooter {...props} />
    </div>
  );
}

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: CriticalPathProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    step: _step,
    edits: _edits,
    defaultEdits: _defaultEdits,
    onEditsChange: _onEditsChange,
    formatDuration: _formatDuration,
    labels: _labels,
    title: _title,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const EMPTY_RUN: CriticalPathData = { lanes: [], spans: [] };

/** 数据变化时以新 key 重建时间轴，清除过期的内部编辑 */
function useRunKey(run: Run) {
  return useMemo(
    () =>
      JSON.stringify([
        run.lanes.map((l) => l.id),
        run.ordered.map(({ span, row, start, deps }) => [span.id, row, start, span.duration, deps]),
      ]),
    [run],
  );
}

export function CriticalPath<TSource = CriticalPathData>(props: CriticalPathProps<TSource>) {
  const data = useAdaptedData(props) ?? EMPTY_RUN;
  const run = useMemo(() => buildRun(data.lanes, data.spans), [data.lanes, data.spans]);
  const key = useRunKey(run);
  const status: DataStatus = resolveDataStatus(props.status, run.ordered.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_CRITICAL_PATH_LABELS, ...props.labels }),
    [props.labels],
  );
  const title = props.title ?? labels.title;
  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={status === "loading" || undefined}
      className={cn(criticalPathVariants, props.className)}
      data-slot="critical-path"
      data-status={status}
    >
      <style>{pathStyles}</style>
      {status === "success" ? (
        <RunTimeline
          key={key}
          run={run}
          title={title}
          format={props.formatDuration ?? durationText}
          labels={labels}
          step={props.step}
          edits={props.edits}
          defaultEdits={props.defaultEdits}
          onEditsChange={props.onEditsChange}
        />
      ) : (
        <>
          <PathTitleBar title={title} />
          <DataState
            className="border-0 border-t border-solid border-border/60"
            status={status}
            error={props.error}
            onRetry={props.onRetry}
            loadingState={props.loadingState}
            emptyState={props.emptyState}
            errorState={props.errorState}
            labels={labels}
          />
        </>
      )}
    </div>
  );
}
