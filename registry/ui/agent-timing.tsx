// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentTiming：多智能体运行时序图。
 * 数据由使用者提供（data，可经 adapter 转换），支持加载 / 空 / 错误状态、受控选中与键盘导航。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const agentTimingVariants =
  "@container relative isolate box-border min-w-0 w-full rounded-2xl bg-card px-4 pt-3.5 pb-2.5 font-sans text-[13px] leading-5 text-card-foreground tabular-nums shadow-sm ring-1 ring-border [--timing-l:.59] dark:[--timing-l:.76] [&_*]:box-border";
export const timingStepButton =
  "absolute m-0 cursor-pointer appearance-none overflow-hidden rounded-sm border-0 bg-transparent p-0 text-left font-sans text-[11px] leading-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";
export const timingTipClass =
  "pointer-events-none absolute z-(--ui-z-popover) box-border grid w-[170px] max-w-full gap-0.5 rounded-xl bg-popover/95 px-3 py-2 text-xs leading-4 wrap-anywhere text-popover-foreground shadow-md ring-1 ring-border backdrop-blur-sm";
export const timingInk =
  "color-mix(in oklch,currentColor 58%,var(--ui-card-foreground,var(--foreground)))";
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
/** 步骤执行状态 */
export type TimingSegmentState = "thinking" | "tool" | "waiting";

export interface TimingParticipant {
  id: string;
  name: string;
  kind?: "person" | "agent";
  color?: string;
}

