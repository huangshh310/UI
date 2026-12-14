// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { RotateCcw, UserRound } from "lucide-react";
import { motion, type Transition, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const rowHeight = 36;
export const criticalPathVariants =
  "@container/path relative isolate mx-auto box-border w-full min-w-0 max-w-[756px] rounded-xl bg-card font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border select-none [&_*]:box-border";
export const resetClass =
  "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-card px-2 py-0 font-[inherit] font-medium text-inherit shadow-sm ring-1 ring-border outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:text-muted-foreground disabled:shadow-none disabled:ring-0";
export const spanClass =
  "@container/bar group/bar absolute m-0 flex h-[22px] min-w-px touch-pan-y appearance-none items-center justify-center rounded-sm border-0 p-0 text-left font-[inherit] whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
export const pathStyles = `
[data-slot=critical-path] {
 --cp-ink:var(--ui-card-foreground,var(--card-foreground));
 --cp-card:var(--ui-card,var(--card));
 --cp-blue:var(--ui-info,var(--primary));
 --cp-green:var(--ui-success,var(--primary));
}
[data-slot=critical-path] [data-cp-kind] {
 --tone:var(--cp-ink); --tint:7%; --stroke:15%;
 cursor:grab;
 color:color-mix(in oklab,var(--tone) 76%,var(--cp-ink));
 background:color-mix(in oklab,var(--tone) var(--tint),var(--cp-card));
 box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--tone) var(--stroke),transparent);
}
[data-slot=critical-path] [data-cp-kind=llm] {--tone:oklch(from var(--cp-blue) l c 282)}
[data-slot=critical-path] [data-cp-kind=tool] {--tone:oklch(from var(--cp-green) l c 215)}
[data-slot=critical-path] [data-cp-kind=failed] {--tone:var(--ui-destructive,var(--destructive))}
[data-slot=critical-path] [data-critical=false]:not(:hover,:focus-visible,[aria-pressed=true]) {
 --tint:3%; --stroke:8%; color:var(--ui-muted-foreground,var(--muted-foreground));
}
[data-slot=critical-path] [data-cp-kind]:is(:hover,:focus-visible,[aria-pressed=true]) {--tint:11%;--stroke:45%}
[data-slot=critical-path] [data-cp-kind]:active {cursor:grabbing}
[data-slot=critical-path] [data-resize] {width:min(45%,10px);right:-2px;cursor:ew-resize;touch-action:none}
@media(pointer:coarse){[data-slot=critical-path] [data-resize]{width:min(55%,22px);right:-3px}}
@keyframes critical-grow {from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media(prefers-reduced-motion:no-preference){
 [data-slot=critical-path] [data-cp-kind] {
 transform-origin:left; animation:critical-grow var(--ui-duration-normal) var(--ui-ease-out) backwards;
 transition:background-color var(--ui-duration-fast),color var(--ui-duration-fast),box-shadow var(--ui-duration-fast);
 }
}
`;
export interface CriticalLane {
  id: string;
  name: string;
  model?: string;
  logo?: ReactNode;
  color?: string;
  person?: boolean;
}

export interface CriticalSpan {
  id: string;
  name: string;
  lane: string;
  kind: "llm" | "tool" | "agent";
  duration: number;
  start?: number;
  deps?: readonly string[];
  logo?: ReactNode;
  detail?: ReactNode;
  failed?: boolean;
}

export interface CriticalWhatIf {
  durations: Record<string, number>;
  lanes: Record<string, string>;
  end: number;
  baseEnd: number;
  critical: string[];
}

export interface CriticalPathProps extends Omit<ComponentProps<"div">, "onChange" | "children"> {
  lanes: readonly CriticalLane[];
  spans: readonly CriticalSpan[];
  step?: number;
  hint?: ReactNode;
  onChange?: (whatIf: CriticalWhatIf) => void;
  formatDuration?: (ms: number) => string;
}
function Ruler({ scale, format }: { scale: number; format: (value: number) => string }) {
  const unit = 10 ** Math.floor(Math.log10(scale / 5));
  const step = [1, 2, 3, 5, 6, 10].find((n) => n * unit >= scale / 5)! * unit;
  return (
    <div aria-hidden className="relative ml-(--gutter) mr-4 h-7 text-muted-foreground">
      {Array.from({ length: Math.ceil((scale * 0.94) / step) }, (_, i) => {
        const ms = i * step;
        const label =
          format === durationText ? format(ms).replace(" 00s", "").replace(" s", "s") : format(ms);
        return (
          <span
            key={i}
            className="absolute top-1.5 max-w-1/5 truncate pl-1 @max-[520px]/path:even:hidden"
            style={{ left: `${(ms / scale) * 100}%` }}
          >
            {label}
          </span>
        );
      })}
    </div>
  );
}

function linkPath(source: ScheduledSpan, target: ScheduledSpan, scale: number) {
  const x = (source.end / scale) * 560;
  const y = (source.row + 0.5) * rowHeight;
  const direction = Math.sign(target.row - source.row);
  const near = ((target.start - source.end) / scale) * 560 < 26;
  const toX =
    ((target.start + (near ? Math.min(target.duration / 2, scale / 62) : 0)) / scale) * 560;
  const toY = (target.row + 0.5) * rowHeight - (near ? 13 * direction : 0);
  const bend = near ? toX : Math.min(toX - 6, x + 10);
  const r = Math.min(5, Math.max(0, bend - x));
  const tail = near ? 0 : 5;
  return `M ${x} ${y} H ${bend - r} Q ${bend} ${y} ${bend} ${y + direction * r} V ${toY - direction * tail} Q ${bend} ${toY} ${bend + tail} ${toY} H ${toX}`;
}

function Connections({
  timeline,
  scale,
  baseEnd,
  transition,
}: {
  timeline: Timeline;
  scale: number;
  baseEnd: number;
  transition: Transition;
}) {
  const id = useId();
  return (
    <svg
      className="pointer-events-none absolute inset-0 size-full overflow-visible text-card-foreground"
      viewBox={`0 0 560 ${timeline.rows.length * rowHeight}`}
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <marker
          id={id}
          markerWidth="7"
          markerHeight="7"
          refX="6"
          refY="3.5"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <path d="M0 0 L6 3.5 L0 7 Z" fill="currentColor" />
        </marker>
      </defs>
      <DependencyLinks timeline={timeline} scale={scale} transition={transition} id={id} />
      {timeline.end !== baseEnd && (
        <line
          x1={(560 * baseEnd) / scale}
          x2={(560 * baseEnd) / scale}
          y1="0"
          y2="100%"
          stroke="currentColor"
          strokeDasharray="3 3"
          opacity=".25"
        />
      )}
    </svg>
  );
}

function DependencyLinks({
  timeline,
  scale,
  transition,
  id,
}: {
  timeline: Timeline;
  scale: number;
  transition: Transition;
  id: string;
}) {
  return (
    <>
      {" "}
      {timeline.items.map((item) => (
        <g key={item.span.id}>
          {item.deps.map((dep) => {
            if (dep.row === item.row) return null;
            const critical = item.slack <= 0 && dep.end === item.start - item.wait;
            return (
              <motion.path
                key={dep.span.id}
                fill="none"
                stroke="currentColor"
                vectorEffect="non-scaling-stroke"
                strokeDasharray={critical ? undefined : "3 3"}
                markerEnd={`url(#${id})`}
                initial={false}
                animate={{ d: linkPath(dep, item, scale), opacity: critical ? 0.56 : 0.18 }}
                transition={transition}
              />
            );
          })}
        </g>
      ))}
    </>
  );
}
const marks = [504, 383, 341, 511, 381, 455, 365, 469, 341];
const hues = [254, 305, 173, 350, 70, 280, 155, 310, 175];
function LaneMark({ lane, row }: { lane: CriticalLane; row: number }) {
  if (lane.person) return <UserRound aria-hidden size={14} style={{ color: lane.color }} />;
  const bits = marks[row % marks.length]!;
  return (
    <svg
      aria-hidden
      viewBox="0 0 14 14"
      className="size-3.5 shrink-0"
      style={{ color: lane.color ?? `oklch(from var(--cp-blue) l c ${hues[row % hues.length]})` }}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={1 + (i % 3) * 4.5}
          y={1 + Math.floor(i / 3) * 4.5}
          width="3"
          height="3"
          rx=".6"
          fill="currentColor"
          opacity={bits & (1 << i) ? 1 : 0.12}
        />
      ))}
    </svg>
  );
}

