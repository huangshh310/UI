// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Coins, CornerDownRight, Cpu, FileText, Globe, List, Star, Table2 } from "lucide-react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { type ComponentProps, type ReactNode, useId, useMemo } from "react";

export const CTXR_TASK_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 32,
  mass: 0.9,
} as const;

export const CTXR_HANDOFF_SPRING = {
  type: "spring",
  stiffness: 400,
  damping: 30,
} as const;

export const DEFAULT_CONTEXT_RELAY_LABELS: ContextRelayLabels = {
  loading: "正在加载上下文接力泳道",
  empty: "暂无上下文接力数据",
  error: "上下文接力数据加载失败",
  retry: "重试",
  regionLabel: "上下文接力泳道",
  standbyText: "新实例待命 — 上下文满载时自动接力",
  handoffPill: "交接",
  handoffSummaryTitle: "交接摘要",
  handoffFrom: (fromName) => `来自 ${fromName}`,
  queueTitle: "任务队列",
  emptyQueue: "暂无待办任务",
  statusWorking: "工作中",
  statusHandingOff: "→ 交接中",
  statusDone: "✓ 已完成",
  statusRetired: "✓ 已退役",
  statusIdle: "待命",
  taskWorking: "工作中",
  taskDone: "已完成",
  taskQueued: "待处理",
  warnThresholdAria: (pct) => `上下文警戒阈值 ${pct}%`,
};