export interface TimingSegment {
  id?: string;
  who: string;
  state: TimingSegmentState;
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

/** 组件数据模型：参与者、执行步骤与任务交接记录 */
export interface AgentTimingData {
  participants: readonly TimingParticipant[];
  segments: readonly TimingSegment[];
  handoffs?: readonly TimingHandoff[];
}

/** 点击或选中步骤/交接时的事件载荷 */
export type AgentTimingEvent =
  | {
      kind: "segment";
      key: string;
      participant: TimingParticipant;
      segment: TimingSegment;
    }
  | {
      kind: "handoff";
      key: string;
      from: TimingParticipant;
      to: TimingParticipant;
      handoff: TimingHandoff;
    };

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentTimingLabels extends DataStateLabels {
  title: string;
  thinking: string;
  tool: string;
  waiting: string;
  waitingForYou: string;
  idle: string;
  handoff: string;
  inProgress: string;
  now: string;
  toolCalls: (count: number) => string;
  handoffAt: (time: string) => string;
  startedAt: (time: string) => string;
  timeRange: (start: string, end: string, duration: string) => string;
  durationSeconds: (seconds: number) => string;
}

export interface AgentTimingBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 任务标题，默认读取 labels.title */
  title?: ReactNode;
  /** 从运行开始计算的当前秒数；提供时进入实时截断模式 */
  now?: number;
  /** 时间轴固定覆盖的秒数 */
  duration?: number;
  /** 参与者未指定 color 时依次使用的颜色 */
  palette?: readonly string[];
  /** 受控的当前选中事件 key */
  selectedKey?: string;
  /** 非受控的初始选中事件 key */
  defaultSelectedKey?: string;
  /** 悬停、聚焦或点击导致选中事件变化时触发 */
  onSelectedKeyChange?: (key: string | undefined) => void;
  /** 点击或选中步骤/交接事件时回调事件载荷 */
  onEventSelect?: (event: AgentTimingEvent) => void;
  /** 覆盖时间轴与读屏的时间点格式化（入参为秒） */
  formatValue?: (seconds: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentTimingLabels>;
}

export type AgentTimingProps<TSource = AgentTimingData> = AgentTimingBaseProps &
  DataSourceProps<AgentTimingData, TSource>;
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

function rowStatus(row: TimingRow, waiting: boolean, labels: AgentTimingLabels) {
  if (row.person.kind === "person") return waiting ? labels.waitingForYou : "";
  if (!row.active) return labels.idle;
  return row.active.state === "waiting" ? labels.waiting : row.active.label;
}

function TimingNames({
  plan,
  waiting,
  labels,
}: {
  plan: TimingPlan;
  waiting: boolean;
  labels: AgentTimingLabels;
}) {
  return (
    <div aria-hidden data-slot="timing-names">
      {plan.rows.map((row) => {
        const status = rowStatus(row, waiting, labels);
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
  titleId,
  title,
  plan,
  waiting,
  labels,
  format,
}: {
  titleId: string;
  title?: ReactNode;
  plan: TimingPlan | null;
  waiting: boolean;
  labels: AgentTimingLabels;
  format: (seconds: number) => string;
}) {
  const calls = plan ? plan.rows.filter((row) => row.active?.state === "tool").length : 0;
  return (
    <div
      data-slot="timing-header"
      className="mb-2 flex flex-col items-start gap-y-1 @min-[500px]:flex-row @min-[500px]:items-center @min-[500px]:justify-between"
    >
      {title && (
        <h2 id={titleId} className="m-0 min-w-0 text-[13px] leading-5 font-medium wrap-anywhere">
          {title}
        </h2>
      )}
      {plan && (
        <div className="ml-auto flex shrink-0 items-center gap-4 text-xs leading-5 text-muted-foreground @max-[500px]:ml-0">
          <output
            aria-live="polite"
            className={cn(waiting && "rounded-md bg-warning/10 px-1.5 text-warning")}
          >
            {waiting ? labels.waiting : calls ? labels.toolCalls(calls) : null}
          </output>
          <span className="font-medium text-card-foreground">{format(plan.elapsed)}</span>
        </div>
      )}
    </div>
  );
}

function TimingTipBody({
  item,
  labels,
  format,
}: {
  item: TimingItem;
  labels: AgentTimingLabels;
  format: (seconds: number) => string;
}) {
  if ("target" in item) {
    return (
      <>
        <div className="flex items-center gap-1 font-medium">
          {item.row.person.name}
          <ArrowRight size={12} aria-hidden className="shrink-0 text-muted-foreground" />
          {item.target.person.name}
        </div>
        <span>{item.label}</span>
        <span className="text-[11px] text-muted-foreground">
          {labels.handoffAt(format(item.at))}
        </span>
      </>
    );
  }
  return (
    <>
      <div className="flex items-center gap-1.5 font-medium">
        <TimingMark row={item.row} />
        {item.row.person.name}
        <span
          style={{ color: signalColor(item) }}
          className="ml-auto shrink-0 rounded-sm bg-current/10 px-1 text-[11px]"
        >
          <span style={{ color: timingInk }}>{stateLabel(item.state, labels)}</span>
        </span>
      </div>
      <span>{item.label}</span>
      <span className="text-[11px] text-muted-foreground">
        {labels.timeRange(
          format(item.at),
          item.running ? labels.now : format(item.end),
          timingLength(item.end - item.at, labels, format),
        )}
      </span>
    </>
  );
}

function TimingDetail({
  item,
  scale,
  id,
  rows,
  labels,
  format,
}: {
  item: TimingItem;
  scale: number;
  id: string;
  rows: number;
  labels: AgentTimingLabels;
  format: (seconds: number) => string;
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
      <TimingTipBody item={item} labels={labels} format={format} />
    </div>
  );
}
const timingRowHeight = 64;

const DEFAULT_AGENT_TIMING_LABELS: AgentTimingLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无运行记录",
  title: "智能体运行时序",
  thinking: "思考中",
  tool: "工具调用",
  waiting: "等待确认",
  waitingForYou: "等待你的确认",
  idle: "空闲",
  handoff: "任务交接",
  inProgress: "进行中",
  now: "现在",
  toolCalls: (count) => `${count} 次工具调用`,
  handoffAt: (time) => `交接于 ${time}`,
  startedAt: (time) => `从 ${time} 开始`,
  timeRange: (start, end, duration) => `${start} 至 ${end} · ${duration}`,
  durationSeconds: (seconds) => `${Math.round(seconds * 10) / 10} 秒`,
};

function stateLabel(state: TimingSegmentState, labels: AgentTimingLabels): string {
  if (state === "thinking") return labels.thinking;
  if (state === "tool") return labels.tool;
  return labels.waiting;
}

const two = (n: number) => String(n).padStart(2, "0");

function timingClock(seconds: number) {
  const s = Math.floor(seconds);
  const minutes = Math.floor(s / 60);
  const prefix =
    minutes < 60 ? String(minutes) : `${Math.floor(minutes / 60)}:${two(minutes % 60)}`;
  return `${prefix}:${two(s % 60)}`;
}

function timingLength(
  seconds: number,
  labels: AgentTimingLabels,
  format: (seconds: number) => string,
) {
  return seconds >= 60 ? format(seconds) : labels.durationSeconds(seconds);
}

const INTERVALS = [
  0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 20, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 10800, 21600,
  43200, 86400,
];

function timingTicks(duration: number, width: number, format: (seconds: number) => string) {
  const goal = duration / Math.max(1, width / 90);
  const interval = INTERVALS.find((n) => n >= goal) ?? Math.ceil(goal / 86400) * 86400;
  return Array.from({ length: Math.floor(duration / interval) + 1 }, (_, i) => {
    const at = i * interval;
    return {
      at,
      ratio: at / duration,
      label: interval < 1 ? `${at.toFixed(1)}s` : format(at),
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

interface TimingEventBase {
  key: string;
  row: TimingRow;
  at: number;
  label: string;
  name: string;
}

interface TimingStep extends TimingEventBase {
  state: TimingSegmentState;
  end: number;
  running: boolean;
  segment: TimingSegment;
}

interface TimingLink extends TimingEventBase {
  target: TimingRow;
  handoff: TimingHandoff;
}

type TimingItem = TimingStep | TimingLink;

function toTimingEvent(item: TimingItem): AgentTimingEvent {
  if ("target" in item) {
    return {
      kind: "handoff",
      key: item.key,
      from: item.row.person,
      to: item.target.person,
      handoff: item.handoff,
    };
  }
  return {
    kind: "segment",
    key: item.key,
    participant: item.row.person,
    segment: item.segment,
  };
}

function buildRows(participants: readonly TimingParticipant[], palette?: readonly string[]) {
  let agent = 0;
  const rows = new Map<string, TimingRow>();
  for (const person of participants) {
    if (rows.has(person.id)) continue;
    const index = rows.size;
    const fallback =
      person.kind === "person"
        ? "var(--ui-card-foreground,var(--foreground))"
        : (palette?.[agent % palette.length] ?? timingColor(agent));
    if (person.kind !== "person") agent++;
    rows.set(person.id, {
      person,
      index,
      baseline: (index + 1) * timingRowHeight - 12,
      color: person.color ?? fallback,
    });
  }
  return rows;
}

interface PlanFormatContext {
  labels: AgentTimingLabels;
  format: (seconds: number) => string;
}

function buildStep(
  segment: TimingSegment,
  row: TimingRow,
  limit: number,
  live: boolean,
  ctx: PlanFormatContext,
): TimingStep {
  const { state, start: at } = segment;
  const end = Math.min(segment.end ?? limit, limit);
  const running = live && (segment.end === undefined || segment.end > limit);
  const stateText = stateLabel(state, ctx.labels);
  const label = segment.label || stateText;
  const name = [
    row.person.name,
    stateText,
    segment.label,
    ctx.labels.startedAt(ctx.format(at)),
    timingLength(end - at, ctx.labels, ctx.format),
    running ? ctx.labels.inProgress : null,
  ]
    .filter(Boolean)
    .join("，");
  const key = `step:${segment.id ?? JSON.stringify([segment.who, at, state])}`;
  return { key, row, label, name, at, end, state, running, segment };
}

function buildLink(
  handoff: TimingHandoff,
  row: TimingRow,
  target: TimingRow,
  ctx: PlanFormatContext,
): TimingLink {
  const label = handoff.label || ctx.labels.handoff;
  const name = `${row.person.name} → ${target.person.name}，${label}，${ctx.format(handoff.at)}`;
  const key = `link:${handoff.id ?? JSON.stringify([handoff.from, handoff.to, handoff.at])}`;
  return { row, target, at: handoff.at, key, label, name, handoff };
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

const isValidSegment = (rows: Map<string, TimingRow>, s: TimingSegment) =>
  rows.has(s.who) &&
  Number.isFinite(s.start) &&
  s.start >= 0 &&
  (s.end === undefined || (Number.isFinite(s.end) && s.end > s.start));

const isValidHandoff = (rows: Map<string, TimingRow>, h: TimingHandoff) =>
  h.from !== h.to && rows.has(h.from) && rows.has(h.to) && Number.isFinite(h.at) && h.at >= 0;

interface TimingPlanOptions {
  data: AgentTimingData;
  now?: number;
  duration?: number;
  palette?: readonly string[];
  labels: AgentTimingLabels;
  format: (seconds: number) => string;
}

function timingPlan({ data, now, duration, palette, labels, format }: TimingPlanOptions) {
  const rows = buildRows(data.participants, palette);
  const validSteps = data.segments.filter((s) => isValidSegment(rows, s));
  const validLinks = (data.handoffs ?? []).filter((h) => isValidHandoff(rows, h));
  const { live, elapsed, span, limit } = timingRange(validSteps, validLinks, now, duration);
  const ctx: PlanFormatContext = { labels, format };
  const events: TimingItem[] = [];

  for (const s of validSteps) {
    if (s.start > limit) continue;
    const row = rows.get(s.who)!;
    const step = buildStep(s, row, limit, live, ctx);
    if (!(step.end > step.at || step.running)) continue;
    if (step.running) row.active = step;
    events.push(step);
  }
  for (const h of validLinks) {
    if (h.at <= limit) events.push(buildLink(h, rows.get(h.from)!, rows.get(h.to)!, ctx));
  }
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
  const x = step.at * scale;
  const end = step.end * scale;
  const base = step.row.baseline;
  const y = base - timingLevel(step);
  const from = previous ? base - timingLevel(previous) : base;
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
        const prev = steps[index - 1];
        const next = steps[index + 1];
        const path = timingSignalPath(
          step,
          scale,
          prev?.end === step.at ? prev : undefined,
          next?.at === step.end ? next : undefined,
        );
        const color = signalColor(step);
        const y = step.row.baseline - timingLevel(step);
        const end = step.end * scale;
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
  const x = scale * link.at;
  const y = link.row.baseline;
  const end = link.target.baseline;
  const dir = Math.sign(end - y);
  const color = link.row.color;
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
    const idx = event.row.index;
    const group = groups.get(idx);
    if (group) group.push(event);
    else groups.set(idx, [event]);
  }
  return (
    <svg
      aria-hidden
      data-slot="timing-signals"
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

function TimingCursor({ cursor, label }: { cursor: number; label: string }) {
  return (
    <>
      <span
        className="absolute inset-y-0 w-px bg-linear-to-b from-transparent via-current to-current opacity-60"
        style={{ left: `${cursor * 100}%`, color: timingColor(0) }}
      />
      <span
        className="absolute top-[calc(100%+6px)] -translate-x-1/2 rounded-md bg-info/10 px-1.5 py-px font-medium text-info"
        style={{ left: `clamp(24px,${cursor * 100}%,100% - 24px)` }}
      >
        {label}
      </span>
    </>
  );
}

function TimingAxis({
  plan,
  width,
  format,
}: {
  plan: TimingPlan;
  width: number;
  format: (seconds: number) => string;
}) {
  const ticks = timingTicks(plan.span, width, format);
  const cursor = plan.live ? Math.min(plan.elapsed / plan.span, 1) : undefined;
  return (
    <div
      aria-hidden
      data-slot="timing-axis"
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
      {cursor !== undefined && <TimingCursor cursor={cursor} label={format(plan.elapsed)} />}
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
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
}

function nearestTimingRow(events: TimingItem[], item: TimingItem, direction: number) {
  let best: TimingItem | undefined;
  let rows = Infinity;
  let distance = Infinity;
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
  if (key === "ArrowUp" || key === "ArrowDown") {
    return nearestTimingRow(events, item, key === "ArrowUp" ? -1 : 1);
  }
  const row = events.filter((e) => e.row === item.row);
  if (key === "Home") return row[0];
  if (key === "End") return row.at(-1);
  return row[row.indexOf(item) + (key === "ArrowLeft" ? -1 : 1)];
}

interface TimingNavigationOptions {
  events: TimingItem[];
  selectedKey?: string;
  defaultSelectedKey?: string;
  onSelectedKeyChange?: (key: string | undefined) => void;
  onEventSelect?: (event: AgentTimingEvent) => void;
}

const NAV_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"]);

function handleNavKey(
  event: KeyboardEvent<HTMLButtonElement>,
  item: TimingItem,
  events: TimingItem[],
  onShow: (next: TimingItem) => void,
  onClear: () => void,
) {
  if (event.key === "Escape") {
    onClear();
    return;
  }
  if (!NAV_KEYS.has(event.key)) return;
  event.preventDefault();
  const next = timingDestination(events, item, event.key) ?? item;
  const list = event.currentTarget.closest("ul");
  list?.querySelectorAll("button")[events.indexOf(next)]?.focus({ preventScroll: true });
  onShow(next);
}

function useTimingNavigation({
  events,
  selectedKey,
  defaultSelectedKey,
  onSelectedKeyChange,
  onEventSelect,
}: TimingNavigationOptions) {
  const [stop, setStop] = useState<string | undefined>(defaultSelectedKey);
  const [focus, setFocus] = useState<string | undefined>(defaultSelectedKey);
  const [hover, setHover] = useState<string>();
  const isControlled = selectedKey !== undefined;
  const entry = events.find((e) => e.key === (selectedKey ?? stop)) ?? events[0];
  const selected = events.find((e) => e.key === (isControlled ? selectedKey : (hover ?? focus)));

  const show = (item: TimingItem, emitSelect: boolean) => {
    setStop(item.key);
    if (!isControlled) {
      setFocus(item.key);
      setHover(undefined);
    }
    onSelectedKeyChange?.(item.key);
    if (emitSelect) onEventSelect?.(toTimingEvent(item));
  };
  const clear = () => {
    if (!isControlled) {
      setFocus(undefined);
      setHover(undefined);
    }
    onSelectedKeyChange?.(undefined);
  };
  const bind = (item: TimingItem) => ({
    tabIndex: entry === item ? 0 : -1,
    onFocus: () => show(item, false),
    onBlur: () => {
      if (!isControlled) setFocus(undefined);
      onSelectedKeyChange?.(undefined);
    },
    onClick: () => show(item, true),
    onMouseEnter: () => {
      if (!isControlled) setHover(item.key);
      onSelectedKeyChange?.(item.key);
    },
    onMouseLeave: () => {
      if (!isControlled) setHover(undefined);
      onSelectedKeyChange?.(isControlled ? undefined : focus);
    },
    onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) =>
      handleNavKey(e, item, events, (n) => show(n, false), clear),
  });

  return { selected, bind };
}
function nativeDivProps<TSource>(props: AgentTimingProps<TSource>) {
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
    now: _now,
    duration: _duration,
    palette: _palette,
    selectedKey: _selectedKey,
    defaultSelectedKey: _defaultSelectedKey,
    onSelectedKeyChange: _onSelectedKeyChange,
    onEventSelect: _onEventSelect,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function timingBox(item: TimingItem, scale: number) {
  const left = item.at * scale;
  if ("target" in item) {
    const start = item.row.baseline;
    const end = item.target.baseline;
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

interface TimingPlotProps {
  plan: TimingPlan;
  listLabel: string;
  labels: AgentTimingLabels;
  format: (seconds: number) => string;
  selectedKey?: string;
  defaultSelectedKey?: string;
  onSelectedKeyChange?: (key: string | undefined) => void;
  onEventSelect?: (event: AgentTimingEvent) => void;
}

function TimingPlot({
  plan,
  listLabel,
  labels,
  format,
  selectedKey,
  defaultSelectedKey,
  onSelectedKeyChange,
  onEventSelect,
}: TimingPlotProps) {
  const { ref, width } = useTimingWidth();
  const scale = width / plan.span;
  const nav = useTimingNavigation({
    events: plan.events,
    selectedKey,
    defaultSelectedKey,
    onSelectedKeyChange,
    onEventSelect,
  });
  const tipId = useId();
  return (
    <div
      ref={ref}
      className="relative min-w-0 flex-1"
      data-slot="timing-plot"
      style={{ height: timingRowHeight * plan.rows.length }}
    >
      <TimingAxis plan={plan} width={width} format={format} />
      <TimingSignals plan={plan} scale={scale} selected={nav.selected} />
      <ul className="m-0 list-none p-0" aria-label={listLabel}>
        {plan.events.map((item) => (
          <TimingHit key={item.key} item={item} scale={scale} nav={nav} tipId={tipId} />
        ))}
      </ul>
      {nav.selected && (
        <TimingDetail
          item={nav.selected}
          scale={scale}
          id={tipId}
          rows={plan.rows.length}
          labels={labels}
          format={format}
        />
      )}
    </div>
  );
}

const resolveTitleText = (title: ReactNode, fallback: string): string =>
  typeof title === "string" ? title : fallback;

function useTimingState<TSource>(props: AgentTimingProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.participants.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_TIMING_LABELS, ...props.labels }),
    [props.labels],
  );
  const format = props.formatValue ?? timingClock;
  const plan = useMemo(
    () =>
      data && data.participants.length > 0
        ? timingPlan({
            data,
            now: props.now,
            duration: props.duration,
            palette: props.palette,
            labels,
            format,
          })
        : null,
    [data, props.now, props.duration, props.palette, labels, format],
  );
  const settled = status === "success" ? plan : null;
  const waiting = settled ? settled.rows.some((row) => row.active?.state === "waiting") : false;
  return { status, labels, format, settled, waiting };
}

function TimingBody({
  settled,
  waiting,
  listLabel,
  labels,
  format,
  props,
}: {
  settled: TimingPlan;
  waiting: boolean;
  listLabel: string;
  labels: AgentTimingLabels;
  format: (seconds: number) => string;
  props: Pick<
    AgentTimingProps,
    "selectedKey" | "defaultSelectedKey" | "onSelectedKeyChange" | "onEventSelect"
  >;
}) {
  return (
    <div dir="ltr" className="flex pb-[26px]">
      <div className="w-7 shrink-0 @min-[500px]:w-[var(--ui-atg-gutter,120px)]">
        <TimingNames plan={settled} waiting={waiting} labels={labels} />
      </div>
      <TimingPlot
        plan={settled}
        listLabel={listLabel}
        labels={labels}
        format={format}
        selectedKey={props.selectedKey}
        defaultSelectedKey={props.defaultSelectedKey}
        onSelectedKeyChange={props.onSelectedKeyChange}
        onEventSelect={props.onEventSelect}
      />
    </div>
  );
}

export function AgentTiming<TSource = AgentTimingData>(props: AgentTimingProps<TSource>) {
  const { status, labels, format, settled, waiting } = useTimingState(props);
  const titleId = useId();
  const title = props.title ?? labels.title;

  return (
    <div
      data-slot="agent-timing"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(agentTimingVariants, props.className)}
      {...nativeDivProps(props)}
    >
      <style>{timingMotion}</style>
      <TimingHeader
        titleId={titleId}
        title={title}
        plan={settled}
        waiting={waiting}
        labels={labels}
        format={format}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        {settled && (
          <TimingBody
            settled={settled}
            waiting={waiting}
            listLabel={resolveTitleText(title, labels.title)}
            labels={labels}
            format={format}
            props={props}
          />
        )}
      </DataState>
    </div>
  );
}