function SpanDetail({
  item,
  lane,
  scale,
  format,
  id,
  rows,
}: {
  item: ScheduledSpan;
  lane: CriticalLane;
  scale: number;
  format: (ms: number) => string;
  id: string;
  rows: number;
}) {
  const { span, row } = item;
  const above = row >= rows / 2;
  return (
    <div
      id={id}
      role="tooltip"
      className="absolute z-(--ui-z-popover) w-[264px] max-w-[calc(100%-16px)] rounded-lg bg-card p-3 text-xs leading-4 break-words text-card-foreground shadow-lg ring-1 ring-border select-text"
      style={{
        left: `clamp(8px,calc(var(--gutter) + (100% - var(--gutter) - 16px) * ${item.start / scale}),100% - 272px)`,
        [above ? "bottom" : "top"]: (above ? rows - 1 - row : row) * rowHeight + 37,
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <strong className="min-w-0 font-semibold">{span.name}</strong>
        <span className={span.failed ? "text-destructive" : "text-muted-foreground"}>
          {span.failed ? "Failed · " : null}
          {{ llm: "LLM call", tool: "Tool call", agent: "Agent" }[span.kind]}
        </span>
      </div>
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-muted-foreground">
        <LaneMark lane={lane} row={row} />
        {lane.name}
        {lane.model && " · "}
        {lane.logo}
        {lane.model}
      </div>
      {span.detail && <div className="mt-2 text-muted-foreground">{span.detail}</div>}
      <SpanMetrics item={item} format={format} />
    </div>
  );
}

function SpanMetrics({ item, format }: { item: ScheduledSpan; format: (ms: number) => string }) {
  const { span, duration, slack } = item;
  return (
    <dl className="mt-4 mb-0 grid grid-cols-[64px_1fr] gap-x-2 gap-y-1 [&_dd]:m-0 [&_dt]:text-muted-foreground">
      <dt>Duration</dt>
      <dd>
        {duration !== span.duration && `${format(span.duration)} → `}
        {format(duration)}
      </dd>
      <dt>Slack</dt>
      <dd>
        {slack <= 0
          ? "None – it is on the critical path"
          : `Could take ${format(slack)} longer without delaying the run`}
      </dd>
      {!!item.deps.length && (
        <>
          <dt>After</dt>
          <dd>{item.deps.map((i) => i.span.name).join(", ")}</dd>
        </>
      )}
      {!!item.next.length && (
        <>
          <dt>Unblocks</dt>
          <dd>{item.next.map((i) => i.span.name).join(", ")}</dd>
        </>
      )}
    </dl>
  );
}

function LaneLabels({ lanes }: { lanes: readonly CriticalLane[] }) {
  return (
    <>
      {lanes.map((lane, row) => (
        <div
          key={lane.id}
          aria-hidden
          className="border-0 border-b border-solid border-border/60"
          style={{ height: rowHeight }}
        >
          <div className="flex h-full w-(--gutter) items-center justify-center gap-2 border-0 border-r border-solid border-border/50 @min-[520px]/path:justify-start @min-[520px]/path:px-4">
            <LaneMark lane={lane} row={row} />
            <span className="hidden min-w-0 flex-1 truncate text-[13px] @min-[520px]/path:block">
              {lane.name}
            </span>
            <span className="hidden shrink-0 @min-[520px]/path:flex">{lane.logo}</span>
          </div>
        </div>
      ))}
    </>
  );
}
interface ScheduledSpan {
  span: CriticalSpan;
  row: number;
  duration: number;
  start: number;
  end: number;
  wait: number;
  slack: number;
  deps: ScheduledSpan[];
  next: ScheduledSpan[];
  previous?: ScheduledSpan;
}

type Adjustments = ReadonlyMap<string, { duration: number; row: number }>;

interface BaselineTask {
  span: CriticalSpan;
  row: number;
  deps: string[];
  wait: number;
  start: number;
  end: number;
}
interface Run {
  lanes: readonly CriticalLane[];
  ordered: BaselineTask[];
  baseEnd: number;
}
interface Timeline {
  items: ScheduledSpan[];
  rows: ScheduledSpan[][];
  byId: Map<string, ScheduledSpan>;
  end: number;
  critical: ScheduledSpan[];
}

function buildRun(lanes: readonly CriticalLane[], spans: readonly CriticalSpan[]): Run {
  const rows = new Map(lanes.map((lane, index) => [lane.id, index]));
  const known = new Map(spans.filter((s) => rows.has(s.lane)).map((s) => [s.id, s]));
  const visited = new Set<string>();
  const tasks = new Map<string, BaselineTask>();
  const free = lanes.map(() => 0);

  function visit(span: CriticalSpan) {
    if (visited.has(span.id)) return;
    visited.add(span.id);
    const row = rows.get(span.lane)!;
    const deps: string[] = [];
    let ready = 0;
    for (const id of span.deps ?? []) {
      const parent = known.get(id);
      if (!parent) continue;
      visit(parent);
      const task = tasks.get(id);
      if (!task) continue;
      deps.push(id);
      ready = Math.max(ready, task.end);
    }
    ready = Math.max(ready, free[row]!);
    const start = Math.max(ready, span.start ?? 0);
    const end = start + span.duration;
    tasks.set(span.id, { span, row, deps, wait: start - ready, start, end });
    free[row] = end;
  }
  const sorted = [...known.values()];
  sorted.sort((a, b) => (a.start ?? 0) - (b.start ?? 0));
  for (const span of sorted) visit(span);
  // 同一时刻的任务保留拓扑顺序，跨泳道移动后仍不会反转依赖。
  const ordered = [...tasks.values()];
  ordered.sort((a, b) => a.start - b.start);
  return { lanes, ordered, baseEnd: Math.max(0, ...free) };
}

function computeSlack(items: ScheduledSpan[], end: number) {
  // 等待间隔随前置任务平移，不能计入可延长的时间。
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i]!;
    item.slack = Math.min(item.slack, end - item.end);
    const deadline = item.start - item.wait + item.slack;
    for (const dep of item.deps) dep.slack = Math.min(dep.slack, deadline - dep.end);
    if (item.previous)
      item.previous.slack = Math.min(item.previous.slack, deadline - item.previous.end);
  }
}