export const CONTEXT_RELAY_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-ctxr-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
@keyframes matt-ctxr-spin {
  to { transform: rotate(360deg); }
}
@keyframes matt-ctxr-pixel {
  0%, 100% { opacity: 0.34; }
  50% { opacity: 1; }
}
@keyframes matt-ctxr-beam {
  from { stroke-dashoffset: 112; opacity: 0.25; }
  20% { opacity: 1; }
  85% { opacity: 1; }
  to { stroke-dashoffset: 0; opacity: 0.2; }
}
[data-slot="ctxr-shimmer-text"] {
  background-image: linear-gradient(105deg, var(--ui-muted-foreground) 28%, var(--ui-foreground) 50%, var(--ui-muted-foreground) 72%);
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-ctxr-shimmer 2.1s linear infinite;
}
[data-slot="ctxr-spin"] {
  animation: matt-ctxr-spin 0.95s linear infinite;
  transform-origin: center;
}
[data-slot="ctxr-pixel-live"] {
  animation: matt-ctxr-pixel 1.45s ease-in-out infinite;
}
[data-slot="ctxr-bridge-beam"] {
  stroke-dasharray: 24 88;
  animation: matt-ctxr-beam 1.25s linear infinite;
}
}`;

export const CTXR_GRID_COLS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2 @max-[520px]/ctxr:grid-cols-1",
  3: "grid-cols-3 @max-[520px]/ctxr:grid-cols-1",
  4: "grid-cols-4 @max-[520px]/ctxr:grid-cols-1",
};

export const ctxrRootClass = (className?: string) =>
  cn(
    "@container/ctxr relative box-border w-full max-w-[720px] min-w-0 font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const ctxrGridClass = (laneCount: number) =>
  cn(
    "grid w-full items-stretch gap-x-[88px] gap-y-2.5 @max-[520px]/ctxr:gap-x-0 @max-[520px]/ctxr:gap-y-4",
    CTXR_GRID_COLS[laneCount] ?? CTXR_GRID_COLS[4],
  );

export const ctxrInstanceCardClass = (surface: ContextRelaySurface, status: RelayInstanceStatus) =>
  cn(
    "relative flex min-h-[115px] w-full flex-col justify-between rounded-[8px] bg-card px-3 py-2.5 text-card-foreground transition-opacity duration-(--ui-duration-normal) motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border shadow-2xs"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_4px_-1px_rgba(0,0,0,0.08)]",
    status === "retired" && "opacity-62",
  );

export const ctxrStandbyCardClass = (surface: ContextRelaySurface) =>
  cn(
    "flex min-h-[112px] w-full flex-1 items-center justify-center rounded-[8px] bg-secondary/55 px-4 py-3 text-center text-[12px] leading-4 text-muted-foreground",
    surface === "classic"
      ? "border border-dashed border-border-strong"
      : "shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
  );

export const ctxrStatusPillClass = (status: RelayInstanceStatus): string => {
  const base =
    "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] leading-3.5 font-medium whitespace-nowrap";
  if (status === "working") return cn(base, "bg-info-soft text-info");
  if (status === "handing-off") return cn(base, "bg-warning-soft text-warning");
  if (status === "done") return cn(base, "bg-success-soft text-success");
  return cn(base, "bg-secondary text-muted-foreground");
};

export const ctxrActivityClass = (status: RelayInstanceStatus): string => {
  const base = "mt-2 truncate text-[12px] leading-4";
  if (status === "handing-off") return cn(base, "font-medium text-warning");
  if (status === "working") return cn(base, "font-medium text-foreground");
  return cn(base, "text-muted-foreground");
};

export const ctxrMeterFillClass = (level: RelayContextLevel): string => {
  const base =
    "h-full rounded-full transition-[width,background-color] duration-(--ui-duration-normal) motion-reduce:transition-none";
  if (level === "retired") return cn(base, "bg-muted-foreground/45");
  if (level === "critical") return cn(base, "bg-[var(--ui-palette-red)]");
  if (level === "warn") return cn(base, "bg-[var(--ui-palette-orange)]");
  return cn(base, "bg-[var(--ui-palette-blue)]");
};

export const ctxrBridgePillClass = (active: boolean) =>
  cn(
    "relative z-10 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] leading-3.5 font-medium whitespace-nowrap transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
    active
      ? "bg-info-soft text-info shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--ui-palette-blue)_40%,transparent)]"
      : "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const ctxrQueueTrayClass = (surface: ContextRelaySurface) =>
  cn(
    "flex min-h-[380px] flex-1 flex-col rounded-[14px] bg-secondary/65 p-1",
    surface === "classic" ? "border border-border" : "shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
  );

export const ctxrTaskCardClass = (surface: ContextRelaySurface, status: RelayTaskStatus) =>
  cn(
    "flex min-h-[74px] flex-col justify-between gap-1.5 rounded-[10px] bg-card px-2.5 py-2 text-card-foreground transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]",
    status === "done" && "opacity-60",
  );

export const ctxrTaskStatusClass = (status: RelayTaskStatus): string => {
  const base =
    "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] leading-3 font-medium whitespace-nowrap";
  if (status === "working") return cn(base, "bg-info-soft text-info");
  if (status === "done") return cn(base, "bg-success-soft text-success");
  return cn(base, "bg-secondary text-muted-foreground");
};

export const ctxrStateWrapClass = (surface: ContextRelaySurface) =>
  cn(
    "w-full rounded-[14px] bg-card",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const CTXR_CLS = {
  handoffCard:
    "mb-1.5 flex flex-col gap-1 rounded-[10px] border border-[color-mix(in_srgb,var(--ui-palette-blue)_28%,transparent)] bg-info-soft px-2.5 py-2",
  queueHeader:
    "grid h-7 grid-cols-[1fr_auto_1fr] items-center px-2 text-[11px] font-medium text-muted-foreground",
  queueCount:
    "inline-flex min-w-[18px] items-center justify-center justify-self-end rounded-[5px] bg-card px-1.5 py-0.5 text-[10px] leading-3 font-medium text-muted-foreground tabular-nums shadow-[0_0_0_0.5px_var(--ui-border)]",
  tagPill:
    "inline-flex max-w-[100px] items-center truncate rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10px] leading-3 font-medium text-muted-foreground",
  avatarBox:
    "inline-flex size-[22px] shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-card shadow-[inset_0_0_0_0.5px_var(--ui-border-strong)]",
  meterTrack: "relative h-[3px] flex-1 overflow-visible rounded-full bg-secondary",
  warnTick: "pointer-events-none absolute top-[-2px] h-[7px] w-px bg-border-strong",
  bridgeWrap:
    "pointer-events-none absolute top-1/2 left-full z-10 flex h-7 w-[88px] -translate-y-1/2 items-center justify-center @max-[520px]/ctxr:hidden",
} as const;

const OWNED_RELAY_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,instances,tasks,handoffs,slots,warnAt,surface,labels,className".split(
    ",",
  ),
);

export const pickRelayDataStateProps = (props: ContextRelayProps<unknown>) => ({
  error: props.error,
  onRetry: props.onRetry,
  loadingState: props.loadingState,
  emptyState: props.emptyState,
  errorState: props.errorState,
});

export const omitContextRelayProps = (
  props: ContextRelayProps<unknown>,
): Omit<ComponentProps<"div">, "children"> => {
  const attrs: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!OWNED_RELAY_KEYS.has(key)) attrs[key] = value;
  }
  return attrs as Omit<ComponentProps<"div">, "children">;
};
export type ContextRelaySurface = "clean" | "classic";

export type RelayInstanceStatus = "working" | "handing-off" | "done" | "retired" | "idle";

export type RelayTaskStatus = "queued" | "working" | "done";

export type RelaySourceKind = "web" | "file" | "reviews" | "table";

export type RelayContextLevel = "normal" | "warn" | "critical" | "retired";

export interface RelayTaskTag {
  label: string;
  color?: string;
  bg?: string;
}

export interface RelayInstance {
  id: string;
  name: string;
  model?: string;
  color?: string;
  logo?: ReactNode;
  status: RelayInstanceStatus;
  activity?: string;
  contextUsed: number;
  contextLimit: number;
  lastNote?: string;
}

export interface RelayHandoff {
  id: string;
  from: string;
  to: string;
  summary: string;
  tokens: number;
}

export interface RelayTask {
  id: string;
  title: string;
  source?: string;
  sourceKind?: RelaySourceKind;
  status: RelayTaskStatus;
  assignee: string;
  tags?: readonly RelayTaskTag[];
  tokens?: number;
}

export interface ContextRelayData {
  instances: readonly RelayInstance[];
  tasks: readonly RelayTask[];
  handoffs?: readonly RelayHandoff[];
}

export interface ContextRelayLabels extends DataStateLabels {
  regionLabel: string;
  standbyText: string;
  handoffPill: string;
  handoffSummaryTitle: string;
  handoffFrom: (fromName: string) => string;
  queueTitle: string;
  emptyQueue: string;
  statusWorking: string;
  statusHandingOff: string;
  statusDone: string;
  statusRetired: string;
  statusIdle: string;
  taskWorking: string;
  taskDone: string;
  taskQueued: string;
  warnThresholdAria: (pct: number) => string;
}

export interface ContextRelayBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  instances?: readonly RelayInstance[];
  tasks?: readonly RelayTask[];
  handoffs?: readonly RelayHandoff[];
  slots?: number;
  warnAt?: number;
  surface?: ContextRelaySurface;
  labels?: Partial<ContextRelayLabels>;
}

export type ContextRelayProps<TSource = ContextRelayData> = ContextRelayBaseProps &
  DataSourceProps<ContextRelayData, TSource>;

export interface RelayViewContext {
  idPrefix: string;
  surface: ContextRelaySurface;
  warnAt: number;
  labels: ContextRelayLabels;
  reducedMotion: boolean;
}

export interface RelayBridgeState {
  active: boolean;
  pulsing: boolean;
}

export interface RelayLaneModel {
  index: number;
  instance?: RelayInstance;
  tasks: readonly RelayTask[];
  handoff?: RelayHandoff;
  handoffFromName?: string;
  bridge?: RelayBridgeState;
}
const CTXR_DEFAULT_SLOTS = 2;
const CTXR_MIN_SLOTS = 1;
const CTXR_MAX_SLOTS = 4;
const CTXR_DEFAULT_WARN_AT = 0.8;
const CTXR_CRITICAL_AT = 0.95;

const clampRelaySlots = (slots?: number): number => {
  if (typeof slots !== "number" || !Number.isFinite(slots)) return CTXR_DEFAULT_SLOTS;
  return Math.min(CTXR_MAX_SLOTS, Math.max(CTXR_MIN_SLOTS, Math.trunc(slots)));
};

const clampRelayWarnAt = (warnAt?: number): number => {
  if (typeof warnAt !== "number" || !Number.isFinite(warnAt)) return CTXR_DEFAULT_WARN_AT;
  return Math.min(0.95, Math.max(0.1, warnAt));
};

const formatRelayTokens = (count: number): string => {
  if (!Number.isFinite(count) || count <= 0) return "0";
  if (count < 1000) return `${Math.round(count)}`;
  const thousands = count / 1000;
  if (thousands >= 10) return `${Math.round(thousands)}k`;
  const rounded = Math.round(thousands * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}k`;
};

