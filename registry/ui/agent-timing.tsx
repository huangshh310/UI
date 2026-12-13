// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const agentTimingVariants =
  "@container relative isolate box-border min-w-0 w-full rounded-2xl bg-card px-4 pt-3.5 pb-2.5 font-sans text-[13px] leading-5 text-card-foreground tabular-nums shadow-sm ring-1 ring-border [--timing-l:.59] dark:[--timing-l:.76] [&_*]:box-border";
export const timingStepButton =
  "absolute m-0 cursor-pointer appearance-none overflow-hidden rounded-sm border-0 bg-transparent p-0 text-left font-sans text-[11px] leading-4 outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring";
export const timingTipClass =
  "pointer-events-none absolute z-(--ui-z-popover) box-border grid w-[170px] max-w-full gap-0.5 rounded-xl bg-popover/95 px-3 py-2 text-xs leading-4 wrap-anywhere text-popover-foreground shadow-md ring-1 ring-border backdrop-blur-sm";
export const timingInk =
  "color-mix(in oklch,currentColor 58%,var(--ui-card-foreground,var(--foreground)))";
export const timingStates = { thinking: "思考中", tool: "工具调用", waiting: "等待确认" };
const timingHues = [254, 305, 219, 162, 350, 60];
export function timingColor(index: number) {
  const hue = timingHues[index % timingHues.length];
  return `oklch(var(--timing-l) ${index < 2 ? 0.17 : 0.13} ${hue})`;
}
export const timingMotion = `@media (prefers-reduced-motion:no-preference){
 @keyframes matt-timing-tip {from{opacity:0;translate:0 3px}}
 @keyframes matt-timing-handoff {from{stroke-dashoffset:1}}
 @keyframes matt-timing-work {50%{opacity:.24}}
 [data-slot=timing-detail]{animation:matt-timing-tip var(--ui-duration-fast) var(--ui-ease-out)}
 [data-slot=timing-transfer]{animation:matt-timing-handoff var(--ui-duration-slow) var(--ui-ease-out)}
 [data-slot=timing-live] rect{animation:matt-timing-work calc(var(--ui-duration-slow)*3) ease-in-out infinite}
 [data-slot=timing-live] rect:nth-child(2n){animation-delay:calc(-1 * var(--ui-duration-slow))}
 [data-slot=timing-live] rect:nth-child(3n){animation-delay:calc(-2 * var(--ui-duration-slow))}
}`;
export interface TimingParticipant {
  id: string;
  name: string;
  kind?: "person" | "agent";
  color?: string;
}
export interface TimingSegment {
  id?: string;
  who: string;
  state: "thinking" | "tool" | "waiting";
  start: number;
  end?: number;
  label?: string;
}
export interface TimingHandoff {
  id?: string;
  from: string;
  to: string;
  at: number;
  label?: string;
}
export interface AgentTimingProps extends Omit<ComponentProps<"div">, "children"> {
  participants: readonly TimingParticipant[];
  segments: readonly TimingSegment[];
  handoffs?: readonly TimingHandoff[];
  now?: number;
  duration?: number;
}
function TimingMark({ row }: { row: TimingRow }) {
  const human = row.person.kind === "person";
  const mask = human ? 511 : [175, 341, 495, 365, 427][row.index % 5]!;
  return (
    <svg
      aria-hidden
      className="size-3 shrink-0"
      data-slot={row.active ? "timing-live" : "timing-mark"}
      style={{ color: row.color }}
      viewBox="0 0 12 12"
      fill="currentColor"
    >
      {Array.from({ length: 9 }, (_, n) => (
        <rect
          key={n}
          x={(n % 3) * 4}
          y={Math.floor(n / 3) * 4}
          width={3}
          height={3}
          opacity={mask & (1 << n) ? 1 : 0.18}
          rx={0.5}
        />
      ))}
    </svg>
  );
}
function rowStatus(row: TimingRow, waiting: boolean) {
  if (row.person.kind === "person") return waiting ? "等待你的确认" : "";
  if (!row.active) return "空闲";
  return row.active.state === "waiting" ? "等待确认" : row.active.label;
}
function TimingNames({ plan, waiting }: { plan: TimingPlan; waiting: boolean }) {
  return (
    <div aria-hidden>
      {plan.rows.map((row) => {
        const status = rowStatus(row, waiting);
        const color = row.active
          ? signalColor(row.active)
          : row.person.kind === "person" && waiting
            ? "var(--ui-warning,var(--warning))"
            : undefined;
        return (
          <div
            key={row.person.id}
            className="flex items-center gap-2.5 pr-2 @min-[500px]:pr-4"
            style={{ height: timingRowHeight }}
          >
            <TimingMark row={row} />
            <div data-slot="timing-name" className="hidden min-w-0 @min-[500px]:block">
              <div className="truncate text-[12.5px] leading-[18px] font-medium">
                {row.person.name}
              </div>
              {status && (
                <div
                  className="truncate text-[11.5px] leading-4 text-muted-foreground"
                  style={{ color }}
                >
                  <span style={{ color: color ? timingInk : undefined }}>{status}</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
function TimingHeader({
  title,
  plan,
  waiting,
}: {
  title?: string;
  plan: TimingPlan;
  waiting: boolean;
}) {
  const calls = plan.rows.filter((row) => row.active?.state === "tool").length;
  return (
    <div className="mb-2 flex flex-col items-start gap-y-1 @min-[500px]:flex-row @min-[500px]:items-center @min-[500px]:justify-between">
      {title && (
        <h2 className="m-0 min-w-0 text-[13px] leading-5 font-medium wrap-anywhere">{title}</h2>
      )}
      <div className="ml-auto flex shrink-0 items-center gap-4 text-xs leading-5 text-muted-foreground @max-[500px]:ml-0">
        <output
          aria-live="polite"
          className={cn(waiting && "rounded-md bg-warning/10 px-1.5 text-warning")}
        >
          {waiting ? "等待确认" : calls ? `${calls} 次工具调用` : null}
        </output>
        <span className="font-medium text-card-foreground">{timingClock(plan.elapsed)}</span>
      </div>
    </div>
  );
}
function TimingTipBody({ item }: { item: TimingItem }) {
  if ("target" in item)
    return (
      <>
        <div className="flex items-center gap-1 font-medium">
          {item.row.person.name}
          <ArrowRight size={12} aria-hidden className="shrink-0 text-muted-foreground" />
          {item.target.person.name}
        </div>
        <span>{item.label}</span>
        <span className="text-[11px] text-muted-foreground">交接于 {timingClock(item.at)}</span>
      </>
    );
  return (
    <>
      <div className="flex items-center gap-1.5 font-medium">
        <TimingMark row={item.row} />
        {item.row.person.name}
        <span
          style={{ color: signalColor(item) }}
          className="ml-auto shrink-0 rounded-sm bg-current/10 px-1 text-[11px]"
        >
          <span style={{ color: timingInk }}>{timingStates[item.state]}</span>
        </span>
      </div>
      <span>{item.label}</span>
      <span className="text-[11px] text-muted-foreground">
        {timingClock(item.at)} 至 {item.running ? "现在" : timingClock(item.end)} ·{" "}
        {timingLength(item.end - item.at)}
      </span>
    </>
  );
}
function TimingDetail({
  item,
  scale,
  id,
  rows,
}: {
  item: TimingItem;
  scale: number;
  id: string;
  rows: number;
}) {
  const other = "target" in item ? item.target.baseline : item.row.baseline;
  const top = Math.min(item.row.baseline, other) - ("target" in item ? 0 : timingLevel(item));
  const bottom = Math.max(item.row.baseline, other);
  const center = ("target" in item ? item.at : (item.at + item.end) / 2) * scale;
  const above = bottom + 90 > rows * timingRowHeight && top >= 85;
  const anchor = above ? top - 8 : Math.min(bottom + 8, Math.max(0, rows * timingRowHeight - 84));
  return (
    <div
      id={id}
      data-slot="timing-detail"
      role="tooltip"
      className={timingTipClass}
      style={{
        left: `clamp(0px,${center - 85}px,100% - 170px)`,
        top: anchor,
        transform: above ? "translateY(-100%)" : undefined,
      }}
    >
      <TimingTipBody item={item} />
    </div>
  );
}
const timingRowHeight = 64;
const two = (n: number) => String(n).padStart(2, "0");
function timingClock(seconds: number) {
  const s = Math.floor(seconds),
    minutes = Math.floor(s / 60);
  const prefix =
    minutes < 60 ? String(minutes) : `${Math.floor(minutes / 60)}:${two(minutes % 60)}`;
  return `${prefix}:${two(s % 60)}`;
}
function timingLength(seconds: number) {
  return seconds >= 60 ? timingClock(seconds) : `${Math.round(seconds * 10) / 10} 秒`;
}
const intervals = [
  0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 20, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 10800, 21600,
  43200, 86400,
];
function timingTicks(duration: number, width: number) {
  const goal = duration / Math.max(1, width / 90);
  const interval = intervals.find((n) => n >= goal) ?? Math.ceil(goal / 86400) * 86400;
  return Array.from({ length: Math.floor(duration / interval) + 1 }, (_, i) => {
    const at = i * interval;
    return {
      at,
      ratio: at / duration,
      label: interval < 1 ? `${at.toFixed(1)}s` : timingClock(at),
    };
  });
}
interface TimingRow {
  person: TimingParticipant;
  index: number;
  baseline: number;
  color: string;
  active?: TimingStep;
}
interface TimingEvent {
  key: string;
  row: TimingRow;
  at: number;
  label: string;
  name: string;
}
interface TimingStep extends TimingEvent {
  state: TimingSegment["state"];
  end: number;
  running: boolean;
}
interface TimingLink extends TimingEvent {
  target: TimingRow;
}
type TimingItem = TimingStep | TimingLink;
function timingRows(participants: AgentTimingProps["participants"]) {
  let agent = 0;
  const rows = new Map<string, TimingRow>();
  for (const person of participants) {
    if (rows.has(person.id)) continue;
    const index = rows.size;
    const color =
      person.kind === "person"
        ? "var(--ui-card-foreground,var(--foreground))"
        : timingColor(agent++);
    rows.set(person.id, {
      person,
      index,
      baseline: (index + 1) * timingRowHeight - 12,
      color: person.color ?? color,
    });
  }
  return rows;
}
function timingStep(
  segment: TimingSegment,
  row: TimingRow,
  limit: number,
  live: boolean,
): TimingStep {
  const { state, start: at } = segment;
  const end = Math.min(segment.end ?? limit, limit);
  const running = live && (segment.end === undefined || segment.end > limit);
  const label = segment.label || timingStates[state];
  const name = [
    row.person.name,
    timingStates[state],
    segment.label,
    `从 ${timingClock(at)} 开始`,
    timingLength(end - at),
    running ? "进行中" : null,
  ]
    .filter(Boolean)
    .join("，");
  const key = `step:${segment.id ?? JSON.stringify([segment.who, at, state])}`;
  return { key, row, label, name, at, end, state, running };
}
function timingLink(h: TimingHandoff, row: TimingRow, target: TimingRow): TimingLink {
  const label = h.label || "任务交接";
  const name = `${row.person.name} → ${target.person.name}，${label}，${timingClock(h.at)}`;
  const key = `link:${h.id ?? JSON.stringify([h.from, h.to, h.at])}`;
  return { row, target, at: h.at, key, label, name };
}
function timingRange(
  steps: readonly TimingSegment[],
  links: readonly TimingHandoff[],
  now: number | undefined,
  duration: number | undefined,
) {
  let extent = 0;
  for (const s of steps) extent = Math.max(extent, s.end ?? s.start);
  for (const h of links) extent = Math.max(extent, h.at);
  const live = now !== undefined && Number.isFinite(now);
  const elapsed = live ? Math.max(0, now) : extent;
  const span =
    duration !== undefined && Number.isFinite(duration) && duration > 0
      ? duration
      : Math.max(1, extent, elapsed) * 1.04;
  return { live, elapsed, span, limit: live ? Math.min(span, elapsed) : span };
}
function timingPlan({ participants, segments, handoffs = [], now, duration }: AgentTimingProps) {
  const rows = timingRows(participants);
  const events: TimingItem[] = [];
  const validSteps = segments.filter(
    (s) =>
      rows.has(s.who) &&
      Number.isFinite(s.start) &&
      s.start >= 0 &&
      (s.end === undefined || (Number.isFinite(s.end) && s.end > s.start)),
  );
  const valid = handoffs.filter(
    (h) =>
      h.from !== h.to && rows.has(h.from) && rows.has(h.to) && Number.isFinite(h.at) && h.at >= 0,
  );
  const { live, elapsed, span, limit } = timingRange(validSteps, valid, now, duration);
  for (const s of validSteps) {
    if (s.start > limit) continue;
    const row = rows.get(s.who)!;
    const step = timingStep(s, row, limit, live);
    if (!(step.end > step.at || step.running)) continue;
    if (step.running) row.active = step;
    events.push(step);
  }
  for (const h of valid)
    if (h.at <= limit) events.push(timingLink(h, rows.get(h.from)!, rows.get(h.to)!));
  events.sort((a, b) => a.at - b.at);
  return { rows: Array.from(rows.values()), events, elapsed, span, live };
}
type TimingPlan = ReturnType<typeof timingPlan>;
function timingLevel(step: TimingStep) {
  return step.state === "tool" ? 39 : 22;
}
function signalColor(step: TimingStep) {
  return step.state === "waiting" ? "var(--ui-warning,var(--warning))" : step.row.color;
}
function timingSignalPath(
  step: TimingStep,
  scale: number,
  previous?: TimingStep,
  next?: TimingStep,
) {
  const x = step.at * scale,
    end = step.end * scale,
    base = step.row.baseline;
  const y = base - timingLevel(step),
    from = previous ? base - timingLevel(previous) : base;
  const r = Math.min(4, (end - x) / 2);
  const sign = Math.sign(y - from);
  const rise = sign
    ? `M${x - r} ${from} Q${x} ${from} ${x} ${from + sign * r} V${y - sign * r} Q${x} ${y} ${x + r} ${y}`
    : `M${x} ${y}`;
  const fall = step.running
    ? `H${end}`
    : next
      ? `H${end - (next.state === step.state ? 0 : Math.min(4, ((next.end - next.at) * scale) / 2))}`
      : `H${end - r} Q${end} ${y} ${end} ${y + r} V${base - r} Q${end} ${base} ${end + r} ${base}`;
  return rise + fall;
}
function TimingFill({ step, scale }: { step: TimingStep; scale: number }) {
  const gradient = useId();
  const color = signalColor(step);
  return (
    <>
      <defs>
        <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor={color} stopOpacity=".18" />
          <stop offset="1" stopColor={color} stopOpacity=".015" />
        </linearGradient>
      </defs>
      <rect
        x={step.at * scale}
        y={step.row.baseline - timingLevel(step)}
        width={(step.end - step.at) * scale}
        height={timingLevel(step)}
        rx={3}
        fill={`url(#${gradient})`}
      />
    </>
  );
}
function SignalRow({
  steps,
  scale,
  selected,
}: {
  steps: TimingStep[];
  scale: number;
  selected?: TimingItem;
}) {
  return (
    <>
      {steps.map((step, index) => {
        const prev = steps[index - 1],
          next = steps[index + 1];
        const path = timingSignalPath(
          step,
          scale,
          prev?.end === step.at ? prev : undefined,
          next?.at === step.end ? next : undefined,
        );
        const color = signalColor(step),
          y = step.row.baseline - timingLevel(step),
          end = step.end * scale;
        return (
          <g key={step.key} opacity={selected && selected !== step ? 0.24 : 1}>
            <TimingFill step={step} scale={scale} />
            <path
              d={path}
              stroke={color}
              strokeWidth={1.25}
              strokeDasharray={step.state === "waiting" ? "3 3" : undefined}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {step.running && (
              <circle cx={end} cy={y} r={2.5} fill={color} className="stroke-card" />
            )}
          </g>
        );
      })}
    </>
  );
}
function SignalTransfer({
  link,
  scale,
  selected,
}: {
  link: TimingLink;
  scale: number;
  selected?: TimingItem;
}) {
  const x = scale * link.at,
    y = link.row.baseline,
    end = link.target.baseline;
  const dir = Math.sign(end - y),
    color = link.row.color;
  return (
    <g opacity={selected && selected !== link ? 0.22 : 1} stroke={color}>
      <line x1={x} y1={y} x2={x} y2={end} strokeDasharray="3 3" opacity=".45" />
      <line
        data-slot="timing-transfer"
        x1={x}
        y1={y}
        x2={x}
        y2={end}
        pathLength={1}
        strokeDasharray="1"
        opacity=".12"
      />
      <path d={`M${x - 2.5} ${end - dir * 7}l2.5 ${dir * 4} 2.5 ${-dir * 4}`} strokeWidth={1.2} />
      <circle cx={x} cy={y} r={2.5} className="fill-card" />
      <circle cx={x} cy={end} r={2.5} className="fill-card" />
    </g>
  );
}
function TimingSignals({
  plan,
  scale,
  selected,
}: {
  plan: TimingPlan;
  scale: number;
  selected?: TimingItem;
}) {
  const groups = new Map<number, TimingStep[]>();
  const links: TimingLink[] = [];
  for (const event of plan.events) {
    if ("target" in event) {
      links.push(event);
      continue;
    }
    const idx = event.row.index,
      group = groups.get(idx);
    if (group) group.push(event);
    else groups.set(idx, [event]);
  }
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
      fill="none"
    >
      {plan.rows.map((row) => (
        <line
          key={row.person.id}
          x1={0}
          x2="100%"
          y1={row.baseline}
          y2={row.baseline}
          className="stroke-foreground/10"
        />
      ))}
      {Array.from(groups, ([idx, steps]) => (
        <SignalRow key={idx} steps={steps} scale={scale} selected={selected} />
      ))}
      {links.map((link) => (
        <SignalTransfer key={link.key} link={link} scale={scale} selected={selected} />
      ))}
    </svg>
  );
}
function TimingAxis({ plan, width }: { plan: TimingPlan; width: number }) {
  const ticks = timingTicks(plan.span, width);
  const cursor = plan.live ? Math.min(plan.elapsed / plan.span, 1) : undefined;
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 text-[11px] leading-4 tabular-nums"
    >
      {ticks.map(({ at, ratio, label }) => (
        <div
          key={at}
          className="absolute inset-y-0 w-px bg-foreground/[.035] first:bg-transparent"
          style={{ left: `${ratio * 100}%` }}
        >
          <span
            className={cn(
              "absolute top-[calc(100%+7px)] whitespace-nowrap text-muted-foreground",
              ratio === 0
                ? "translate-x-0"
                : ratio > 0.94
                  ? "-translate-x-full"
                  : "-translate-x-1/2",
              cursor !== undefined && Math.abs(ratio - cursor) * width < 36 && "invisible",
            )}
          >
            {label}
          </span>
        </div>
      ))}
      {cursor !== undefined && (
        <>
          <span
            className="absolute inset-y-0 w-px bg-linear-to-b from-transparent via-current to-current opacity-60"
            style={{ left: `${cursor * 100}%`, color: timingColor(0) }}
          />
          <span
            className="absolute top-[calc(100%+6px)] -translate-x-1/2 rounded-md bg-info/10 px-1.5 py-px font-medium text-info"
            style={{ left: `clamp(24px,${cursor * 100}%,100% - 24px)` }}
          >
            {timingClock(plan.elapsed)}
          </span>
        </>
      )}
    </div>
  );
}
function useTimingWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(566);
  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry?.contentRect.width) setWidth(entry.contentRect.width);
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
}
function nearestTimingRow(events: TimingItem[], item: TimingItem, direction: number) {
  let best: TimingItem | undefined,
    rows = Infinity,
    distance = Infinity;
  for (const candidate of events) {
    const delta = (candidate.row.index - item.row.index) * direction;
    if (delta <= 0 || delta > rows) continue;
    const time = Math.abs(candidate.at - item.at);
    if (delta === rows && time >= distance) continue;
    best = candidate;
    rows = delta;
    distance = time;
  }
  return best;
}
function timingDestination(events: TimingItem[], item: TimingItem, key: string) {
  if (key === "ArrowUp" || key === "ArrowDown")
    return nearestTimingRow(events, item, key === "ArrowUp" ? -1 : 1);
  const row = events.filter((e) => e.row === item.row);
  if (key === "Home") return row[0];
  if (key === "End") return row.at(-1);
  return row[row.indexOf(item) + (key === "ArrowLeft" ? -1 : 1)];
}
function useTimingNavigation(events: TimingItem[]) {
  const [stop, setStop] = useState<string>();
  const [focus, setFocus] = useState<string>();
  const [hover, setHover] = useState<string>();
  const entry = events.find((e) => e.key === stop) ?? events[0];
  const selected = events.find((e) => e.key === (hover ?? focus));
  function show(key: string) {
    setStop(key);
    setFocus(key);
    setHover(undefined);
  }
  function keyDown(event: KeyboardEvent<HTMLButtonElement>, item: TimingItem) {
    if (event.key === "Escape") {
      setFocus(undefined);
      setHover(undefined);
      return;
    }
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key))
      return;
    event.preventDefault();
    const next = timingDestination(events, item, event.key) ?? item;
    const list = event.currentTarget.closest("ul");
    list?.querySelectorAll("button")[events.indexOf(next)]?.focus({ preventScroll: true });
    show(next.key);
  }
  function bind(item: TimingItem) {
    return {
      tabIndex: entry === item ? 0 : -1,
      onFocus: () => show(item.key),
      onBlur: () => setFocus(undefined),
      onClick: () => show(item.key),
      onMouseEnter: () => setHover(item.key),
      onMouseLeave: () => setHover(undefined),
      onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => keyDown(event, item),
    };
  }
  return { selected, bind };
}
function timingBox(item: TimingItem, scale: number) {
  const left = item.at * scale;
  if ("target" in item) {
    const start = item.row.baseline,
      end = item.target.baseline;
    return {
      left: left - 5,
      top: Math.min(start, end) - 4,
      width: 10,
      height: Math.abs(end - start) + 8,
    };
  }
  const h = timingLevel(item);
  return {
    left,
    top: item.row.baseline - h - 3,
    width: Math.max(5, (item.end - item.at) * scale),
    height: h + 3,
  };
}
type TimingControls = ReturnType<typeof useTimingNavigation>;
function TimingHit({
  item,
  scale,
  nav,
  tipId,
}: {
  item: TimingItem;
  scale: number;
  nav: TimingControls;
  tipId: string;
}) {
  const box = timingBox(item, scale);
  const show = "state" in item && box.width >= 40;
  const color = "state" in item ? signalColor(item) : item.row.color;
  return (
    <li>
      <button
        type="button"
        aria-label={item.name}
        aria-describedby={nav.selected === item ? tipId : undefined}
        {...nav.bind(item)}
        className={cn(
          timingStepButton,
          nav.selected && nav.selected !== item && "text-muted-foreground",
        )}
        style={{ ...box, color }}
      >
        {show && (
          <span
            style={{
              color:
                nav.selected && nav.selected !== item
                  ? "var(--ui-muted-foreground,var(--muted-foreground))"
                  : timingInk,
            }}
            className="absolute inset-x-1.5 top-1.5 block truncate"
          >
            {item.label}
          </span>
        )}
      </button>
    </li>
  );
}
function TimingPlot({ plan, title }: { plan: TimingPlan; title: string }) {
  const { ref, width } = useTimingWidth();
  const scale = width / plan.span;
  const nav = useTimingNavigation(plan.events);
  const id = useId();
  return (
    <div
      ref={ref}
      className="relative min-w-0 flex-1"
      data-slot="timing-plot"
      style={{ height: timingRowHeight * plan.rows.length }}
    >
      <TimingAxis plan={plan} width={width} />
      <TimingSignals plan={plan} scale={scale} selected={nav.selected} />
      <ul className="m-0 list-none p-0" aria-label={title}>
        {plan.events.map((item) => (
          <TimingHit key={item.key} item={item} scale={scale} nav={nav} tipId={id} />
        ))}
      </ul>
      {nav.selected && (
        <TimingDetail item={nav.selected} scale={scale} id={id} rows={plan.rows.length} />
      )}
    </div>
  );
}
export function AgentTiming({
  title = "智能体运行时序",
  participants,
  segments,
  handoffs,
  now,
  duration,
  className,
  ...props
}: AgentTimingProps) {
  const plan = useMemo(
    () => timingPlan({ participants, segments, handoffs, now, duration }),
    [participants, segments, handoffs, now, duration],
  );
  const waiting = plan.rows.some((row) => row.active?.state === "waiting");
  return (
    <div data-slot="agent-timing" className={cn(agentTimingVariants, className)} {...props}>
      <style>{timingMotion}</style>
      <TimingHeader title={title} plan={plan} waiting={waiting} />
      {plan.rows.length ? (
        <div dir="ltr" className="flex pb-[26px]">
          <div className="w-7 shrink-0 @min-[500px]:w-[var(--ui-atg-gutter,120px)]">
            <TimingNames plan={plan} waiting={waiting} />
          </div>
          <TimingPlot plan={plan} title={title} />
        </div>
      ) : (
        <p className="m-0 py-8 text-center text-xs text-muted-foreground">暂无运行记录</p>
      )}
    </div>
  );
}