function schedule(run: Run, edits: Adjustments): Timeline {
  const byId = new Map<string, ScheduledSpan>();
  const rows = run.lanes.map((): ScheduledSpan[] => []);
  const items: ScheduledSpan[] = [];
  let end = 0;
  for (const task of run.ordered) {
    const { span, wait } = task;
    const edit = edits.get(span.id);
    const row = edit?.row ?? task.row;
    const duration = edit?.duration ?? span.duration;
    const previous = rows[row]!.at(-1);
    const deps = task.deps.map((id) => byId.get(id)!);
    let ready = previous?.end ?? 0;
    for (const dep of deps) ready = Math.max(ready, dep.end);
    const start = ready + wait;
    const item: ScheduledSpan = {
      span,
      row,
      duration,
      wait,
      start,
      end: start + duration,
      slack: Infinity,
      previous,
      deps,
      next: [],
    };
    for (const dep of deps) dep.next.push(item);
    byId.set(span.id, item);
    rows[row]!.push(item);
    items.push(item);
    end = Math.max(end, item.end);
  }
  computeSlack(items, end);
  const critical = items.filter((item) => item.slack <= 0);
  return { items, rows, byId, end, critical };
}

function resultFor(run: Run, timeline: Timeline): CriticalWhatIf {
  const durations: Record<string, number> = Object.create(null);
  const lanes: Record<string, string> = Object.create(null);
  for (const { span, duration, row } of timeline.items) {
    if (duration !== span.duration) durations[span.id] = duration;
    if (run.lanes[row]!.id !== span.lane) lanes[span.id] = run.lanes[row]!.id;
  }
  return {
    durations,
    lanes,
    baseEnd: run.baseEnd,
    end: timeline.end,
    critical: timeline.critical.map((item) => item.span.id),
  };
}