const computeContextRatio = (used: number, limit: number): number => {
  if (!Number.isFinite(used) || !Number.isFinite(limit) || limit <= 0) return 0;
  return Math.min(1, Math.max(0, used / limit));
};

const resolveContextLevel = (
  status: RelayInstanceStatus,
  ratio: number,
  warnAt: number,
): RelayContextLevel => {
  if (status === "retired") return "retired";
  if (ratio >= CTXR_CRITICAL_AT) return "critical";
  if (ratio >= warnAt) return "warn";
  return "normal";
};

const resolveInstanceStatusLabel = (
  status: RelayInstanceStatus,
  labels: ContextRelayLabels,
): string => {
  if (status === "working") return labels.statusWorking;
  if (status === "handing-off") return labels.statusHandingOff;
  if (status === "done") return labels.statusDone;
  if (status === "retired") return labels.statusRetired;
  return labels.statusIdle;
};

const hashRelaySeed = (input: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

/** 按实例 id 生成左右对称的 3×3 点阵，避免无自定义图标时头像雷同 */
const buildRelayPixelGrid = (id: string): readonly boolean[] => {
  const seed = hashRelaySeed(id || "relay");
  const cells = Array.from({ length: 9 }, () => false);
  for (let row = 0; row < 3; row += 1) {
    const outerOn = Boolean((seed >>> (row * 2)) & 1);
    const centerOn = Boolean((seed >>> (row * 2 + 1)) & 1);
    cells[row * 3] = outerOn;
    cells[row * 3 + 2] = outerOn;
    cells[row * 3 + 1] = centerOn;
  }
  cells[4] = true;
  if (cells.filter(Boolean).length < 4) {
    cells[0] = true;
    cells[2] = true;
    cells[7] = true;
  }
  return cells;
};

interface RelayDirectInputs {
  instances?: readonly RelayInstance[];
  tasks?: readonly RelayTask[];
  handoffs?: readonly RelayHandoff[];
}

const resolveContextRelayData = (
  direct: RelayDirectInputs,
  adapted: ContextRelayData | undefined,
): ContextRelayData | undefined => {
  const base = adapted ?? { instances: [], tasks: [], handoffs: [] };
  const instances = direct.instances ?? base.instances;
  if (instances.length === 0) return undefined;
  return {
    instances,
    tasks: direct.tasks ?? base.tasks,
    handoffs: direct.handoffs ?? base.handoffs ?? [],
  };
};

const resolveBridgeState = (
  left: RelayInstance | undefined,
  right: RelayInstance | undefined,
  handoffs: readonly RelayHandoff[],
  warnAt: number,
): RelayBridgeState => {
  if (!left) return { active: false, pulsing: false };
  const ratio = computeContextRatio(left.contextUsed, left.contextLimit);
  const linked = handoffs.some((item) => item.from === left.id && (!right || item.to === right.id));
  const handingOff = left.status === "handing-off";
  const warnActive = left.status !== "retired" && left.status !== "done" && ratio >= warnAt;
  const active = handingOff || linked || warnActive;
  const pulsing = handingOff || warnActive || (linked && right?.status !== "done");
  return { active, pulsing };
};

const groupTasksByAssignee = (tasks: readonly RelayTask[]): Map<string, RelayTask[]> => {
  const map = new Map<string, RelayTask[]>();
  for (const task of tasks) {
    const bucket = map.get(task.assignee);
    if (bucket) bucket.push(task);
    else map.set(task.assignee, [task]);
  }
  return map;
};

const deriveRelayLanes = (
  data: ContextRelayData,
  slots: number,
  warnAt: number,
): readonly RelayLaneModel[] => {
  const laneCount = Math.max(data.instances.length, clampRelaySlots(slots));
  const handoffs = data.handoffs ?? [];
  const tasksByAssignee = groupTasksByAssignee(data.tasks);
  const nameById = new Map<string, string>();
  for (const inst of data.instances) nameById.set(inst.id, inst.name);

  return Array.from({ length: laneCount }, (_, index): RelayLaneModel => {
    const instance = data.instances[index];
    const nextInstance = data.instances[index + 1];
    const tasks = instance ? (tasksByAssignee.get(instance.id) ?? []) : [];
    const handoff = instance ? handoffs.find((item) => item.to === instance.id) : undefined;
    const handoffFromName = handoff ? (nameById.get(handoff.from) ?? handoff.from) : undefined;
    const bridge =
      index < laneCount - 1
        ? resolveBridgeState(instance, nextInstance, handoffs, warnAt)
        : undefined;
    return { index, instance, tasks, handoff, handoffFromName, bridge };
  });
};
const RELAY_PIXEL_OFFSETS = [1, 4.2, 7.4] as const;

interface RelayPixelAvatarProps {
  instance: RelayInstance;
  live: boolean;
}

function RelayPixelAvatar({ instance, live }: RelayPixelAvatarProps) {
  const cells = useMemo(() => buildRelayPixelGrid(instance.id), [instance.id]);
  const fillColor = instance.color ?? "var(--ui-palette-blue)";

  if (instance.logo) {
    return (
      <span aria-hidden="true" data-slot="ctxr-avatar" className={CTXR_CLS.avatarBox}>
        <span className="inline-flex size-full items-center justify-center [&_svg]:size-3.5">
          {instance.logo}
        </span>
      </span>
    );
  }

  return (
    <span aria-hidden="true" data-slot="ctxr-avatar" className={CTXR_CLS.avatarBox}>
      <svg width={13} height={13} viewBox="0 0 11 11" aria-hidden="true" className="block shrink-0">
        {cells.map((active, idx) => {
          if (!active) return null;
          const row = Math.floor(idx / 3);
          const col = idx % 3;
          return (
            <rect
              key={idx}
              x={RELAY_PIXEL_OFFSETS[col]}
              y={RELAY_PIXEL_OFFSETS[row]}
              width={2.5}
              height={2.5}
              rx={0.5}
              fill={fillColor}
              data-slot={live ? "ctxr-pixel-live" : undefined}
              style={live ? { animationDelay: `${(row + col) * 150}ms` } : undefined}
            />
          );
        })}
      </svg>
    </span>
  );
}

interface RelaySpinRingProps {
  reducedMotion: boolean;
}

function RelaySpinRing({ reducedMotion }: RelaySpinRingProps) {
  return (
    <svg width={11} height={11} viewBox="0 0 14 14" aria-hidden="true" className="block shrink-0">
      <circle
        cx={7}
        cy={7}
        r={5}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.28}
        strokeWidth={1.6}
      />
      <circle
        data-slot={reducedMotion ? undefined : "ctxr-spin"}
        cx={7}
        cy={7}
        r={5}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeDasharray="10 22"
      />
    </svg>
  );
}