function navigate(rows: ScheduledSpan[][], item: ScheduledSpan, key: string) {
  const current = rows[item.row]!;
  switch (key) {
    case "Home":
      return current[0];
    case "End":
      return current.at(-1);
    case "ArrowLeft":
      return current[current.indexOf(item) - 1];
    case "ArrowRight":
      return current[current.indexOf(item) + 1];
    default: {
      const delta = key === "ArrowUp" ? -1 : 1;
      let row = item.row + delta;
      while (rows[row]?.length === 0) row += delta;
      const distance = (s: ScheduledSpan) => Math.abs(s.start + s.end - item.start - item.end);
      return rows[row]?.reduce((a, b) => (distance(a) <= distance(b) ? a : b));
    }
  }
}

function durationText(ms: number) {
  if (ms < 60000) return ms > 0 && ms < 100 ? `${ms} ms` : `${Math.round(ms / 100) / 10} s`;
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`;
}

function difference(delta: number, format: (ms: number) => string) {
  return delta === 0
    ? "Run ends at the same time"
    : `Run ends ${format(Math.abs(delta))} ${delta < 0 ? "earlier" : "later"}`;
}
interface Gesture {
  id: number;
  x: number;
  y: number;
  item: ScheduledSpan;
  resize: boolean;
  msPerPixel: number;
  preview?: Adjustments;
}

const initialEdits: Adjustments = new Map();

interface EditContext {
  run: Run;
  timeline: Timeline;
  scale: number;
  step: number;
  active?: string;
  open?: string;
  buttons: React.RefObject<Map<string, HTMLButtonElement>>;
  chart: React.RefObject<HTMLFieldSetElement | null>;
  gesture: React.RefObject<Gesture | null>;
  dragged: React.RefObject<boolean>;
  setPreview: (value: Adjustments | undefined) => void;
  setOpen: (value: string | undefined) => void;
  setFocused: (id: string) => void;
  reset: () => void;
  commit: (edits: Adjustments) => void;
  adjust: (item: ScheduledSpan, duration: number, row: number) => Adjustments;
}
interface TimelineState {
  timeline: Timeline;
  scale: number;
  selected?: ScheduledSpan;
  edited: boolean;
  dragging: boolean;
  announcement: string;
  reset: () => void;
  chart: EditContext["chart"];
  bindings: (
    item: ScheduledSpan,
  ) => Pick<
    React.ComponentProps<"button">,
    | "ref"
    | "tabIndex"
    | "onFocus"
    | "onBlur"
    | "onClick"
    | "onKeyDown"
    | "onPointerDown"
    | "onPointerMove"
    | "onPointerUp"
    | "onPointerCancel"
    | "onLostPointerCapture"
  >;
}
function useSchedule(
  run: Run,
  format: (ms: number) => string,
  onChange: CriticalPathProps["onChange"],
) {
  const [edits, setEdits] = useState(initialEdits);
  const [preview, setPreview] = useState<Adjustments>();
  const [announcement, announce] = useState("");
  const current = preview ?? edits;
  const timeline = useMemo(() => schedule(run, current), [run, current]);
  const scale = Math.max(1, run.baseEnd, timeline.end) * 1.18;

  function commit(next: Adjustments) {
    const landed = next === current ? timeline : schedule(run, next);
    setEdits(next);
    announce(
      `${difference(landed.end - run.baseEnd, format)}. Critical path: ${landed.critical.map((i) => i.span.name).join(", ")}.`,
    );
    onChange?.(resultFor(run, landed));
  }
  function adjust(item: ScheduledSpan, duration: number, row: number) {
    const next = new Map(edits);
    const { span } = item;
    if (duration === span.duration && run.lanes[row]!.id === span.lane) next.delete(span.id);
    else next.set(span.id, { duration, row });
    return next;
  }
  return {
    timeline,
    scale,
    announcement,
    commit,
    adjust,
    setPreview,
    edited: current.size > 0,
    dragging: !!preview,
  };
}
function useCriticalTimeline(
  run: Run,
  step: number,
  format: (ms: number) => string,
  onChange: CriticalPathProps["onChange"],
): TimelineState {
  const scheduleState = useSchedule(run, format, onChange);
  const { timeline, commit } = scheduleState;
  const [open, setOpen] = useState<string>();
  const [focused, setFocused] = useState<string>();
  const gesture = useRef<Gesture | null>(null);
  const dragged = useRef(false);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const chart = useRef<HTMLFieldSetElement>(null);
  const active = focused ?? timeline.rows.find((row) => row.length)?.[0]?.span.id;
  function reset() {
    setOpen(undefined);
    if (active !== undefined) buttons.current.get(active)?.focus({ preventScroll: true });
    commit(initialEdits);
  }
  const ctx = {
    ...scheduleState,
    run,
    step,
    active,
    open,
    buttons,
    chart,
    gesture,
    dragged,
    setOpen,
    setFocused,
    reset,
  };
  return {
    ...scheduleState,
    chart,
    bindings: (item) => bindSpan(ctx, item),
    reset,
    selected: open === undefined ? undefined : timeline.byId.get(open),
  };
}

function editKey(ctx: EditContext, event: KeyboardEvent<HTMLButtonElement>, item: ScheduledSpan) {
  const { run, step, adjust, commit } = ctx;
  const { key, shiftKey, altKey } = event;
  if (shiftKey && ["ArrowLeft", "ArrowRight"].includes(key)) {
    const duration = Math.max(1, item.duration + (key === "ArrowLeft" ? -step : step));
    if (duration !== item.duration) commit(adjust(item, duration, item.row));
  } else if (altKey && ["ArrowUp", "ArrowDown"].includes(key)) {
    const row = item.row + (key === "ArrowUp" ? -1 : 1);
    if (run.lanes[row]) commit(adjust(item, item.duration, row));
  } else return false;
  return true;
}
function onKeyDown(ctx: EditContext, event: KeyboardEvent<HTMLButtonElement>, item: ScheduledSpan) {
  const { key } = event;
  const { gesture, timeline, setOpen, buttons } = ctx;
  if (event.ctrlKey || event.metaKey || gesture.current) return;
  if (key === "Escape") setOpen(undefined);
  else if (key.toLowerCase() === "r") ctx.reset();
  else if (!editKey(ctx, event, item)) {
    if (!["Home", "End", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(key)) return;
    const next = navigate(timeline.rows, item, key);
    if (next) {
      setOpen(undefined);
      buttons.current.get(next.span.id)?.focus({ preventScroll: true });
    }
  }
  event.preventDefault();
  event.stopPropagation();
}
function begin(ctx: EditContext, event: PointerEvent<HTMLButtonElement>, item: ScheduledSpan) {
  const { chart, gesture, dragged, scale } = ctx;
  if (!event.isPrimary || event.button !== 0 || !chart.current) return;
  dragged.current = false;
  const resize = (event.target as Element).hasAttribute("data-resize");
  if (event.pointerType === "touch" && !resize) return;
  event.currentTarget.setPointerCapture(event.pointerId);
  gesture.current = {
    id: event.pointerId,
    item,
    resize,
    x: event.clientX,
    y: event.clientY,
    msPerPixel: scale / chart.current.clientWidth,
  };
}
function move(ctx: EditContext, event: PointerEvent<HTMLButtonElement>) {
  const { gesture, dragged, run, timeline, setOpen, adjust, setPreview } = ctx;
  const g = gesture.current;
  if (!g || g.id !== event.pointerId) return;
  const dx = event.clientX - g.x;
  const dy = event.clientY - g.y;
  if (!dragged.current && Math.abs(g.resize ? dx : dy) < 3) return;
  dragged.current = true;
  const duration = g.resize
    ? Math.max(1, g.item.duration + Math.round((dx * g.msPerPixel) / 100) * 100)
    : g.item.duration;
  const row = g.resize
    ? g.item.row
    : Math.max(0, Math.min(run.lanes.length - 1, g.item.row + Math.round(dy / rowHeight)));
  const prior = timeline.byId.get(g.item.span.id)!;
  if (duration === prior.duration && row === prior.row) return;
  setOpen(undefined);
  g.preview = adjust(g.item, duration, row);
  setPreview(g.preview);
}
function finish(ctx: EditContext, event: PointerEvent<HTMLButtonElement>) {
  const { gesture, setPreview, commit } = ctx;
  const g = gesture.current;
  if (!g || g.id !== event.pointerId) return;
  gesture.current = null;
  setPreview(undefined);
  if (event.type === "pointerup" && g.preview) commit(g.preview);
}
function bindSpan(ctx: EditContext, item: ScheduledSpan) {
  const { active, buttons, dragged, open, setOpen, setFocused } = ctx;
  const end = (e: PointerEvent<HTMLButtonElement>) => finish(ctx, e);

  const { id } = item.span;
  return {
    ref: (el: HTMLButtonElement | null) => {
      if (el) buttons.current.set(id, el);
      else buttons.current.delete(id);
    },
    tabIndex: active === id ? 0 : -1,
    onFocus: () => setFocused(id),
    onBlur: () => setOpen(undefined),
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
      if (e.detail && dragged.current) return;
      e.currentTarget.focus({ preventScroll: true });
      setOpen(open === id ? undefined : id);
    },
    onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => onKeyDown(ctx, e, item),
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => begin(ctx, e, item),
    onPointerMove: (e: PointerEvent<HTMLButtonElement>) => move(ctx, e),
    onPointerUp: end,
    onPointerCancel: end,
    onLostPointerCapture: end,
  };
}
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