interface RelayStatusBadgeProps {
  status: RelayInstanceStatus;
  ctx: RelayViewContext;
}

function RelayStatusBadge({ status, ctx }: RelayStatusBadgeProps) {
  const text = resolveInstanceStatusLabel(status, ctx.labels);
  return (
    <output
      data-slot="ctxr-status-pill"
      data-status={status}
      className={ctxrStatusPillClass(status)}
    >
      {status === "working" ? <RelaySpinRing reducedMotion={ctx.reducedMotion} /> : null}
      <span>{text}</span>
    </output>
  );
}

interface RelayContextMeterProps {
  instance: RelayInstance;
  ctx: RelayViewContext;
}

function RelayContextMeter({ instance, ctx }: RelayContextMeterProps) {
  const ratio = computeContextRatio(instance.contextUsed, instance.contextLimit);
  const level = resolveContextLevel(instance.status, ratio, ctx.warnAt);
  const fillPct = Math.round(ratio * 1000) / 10;
  const warnPct = Math.round(ctx.warnAt * 100);
  const readout = `${formatRelayTokens(instance.contextUsed)} / ${formatRelayTokens(instance.contextLimit)}`;

  return (
    <div className="mt-2 flex items-center gap-2">
      <div
        data-slot="ctxr-meter-track"
        aria-label={ctx.labels.warnThresholdAria(warnPct)}
        className={CTXR_CLS.meterTrack}
      >
        <div
          data-slot="ctxr-meter-fill"
          data-level={level}
          className={ctxrMeterFillClass(level)}
          style={{ width: `${fillPct}%` }}
        />
        <span
          aria-hidden="true"
          data-slot="ctxr-warn-tick"
          className={CTXR_CLS.warnTick}
          style={{ left: `${warnPct}%` }}
        />
      </div>
      <output
        data-slot="ctxr-meter-readout"
        className="shrink-0 text-[11px] leading-3.5 text-muted-foreground tabular-nums"
      >
        {readout}
      </output>
    </div>
  );
}

interface RelayInstanceCardProps {
  instance: RelayInstance;
  ctx: RelayViewContext;
}

function RelayInstanceCard({ instance, ctx }: RelayInstanceCardProps) {
  const ratio = computeContextRatio(instance.contextUsed, instance.contextLimit);
  const level = resolveContextLevel(instance.status, ratio, ctx.warnAt);
  const isLive = instance.status === "working" || instance.status === "handing-off";
  const shimmer = instance.status === "working" && !ctx.reducedMotion;

  return (
    <article
      data-slot="ctxr-instance-card"
      data-instance-id={instance.id}
      data-status={instance.status}
      data-context-level={level}
      className={ctxrInstanceCardClass(ctx.surface, instance.status)}
    >
      <div className="flex items-start gap-2">
        <RelayPixelAvatar instance={instance} live={isLive && !ctx.reducedMotion} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] leading-4 font-semibold text-foreground">
            {instance.name}
          </div>
          {instance.model ? (
            <div className="mt-0.5 flex items-center gap-1 truncate text-[11px] leading-3.5 text-muted-foreground">
              <Cpu aria-hidden="true" size={10} className="shrink-0" />
              <span className="truncate">{instance.model}</span>
            </div>
          ) : null}
        </div>
        <RelayStatusBadge status={instance.status} ctx={ctx} />
      </div>

      <p
        data-slot={shimmer ? "ctxr-shimmer-text" : "ctxr-activity-text"}
        className={ctxrActivityClass(instance.status)}
      >
        {instance.activity ?? resolveInstanceStatusLabel(instance.status, ctx.labels)}
      </p>

      <RelayContextMeter instance={instance} ctx={ctx} />

      <div className="mt-2 flex min-h-3.5 items-center gap-1 text-[11px] leading-3.5 text-muted-foreground">
        {instance.lastNote ? (
          <>
            <CornerDownRight aria-hidden="true" size={11} className="shrink-0" />
            <span className="truncate">{instance.lastNote}</span>
          </>
        ) : null}
      </div>
    </article>
  );
}

interface RelayStandbyCardProps {
  ctx: RelayViewContext;
}

function RelayStandbyCard({ ctx }: RelayStandbyCardProps) {
  return (
    <article data-slot="ctxr-standby-card" className={ctxrStandbyCardClass(ctx.surface)}>
      <span>{ctx.labels.standbyText}</span>
    </article>
  );
}
interface RelaySourceIconProps {
  kind?: RelaySourceKind;
}

function RelaySourceIcon({ kind }: RelaySourceIconProps) {
  const cls = "shrink-0 text-muted-foreground";
  if (kind === "file") return <FileText aria-hidden="true" size={11} className={cls} />;
  if (kind === "reviews") return <Star aria-hidden="true" size={11} className={cls} />;
  if (kind === "table") return <Table2 aria-hidden="true" size={11} className={cls} />;
  return <Globe aria-hidden="true" size={11} className={cls} />;
}

interface RelayHandoffCardProps {
  handoff: RelayHandoff;
  fromName: string;
  ctx: RelayViewContext;
}

function RelayHandoffCard({ handoff, fromName, ctx }: RelayHandoffCardProps) {
  return (
    <motion.article
      data-slot="ctxr-handoff-card"
      data-handoff-id={handoff.id}
      initial={ctx.reducedMotion ? false : { opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={ctx.reducedMotion ? { duration: 0 } : CTXR_HANDOFF_SPRING}
      className={CTXR_CLS.handoffCard}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 text-[11px] leading-3.5 font-semibold text-info">
          <FileText aria-hidden="true" size={11} className="shrink-0" />
          <span>{ctx.labels.handoffSummaryTitle}</span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] leading-3.5 font-medium text-info tabular-nums">
          <Coins aria-hidden="true" size={11} className="shrink-0" />
          <span>{formatRelayTokens(handoff.tokens)}</span>
        </span>
      </div>
      <p className="m-0 text-[12px] leading-4 text-foreground">{handoff.summary}</p>
      <div className="mt-0.5 text-[11px] leading-3.5 text-info">
        {ctx.labels.handoffFrom(fromName)}
      </div>
    </motion.article>
  );
}

interface RelayTagBadgeProps {
  tag: RelayTaskTag;
}

function RelayTagBadge({ tag }: RelayTagBadgeProps) {
  const customStyle =
    tag.color || tag.bg ? { color: tag.color, backgroundColor: tag.bg } : undefined;
  return (
    <span data-slot="ctxr-task-tag" className={CTXR_CLS.tagPill} style={customStyle}>
      {tag.label}
    </span>
  );
}

interface RelayTaskFooterProps {
  task: RelayTask;
  ctx: RelayViewContext;
}

function RelayTaskFooter({ task, ctx }: RelayTaskFooterProps) {
  const visibleTags = task.tags?.slice(0, 2) ?? [];
  const showStatus = task.status === "working" || task.status === "done";

  return (
    <div className="flex items-center gap-1.5">
      {showStatus ? (
        <span
          data-slot="ctxr-task-status"
          data-status={task.status}
          className={ctxrTaskStatusClass(task.status)}
        >
          {task.status === "working" ? <RelaySpinRing reducedMotion={ctx.reducedMotion} /> : null}
          <span>{task.status === "working" ? ctx.labels.taskWorking : ctx.labels.taskDone}</span>
        </span>
      ) : null}
      {visibleTags.map((tag, idx) => (
        <RelayTagBadge key={`${tag.label}-${idx}`} tag={tag} />
      ))}
      {task.tokens !== undefined ? (
        <span
          data-slot="ctxr-task-tokens"
          className="ml-auto inline-flex shrink-0 items-center gap-1 text-[11px] leading-3.5 text-muted-foreground tabular-nums"
        >
          <Coins aria-hidden="true" size={11} className="shrink-0" />
          <span>{formatRelayTokens(task.tokens)}</span>
        </span>
      ) : null}
    </div>
  );
}

interface RelayTaskCardProps {
  task: RelayTask;
  ctx: RelayViewContext;
}

function RelayTaskCard({ task, ctx }: RelayTaskCardProps) {
  return (
    <motion.li
      layout={ctx.reducedMotion ? false : "position"}
      layoutId={ctx.reducedMotion ? undefined : `${ctx.idPrefix}-task-${task.id}`}
      transition={ctx.reducedMotion ? { duration: 0 } : CTXR_TASK_SPRING}
      data-slot="ctxr-task-card"
      data-task-id={task.id}
      data-status={task.status}
      className={ctxrTaskCardClass(ctx.surface, task.status)}
    >
      <div className="flex flex-col gap-1">
        <div className="truncate text-[12.5px] leading-4 font-medium text-foreground">
          {task.title}
        </div>
        {task.source ? (
          <div className="flex items-center gap-1.5 text-[11px] leading-3.5 text-muted-foreground">
            <RelaySourceIcon kind={task.sourceKind} />
            <span className="truncate">{task.source}</span>
          </div>
        ) : null}
      </div>
      <RelayTaskFooter task={task} ctx={ctx} />
    </motion.li>
  );
}

interface RelayQueueTrayProps {
  lane: RelayLaneModel;
  ctx: RelayViewContext;
}

function RelayQueueTray({ lane, ctx }: RelayQueueTrayProps) {
  const queueAria = lane.instance
    ? `${lane.instance.name}${ctx.labels.queueTitle}`
    : ctx.labels.queueTitle;

  return (
    <section
      aria-label={queueAria}
      data-slot="ctxr-queue-tray"
      data-lane-index={lane.index}
      data-instance-id={lane.instance?.id}
      className={ctxrQueueTrayClass(ctx.surface)}
    >
      <div className={CTXR_CLS.queueHeader}>
        <List aria-hidden="true" size={13} className="shrink-0" />
        <span>{ctx.labels.queueTitle}</span>
        <output data-slot="ctxr-queue-count" className={CTXR_CLS.queueCount}>
          {lane.tasks.length}
        </output>
      </div>
      {lane.handoff ? (
        <RelayHandoffCard
          handoff={lane.handoff}
          fromName={lane.handoffFromName ?? lane.handoff.from}
          ctx={ctx}
        />
      ) : null}
      {lane.tasks.length > 0 ? (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {lane.tasks.map((task) => (
            <RelayTaskCard key={task.id} task={task} ctx={ctx} />
          ))}
        </ul>
      ) : (
        <p className="m-0 flex flex-1 items-center justify-center px-3 py-6 text-center text-[11px] text-muted-foreground">
          {lane.instance ? ctx.labels.emptyQueue : null}
        </p>
      )}
    </section>
  );
}
interface RelayBridgeSvgProps {
  gradId: string;
  strokeColor: string;
  active: boolean;
  showBeam: boolean;
}

function RelayBridgeSvg({ gradId, strokeColor, active, showBeam }: RelayBridgeSvgProps) {
  return (
    <svg
      aria-hidden="true"
      width={88}
      height={28}
      viewBox="0 0 88 28"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      <defs>
        <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1={0} y1={14} x2={88} y2={14}>
          <stop offset="0%" stopColor="var(--ui-palette-blue)" stopOpacity={0.35} />
          <stop offset="50%" stopColor="var(--ui-signal)" stopOpacity={1} />
          <stop offset="100%" stopColor="var(--ui-palette-cyan)" stopOpacity={0.45} />
        </linearGradient>
      </defs>
      <path
        d="M 0 14 H 88"
        fill="none"
        stroke={strokeColor}
        strokeWidth={active ? 1.6 : 1.25}
        strokeLinecap="round"
      />
      {showBeam ? (
        <path
          data-slot="ctxr-bridge-beam"
          d="M 0 14 H 88"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
      ) : null}
      <circle cx={0} cy={14} r={3} fill="var(--ui-card)" stroke={strokeColor} strokeWidth={1.5} />
      <circle cx={88} cy={14} r={3} fill="var(--ui-card)" stroke={strokeColor} strokeWidth={1.5} />
    </svg>
  );
}

interface RelayHandoffBridgeProps {
  bridge: RelayBridgeState;
  ctx: RelayViewContext;
}

function RelayHandoffBridge({ bridge, ctx }: RelayHandoffBridgeProps) {
  const uid = useId();
  const safeId = uid.replace(/[^a-zA-Z0-9_-]/g, "");
  const gradId = `${safeId}-bridge-grad`;
  const strokeColor = bridge.active ? "var(--ui-signal)" : "var(--ui-border-strong)";
  const showBeam = bridge.active && bridge.pulsing && !ctx.reducedMotion;

  return (
    <div
      data-slot="ctxr-bridge"
      data-active={bridge.active ? "true" : "false"}
      data-pulsing={bridge.pulsing ? "true" : "false"}
      className={CTXR_CLS.bridgeWrap}
    >
      <RelayBridgeSvg
        gradId={gradId}
        strokeColor={strokeColor}
        active={bridge.active}
        showBeam={showBeam}
      />
      <span data-slot="ctxr-bridge-pill" className={ctxrBridgePillClass(bridge.active)}>
        {ctx.labels.handoffPill}
      </span>
    </div>
  );
}
interface RelayLaneColumnProps {
  lane: RelayLaneModel;
  ctx: RelayViewContext;
}

function RelayLaneColumn({ lane, ctx }: RelayLaneColumnProps) {
  return (
    <div
      data-slot="ctxr-lane"
      data-lane-index={lane.index}
      data-instance-id={lane.instance?.id}
      className="relative flex min-w-0 flex-col gap-2.5"
    >
      <div className="relative flex min-h-[115px] items-stretch">
        {lane.instance ? (
          <RelayInstanceCard instance={lane.instance} ctx={ctx} />
        ) : (
          <RelayStandbyCard ctx={ctx} />
        )}
        {lane.bridge ? <RelayHandoffBridge bridge={lane.bridge} ctx={ctx} /> : null}
      </div>
      <RelayQueueTray lane={lane} ctx={ctx} />
    </div>
  );
}

interface ContextRelayStageProps {
  data: ContextRelayData;
  slots: number;
  ctx: RelayViewContext;
}

function ContextRelayStage({ data, slots, ctx }: ContextRelayStageProps) {
  const lanes = useMemo(() => deriveRelayLanes(data, slots, ctx.warnAt), [data, slots, ctx.warnAt]);

  return (
    <LayoutGroup id={ctx.idPrefix}>
      <section
        aria-label={ctx.labels.regionLabel}
        data-slot="ctxr-grid"
        className={ctxrGridClass(lanes.length)}
      >
        {lanes.map((lane) => (
          <RelayLaneColumn key={lane.instance?.id ?? `slot-${lane.index}`} lane={lane} ctx={ctx} />
        ))}
      </section>
    </LayoutGroup>
  );
}

function useContextRelayModel<TSource>(props: ContextRelayProps<TSource>) {
  const idPrefix = useId();
  const reducedMotion = Boolean(useReducedMotion());
  const adapted = useAdaptedData<ContextRelayData, TSource>(props);
  const resolved = useMemo(
    () =>
      resolveContextRelayData(
        { instances: props.instances, tasks: props.tasks, handoffs: props.handoffs },
        adapted,
      ),
    [props.instances, props.tasks, props.handoffs, adapted],
  );
  const status = resolveDataStatus(props.status, resolved === undefined);
  const surface = props.surface ?? "clean";
  const slots = clampRelaySlots(props.slots);
  const warnAt = clampRelayWarnAt(props.warnAt);
  const labels = useMemo<ContextRelayLabels>(
    () => ({ ...DEFAULT_CONTEXT_RELAY_LABELS, ...props.labels }),
    [props.labels],
  );
  const ctx = useMemo<RelayViewContext>(
    () => ({ idPrefix, surface, warnAt, labels, reducedMotion }),
    [idPrefix, surface, warnAt, labels, reducedMotion],
  );
  return { resolved, status, surface, slots, ctx };
}

export function ContextRelay<TSource = ContextRelayData>(props: ContextRelayProps<TSource>) {
  const model = useContextRelayModel(props);
  const raw = props as ContextRelayProps<unknown>;

  return (
    <div
      data-slot="context-relay"
      data-surface={model.surface}
      data-status={model.status}
      aria-busy={model.status === "loading" || undefined}
      className={ctxrRootClass(props.className)}
      {...omitContextRelayProps(raw)}
    >
      <style>{CONTEXT_RELAY_CSS}</style>
      <DataState
        status={model.status}
        labels={model.ctx.labels}
        skeletonRows={4}
        className={ctxrStateWrapClass(model.surface)}
        {...pickRelayDataStateProps(raw)}
      >
        {model.resolved ? (
          <ContextRelayStage data={model.resolved} slots={model.slots} ctx={model.ctx} />
        ) : null}
      </DataState>
    </div>
  );
}
