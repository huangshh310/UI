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
import {
  ArrowDownUp,
  Check,
  CheckCircle2,
  CircleAlert,
  Clock,
  Globe,
  Hand,
  Keyboard,
  ListChecks,
  Lock,
  MousePointerClick,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type ComponentProps, type ReactNode, useCallback, useMemo, useState } from "react";

export const CPU_CLICK_SPRING = {
  type: "spring",
  stiffness: 520,
  damping: 24,
} as const;

export const COMPUTER_USE_CSS = `[data-slot="cpu-cursor-badge"] {
  background:
    linear-gradient(#141416, #141416) padding-box,
    linear-gradient(90deg, #f06db5 0%, #b98af0 52%, #4fb0fe 100%) border-box;
  border: 1px solid transparent;
  border-top-color: rgba(255, 255, 255, 0.14);
  color: #ffffff;
  box-shadow:
    0 5px 14px -2px rgba(185, 138, 240, 0.36),
    0 2px 6px rgba(0, 0, 0, 0.28);
}
@media (prefers-reduced-motion: no-preference) {
@keyframes matt-cpu-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
@keyframes matt-cpu-pixel {
  0%, 100% { opacity: 0.34; }
  50% { opacity: 1; }
}
@keyframes matt-cpu-spin {
  to { transform: rotate(360deg); }
}
[data-slot="cpu-shimmer"] {
  background-image: linear-gradient(105deg, var(--ui-muted-foreground) 28%, var(--ui-foreground) 50%, var(--ui-muted-foreground) 72%);
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-cpu-shimmer 2s linear infinite;
}
[data-slot="cpu-pixel-live"] {
  animation: matt-cpu-pixel 1.45s ease-in-out infinite;
}
[data-slot="cpu-spin"] {
  animation: matt-cpu-spin 0.9s linear infinite;
  transform-origin: center;
}
[data-slot="cpu-cursor"] {
  transition: left 720ms cubic-bezier(0.32, 0.72, 0.24, 1), top 720ms cubic-bezier(0.32, 0.72, 0.24, 1), opacity 220ms ease;
}
}`;

export const cpuRootClass = (className?: string) =>
  cn(
    "relative box-border w-full max-w-[600px] @container/cpu font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const cpuCardClass = (surface: ComputerUseSurface) =>
  cn(
    "grid w-full grid-cols-1 gap-3 bg-card p-3.5 text-card-foreground",
    surface === "classic"
      ? "rounded-[16px] border border-border-strong shadow-xs"
      : "rounded-[14px] border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_10px_-2px_rgba(0,0,0,0.07),0_1px_2px_rgba(0,0,0,0.04)]",
  );

export const cpuStateWrapClass = (surface: ComputerUseSurface) =>
  cn(
    "w-full bg-card",
    surface === "classic"
      ? "rounded-[16px] border border-border-strong shadow-xs"
      : "rounded-[14px] shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const cpuStatusPillClass = (tone: ComputerUseStatusTone) =>
  cn(
    "inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full px-2 text-[11.5px] leading-none font-medium whitespace-nowrap",
    tone === "running" && "bg-info-soft text-info",
    tone === "you" && "bg-secondary text-secondary-foreground",
    tone === "done" && "bg-success-soft text-success",
    tone === "failed" && "bg-destructive-soft text-destructive",
  );

export const cpuActionBtnClass = (isYou: boolean) =>
  cn(
    "inline-flex h-[26px] shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-[6px] px-2.5 text-xs leading-none font-medium whitespace-nowrap outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    isYou
      ? "border border-transparent bg-primary text-primary-foreground shadow-[0_1px_2px_rgba(0,0,0,0.08)] hover:bg-primary/90"
      : "border border-border-strong bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-accent",
  );

export const CPU_CLS = {
  header: "flex h-5 items-center justify-between gap-2",
  headerLeft: "flex min-w-0 items-center gap-2",
  agentName: "m-0 truncate text-[13px] leading-5 font-medium text-foreground",
  modelTag: "inline-flex min-w-0 items-center gap-1 text-xs leading-5 text-muted-foreground",
  modelText: "truncate",
  browser:
    "overflow-hidden rounded-[6px] border border-border bg-card shadow-[0_1px_4px_rgba(0,0,0,0.05)]",
  addressBar: "flex h-[22px] items-center gap-2 border-b border-border bg-secondary/50 px-2",
  trafficLights: "flex w-[25px] shrink-0 items-center gap-1",
  trafficDot: "size-[5.5px] rounded-full bg-border-strong",
  addressPill:
    "mx-auto flex h-[15px] max-w-[72%] min-w-0 flex-1 items-center justify-center gap-1 rounded-[4px] border border-border bg-card px-2 text-[10px] leading-none text-muted-foreground",
  addressText: "truncate",
  addressSpacer: "w-[25px] shrink-0",
  viewport:
    "relative w-full overflow-hidden bg-card aspect-[2/1] @max-[420px]/cpu:aspect-[16/10] @container/vp",
  canvas: "size-full",
  cursorLayer: "pointer-events-none absolute inset-0 overflow-hidden",
  cursorWrap: "absolute top-0 left-0 will-change-[left,top,opacity]",
  cursorPointerWrap: "block origin-top-left",
  cursorBadge:
    "mt-0.5 ml-2.5 block truncate rounded-full px-2.5 py-1 text-[11px] leading-none font-medium whitespace-nowrap",
  stepBar:
    "flex min-h-[36px] items-center justify-between gap-2.5 rounded-[8px] bg-secondary/75 px-2.5 py-1.5",
  stepLeft: "flex min-w-0 flex-1 items-center gap-2",
  stepProgress: "inline-flex shrink-0 items-center gap-1.5",
  stepCount: "text-xs leading-4 font-semibold text-foreground tabular-nums",
  stepContent: "flex min-w-0 flex-1 items-center gap-1.5 text-xs leading-4",
  stepLabel: "shrink-0 truncate font-medium text-foreground",
  stepDetail: "min-w-0 truncate text-muted-foreground",
  stepPaused: "shrink-0 text-muted-foreground",
} as const;
export type ComputerUseSurface = "clean" | "classic";

export type ComputerUseControl = "agent" | "you";

export type ComputerUseSessionStatus = "running" | "done" | "failed";

export type ComputerUseStatusTone = "running" | "you" | "done" | "failed";

export type ComputerUseStepKind =
  "open" | "type" | "click" | "select" | "scroll" | "wait" | "check";

export interface ComputerUseAgent {
  id?: string;
  name: string;
  model?: string;
  color?: string;
}

export interface ComputerUseCursor {
  x: number;
  y: number;
  click?: number;
}

export interface ComputerUseStep {
  kind?: ComputerUseStepKind;
  label: string;
  detail?: string;
}

export interface ComputerUseProgress {
  current: number;
  total: number;
}

export interface ComputerUseData {
  agent?: ComputerUseAgent;
  url?: string;
  status?: ComputerUseSessionStatus;
  control?: ComputerUseControl;
  cursor?: ComputerUseCursor;
  step?: ComputerUseStep;
  progress?: ComputerUseProgress;
}

export interface ComputerUseLabels extends DataStateLabels {
  retry: string;
  defaultAgentName: string;
  defaultUrl: string;
  statusRunning: string;
  statusYou: string;
  statusDone: string;
  statusFailed: string;
  takeOver: string;
  handBack: string;
  paused: string;
  allStepsDone: string;
  regionAria: (agentName: string) => string;
  addressBarAria: string;
  viewportAria: (url: string) => string;
  stepProgressAria: (current: number, total: number) => string;
}

export interface ComputerUseBaseProps extends ComponentProps<"div">, DataStatusProps {
  agent?: ComputerUseAgent;
  url?: string;
  sessionStatus?: ComputerUseSessionStatus;
  control?: ComputerUseControl;
  defaultControl?: ComputerUseControl;
  cursor?: ComputerUseCursor;
  step?: ComputerUseStep;
  progress?: ComputerUseProgress;
  surface?: ComputerUseSurface;
  onTakeOver?: () => void;
  onHandBack?: () => void;
  labels?: Partial<ComputerUseLabels>;
}

export type ComputerUseProps<TSource = ComputerUseData> = ComputerUseBaseProps &
  DataSourceProps<ComputerUseData, TSource>;

export interface ComputerUseRenderContext {
  surface: ComputerUseSurface;
  labels: ComputerUseLabels;
  reducedMotion: boolean;
}
const DEFAULT_COMPUTER_USE_LABELS: ComputerUseLabels = {
  loading: "加载中",
  empty: "暂无浏览器智能体会话",
  error: "智能体控屏会话加载失败",
  retry: "重试",
  defaultAgentName: "浏览器智能体",
  defaultUrl: "app.studio.example/setup",
  statusRunning: "运行中",
  statusYou: "由你接管",
  statusDone: "已完成",
  statusFailed: "已停止",
  takeOver: "接管屏幕",
  handBack: "交还智能体",
  paused: "已暂停",
  allStepsDone: "全部步骤已完成",
  regionAria: (agentName: string) => `${agentName}控屏视口`,
  addressBarAria: "模拟浏览器地址栏",
  viewportAria: (url: string) => `正在浏览 ${url}`,
  stepProgressAria: (current: number, total: number) => `第 ${current} 步，共 ${total} 步`,
};

const hashSeed = (input: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

/** 基于智能体标识生成左右对称的确定性 3×3 像素矩阵 */
const buildCpuPixelGrid = (seedKey: string): readonly boolean[] => {
  const seed = hashSeed(seedKey || "computer-use");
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

const clampPercent = (value: number): number => {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
};

const resolveCursorBadgeMaxWidth = (clampedX: number): string | undefined => {
  if (clampedX <= 52) return undefined;
  const remaining = Math.max(14, Math.round((96 - clampedX) * 10) / 10);
  return `max(56px, calc(${remaining}cqw - 14px))`;
};

interface NormalizedStepProgress {
  current: number;
  total: number;
  ratio: number;
}

const normalizeStepProgress = (
  progress: ComputerUseProgress | undefined,
  sessionStatus: ComputerUseSessionStatus,
): NormalizedStepProgress => {
  const rawTotal = progress?.total ?? 0;
  const total = Number.isFinite(rawTotal) ? Math.max(0, Math.floor(rawTotal)) : 0;
  if (total === 0) return { current: 0, total: 0, ratio: sessionStatus === "done" ? 1 : 0 };
  const rawCurrent = progress?.current ?? 0;
  const clamped = Number.isFinite(rawCurrent)
    ? Math.min(total, Math.max(0, Math.floor(rawCurrent)))
    : 0;
  const current = sessionStatus === "done" ? total : clamped;
  return { current, total, ratio: Math.min(1, Math.max(0, current / total)) };
};

const resolveStatusPillTone = (
  sessionStatus: ComputerUseSessionStatus,
  control: ComputerUseControl,
): ComputerUseStatusTone => {
  if (sessionStatus === "done") return "done";
  if (sessionStatus === "failed") return "failed";
  if (control === "you") return "you";
  return "running";
};

const resolveStatusPillText = (tone: ComputerUseStatusTone, labels: ComputerUseLabels): string => {
  if (tone === "done") return labels.statusDone;
  if (tone === "failed") return labels.statusFailed;
  if (tone === "you") return labels.statusYou;
  return labels.statusRunning;
};

interface ComputerUseDirectInputs {
  agent?: ComputerUseAgent;
  url?: string;
  sessionStatus?: ComputerUseSessionStatus;
  control?: ComputerUseControl;
  cursor?: ComputerUseCursor;
  step?: ComputerUseStep;
  progress?: ComputerUseProgress;
}

const hasDirectInput = (direct: ComputerUseDirectInputs): boolean =>
  direct.agent !== undefined ||
  direct.url !== undefined ||
  direct.sessionStatus !== undefined ||
  direct.control !== undefined ||
  direct.cursor !== undefined ||
  direct.step !== undefined ||
  direct.progress !== undefined;

const pickValue = <T,>(primary: T | undefined, fallback: T | undefined): T | undefined =>
  primary !== undefined ? primary : fallback;

const resolveComputerUseData = (
  direct: ComputerUseDirectInputs,
  adapted: ComputerUseData | undefined,
): ComputerUseData | undefined => {
  if (!adapted && !hasDirectInput(direct)) return undefined;
  const base = adapted ?? {};
  return {
    agent: pickValue(direct.agent, base.agent),
    url: pickValue(direct.url, base.url),
    status: pickValue(direct.sessionStatus, base.status),
    control: pickValue(direct.control, base.control),
    cursor: pickValue(direct.cursor, base.cursor),
    step: pickValue(direct.step, base.step),
    progress: pickValue(direct.progress, base.progress),
  };
};

const isComputerUseEmpty = (
  resolved: ComputerUseData | undefined,
  hasChildren: boolean,
): boolean => {
  if (!resolved) return true;
  const hasPayload =
    Boolean(resolved.agent) ||
    Boolean(resolved.url) ||
    Boolean(resolved.status) ||
    Boolean(resolved.cursor) ||
    Boolean(resolved.step) ||
    Boolean(resolved.progress);
  return !hasPayload && !hasChildren;
};

const omitComputerUseProps = (
  props: ComputerUseProps<unknown>,
): Omit<ComponentProps<"div">, "children"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    agent: _ag,
    url: _u,
    sessionStatus: _ss,
    control: _ct,
    defaultControl: _dc,
    cursor: _cu,
    step: _sp,
    progress: _pg,
    surface: _sf,
    onTakeOver: _to,
    onHandBack: _hb,
    labels: _lb,
    children: _ch,
    className: _cn,
    ...rest
  } = props;
  return rest;
};
type CursorVisualState = "hidden" | "dimmed" | "active";

const CURSOR_OPACITY_CLASS: Record<CursorVisualState, string> = {
  hidden: "opacity-0",
  dimmed: "opacity-45",
  active: "opacity-100",
};

const resolveCursorState = (
  sessionStatus: ComputerUseSessionStatus,
  control: ComputerUseControl,
): CursorVisualState => {
  if (sessionStatus === "done") return "hidden";
  return control === "you" ? "dimmed" : "active";
};

function BrowserAddressBar({ url, ariaLabel }: { url: string; ariaLabel: string }) {
  return (
    <div data-slot="cpu-address-bar" aria-label={ariaLabel} className={CPU_CLS.addressBar}>
      <span aria-hidden="true" className={CPU_CLS.trafficLights}>
        <span className={CPU_CLS.trafficDot} />
        <span className={CPU_CLS.trafficDot} />
        <span className={CPU_CLS.trafficDot} />
      </span>
      <div data-slot="cpu-url-pill" className={CPU_CLS.addressPill}>
        <Lock size={9} strokeWidth={2} aria-hidden="true" className="shrink-0" />
        <span className={CPU_CLS.addressText}>{url}</span>
      </div>
      <span aria-hidden="true" className={CPU_CLS.addressSpacer} />
    </div>
  );
}

function CursorPointerSvg() {
  return (
    <svg
      width={15}
      height={18}
      viewBox="0 0 15 18"
      aria-hidden="true"
      data-slot="cpu-cursor-pointer"
      className="block h-[18px] w-[15px] -rotate-3 drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]"
    >
      <path
        d="M1.5 1.4 13.2 10.6 7.8 11.4 5.2 16.4 1.5 1.4Z"
        fill="#141416"
        stroke="#ffffff"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CursorBadge({ agentName, clampedX }: { agentName: string; clampedX: number }) {
  const badgeMaxWidth = resolveCursorBadgeMaxWidth(clampedX);
  return (
    <span
      data-slot="cpu-cursor-badge"
      data-edge-clamped={badgeMaxWidth ? "true" : "false"}
      style={badgeMaxWidth ? { maxWidth: badgeMaxWidth } : undefined}
      className={CPU_CLS.cursorBadge}
    >
      {agentName}
    </span>
  );
}

interface AgentCursorOverlayProps {
  cursor: ComputerUseCursor;
  agentName: string;
  control: ComputerUseControl;
  sessionStatus: ComputerUseSessionStatus;
  reducedMotion: boolean;
}

function AgentCursorOverlay({
  cursor,
  agentName,
  control,
  sessionStatus,
  reducedMotion,
}: AgentCursorOverlayProps) {
  const clampedX = clampPercent(cursor.x);
  const clampedY = clampPercent(cursor.y);
  const clickCount = cursor.click ?? 0;
  const cursorState = resolveCursorState(sessionStatus, control);
  const pressInitial = clickCount > 0 && !reducedMotion ? { scale: 0.8 } : false;
  const pressTransition = reducedMotion ? { duration: 0 } : CPU_CLICK_SPRING;

  return (
    <div aria-hidden="true" data-slot="cpu-cursor-layer" className={CPU_CLS.cursorLayer}>
      <div
        data-slot="cpu-cursor"
        data-cursor-state={cursorState}
        style={{ left: `${clampedX}%`, top: `${clampedY}%` }}
        className={cn(CPU_CLS.cursorWrap, CURSOR_OPACITY_CLASS[cursorState])}
      >
        <motion.span
          key={clickCount}
          initial={pressInitial}
          animate={{ scale: 1 }}
          transition={pressTransition}
          className={CPU_CLS.cursorPointerWrap}
        >
          <CursorPointerSvg />
        </motion.span>
        <CursorBadge agentName={agentName} clampedX={clampedX} />
      </div>
    </div>
  );
}

interface ComputerUseViewportProps {
  url: string;
  cursor?: ComputerUseCursor;
  agentName: string;
  control: ComputerUseControl;
  sessionStatus: ComputerUseSessionStatus;
  ctx: ComputerUseRenderContext;
  children?: ReactNode;
}

function ComputerUseViewport({
  url,
  cursor,
  agentName,
  control,
  sessionStatus,
  ctx,
  children,
}: ComputerUseViewportProps) {
  return (
    <div data-slot="cpu-browser" className={CPU_CLS.browser}>
      <BrowserAddressBar url={url} ariaLabel={ctx.labels.addressBarAria} />
      <div
        data-slot="cpu-viewport"
        aria-label={ctx.labels.viewportAria(url)}
        className={CPU_CLS.viewport}
      >
        <div data-slot="cpu-canvas" className={CPU_CLS.canvas}>
          {children}
        </div>
        {cursor ? (
          <AgentCursorOverlay
            cursor={cursor}
            agentName={agentName}
            control={control}
            sessionStatus={sessionStatus}
            reducedMotion={ctx.reducedMotion}
          />
        ) : null}
      </div>
    </div>
  );
}
const PIXEL_COORDS = [1.8, 6.2, 10.6] as const;

function CpuPixelMark({ agent, live }: { agent?: ComputerUseAgent; live: boolean }) {
  const seedKey = agent?.id ?? agent?.name ?? "computer-use";
  const cells = useMemo(() => buildCpuPixelGrid(seedKey), [seedKey]);
  const fillColor = agent?.color ?? "var(--ui-palette-blue)";

  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      aria-hidden="true"
      data-slot="cpu-pixel-mark"
      className="block size-4 shrink-0"
    >
      {cells.map((active, idx) => {
        if (!active) return null;
        const row = Math.floor(idx / 3);
        const col = idx % 3;
        return (
          <rect
            key={idx}
            x={PIXEL_COORDS[col]}
            y={PIXEL_COORDS[row]}
            width={3.6}
            height={3.6}
            rx={0.85}
            fill={fillColor}
            data-slot={live ? "cpu-pixel-live" : undefined}
            style={live ? { animationDelay: `${(row + col) * 150}ms` } : undefined}
          />
        );
      })}
    </svg>
  );
}

function NeutralModelGlyph() {
  return (
    <svg
      width={12}
      height={12}
      viewBox="0 0 12 12"
      aria-hidden="true"
      data-slot="cpu-model-glyph"
      className="block size-3 shrink-0 text-palette-orange"
    >
      <path
        d="M6 1.1 7.35 4.65 10.9 6 7.35 7.35 6 10.9 4.65 7.35 1.1 6 4.65 4.65 6 1.1Z"
        fill="currentColor"
      />
    </svg>
  );
}

function StatusPillGlyph({ tone }: { tone: ComputerUseStatusTone }) {
  if (tone === "running") {
    return (
      <svg
        width={11}
        height={11}
        viewBox="0 0 12 12"
        aria-hidden="true"
        data-slot="cpu-status-spinner"
        className="block size-[11px] shrink-0"
      >
        <circle
          cx={6}
          cy={6}
          r={4.5}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.25}
          strokeWidth={1.6}
        />
        <circle
          cx={6}
          cy={6}
          r={4.5}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeDasharray="9 20"
          data-slot="cpu-spin"
        />
      </svg>
    );
  }
  if (tone === "done") return <Check size={11} strokeWidth={2.4} aria-hidden="true" />;
  if (tone === "failed") return <CircleAlert size={11} strokeWidth={2.1} aria-hidden="true" />;
  return <Hand size={10} strokeWidth={2.1} aria-hidden="true" />;
}

interface ComputerUseHeaderProps {
  agent?: ComputerUseAgent;
  agentName: string;
  sessionStatus: ComputerUseSessionStatus;
  control: ComputerUseControl;
  ctx: ComputerUseRenderContext;
}

function ComputerUseHeader({
  agent,
  agentName,
  sessionStatus,
  control,
  ctx,
}: ComputerUseHeaderProps) {
  const tone = resolveStatusPillTone(sessionStatus, control);
  const statusText = resolveStatusPillText(tone, ctx.labels);
  const live = sessionStatus === "running" && control === "agent";

  return (
    <div data-slot="cpu-header" className={CPU_CLS.header}>
      <div className={CPU_CLS.headerLeft}>
        <CpuPixelMark agent={agent} live={live} />
        <h3 className={CPU_CLS.agentName}>{agentName}</h3>
        {agent?.model ? (
          <span data-slot="cpu-model" className={CPU_CLS.modelTag}>
            <NeutralModelGlyph />
            <span className={CPU_CLS.modelText}>{agent.model}</span>
          </span>
        ) : null}
      </div>
      <output data-slot="cpu-status-pill" data-tone={tone} className={cpuStatusPillClass(tone)}>
        <StatusPillGlyph tone={tone} />
        <span>{statusText}</span>
      </output>
    </div>
  );
}
const RING_RADIUS = 5.4;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const STEP_ICON_MAP = {
  open: Globe,
  type: Keyboard,
  click: MousePointerClick,
  select: ListChecks,
  scroll: ArrowDownUp,
  wait: Clock,
  check: CheckCircle2,
} as const;

const RING_STROKE_MAP: Record<ComputerUseSessionStatus, string> = {
  running: "var(--ui-signal)",
  done: "var(--ui-kept, #1f9d5b)",
  failed: "var(--ui-destructive)",
};

function StepKindIcon({ kind = "open" }: { kind?: ComputerUseStepKind }) {
  const Icon = STEP_ICON_MAP[kind] ?? Globe;
  return (
    <span
      data-slot="cpu-step-icon"
      data-kind={kind}
      aria-hidden="true"
      className="inline-flex size-3.5 shrink-0 items-center justify-center text-muted-foreground"
    >
      <Icon size={13} strokeWidth={1.85} />
    </span>
  );
}

function StepProgressRing({
  ratio,
  sessionStatus,
}: {
  ratio: number;
  sessionStatus: ComputerUseSessionStatus;
}) {
  const dashOffset = RING_CIRCUMFERENCE * (1 - ratio);
  return (
    <svg
      width={14}
      height={14}
      viewBox="0 0 14 14"
      aria-hidden="true"
      data-slot="cpu-progress-ring"
      className="block size-[14px] shrink-0"
    >
      <circle
        cx={7}
        cy={7}
        r={RING_RADIUS}
        fill="none"
        stroke="var(--ui-border-strong)"
        strokeWidth={1.6}
      />
      <circle
        cx={7}
        cy={7}
        r={RING_RADIUS}
        fill="none"
        stroke={RING_STROKE_MAP[sessionStatus]}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeDasharray={RING_CIRCUMFERENCE}
        strokeDashoffset={dashOffset}
        transform="rotate(-90 7 7)"
        className="transition-[stroke-dashoffset] duration-(--ui-duration-normal) motion-reduce:transition-none"
      />
    </svg>
  );
}

interface StepDescriptionProps {
  step?: ComputerUseStep;
  sessionStatus: ComputerUseSessionStatus;
  isYou: boolean;
  labels: ComputerUseLabels;
}

function StepDescription({ step, sessionStatus, isYou, labels }: StepDescriptionProps) {
  if (sessionStatus === "done") {
    return (
      <div className={CPU_CLS.stepContent}>
        <StepKindIcon kind="check" />
        <span data-slot="cpu-step-label" className={CPU_CLS.stepLabel}>
          {labels.allStepsDone}
        </span>
      </div>
    );
  }
  const shimmer = sessionStatus === "running" && !isYou;
  return (
    <div className={CPU_CLS.stepContent}>
      <StepKindIcon kind={step?.kind} />
      <span data-slot={shimmer ? "cpu-shimmer" : "cpu-step-label"} className={CPU_CLS.stepLabel}>
        {step?.label ?? labels.statusRunning}
      </span>
      {step?.detail ? (
        <span data-slot="cpu-step-detail" className={CPU_CLS.stepDetail}>
          {step.detail}
        </span>
      ) : null}
      {isYou ? (
        <span data-slot="cpu-paused" className={CPU_CLS.stepPaused}>
          {labels.paused}
        </span>
      ) : null}
    </div>
  );
}

function ControlActionButton({
  isYou,
  labels,
  onTakeOver,
  onHandBack,
}: {
  isYou: boolean;
  labels: ComputerUseLabels;
  onTakeOver: () => void;
  onHandBack: () => void;
}) {
  return (
    <button
      type="button"
      data-slot="cpu-control-btn"
      onClick={isYou ? onHandBack : onTakeOver}
      className={cpuActionBtnClass(isYou)}
    >
      {isYou ? null : <Hand size={12} strokeWidth={1.9} aria-hidden="true" />}
      <span>{isYou ? labels.handBack : labels.takeOver}</span>
    </button>
  );
}

interface ComputerUseStepBarProps {
  step?: ComputerUseStep;
  progress?: ComputerUseProgress;
  sessionStatus: ComputerUseSessionStatus;
  control: ComputerUseControl;
  ctx: ComputerUseRenderContext;
  onTakeOver: () => void;
  onHandBack: () => void;
}

function ComputerUseStepBar({
  step,
  progress,
  sessionStatus,
  control,
  ctx,
  onTakeOver,
  onHandBack,
}: ComputerUseStepBarProps) {
  const norm = normalizeStepProgress(progress, sessionStatus);
  const isYou = control === "you";

  return (
    <div data-slot="cpu-step-bar" className={CPU_CLS.stepBar}>
      <div className={CPU_CLS.stepLeft}>
        {norm.total > 0 ? (
          <span
            data-slot="cpu-step-progress"
            aria-label={ctx.labels.stepProgressAria(norm.current, norm.total)}
            className={CPU_CLS.stepProgress}
          >
            <StepProgressRing ratio={norm.ratio} sessionStatus={sessionStatus} />
            <span data-slot="cpu-step-count" className={CPU_CLS.stepCount}>
              {norm.current}/{norm.total}
            </span>
          </span>
        ) : null}
        <StepDescription
          step={step}
          sessionStatus={sessionStatus}
          isYou={isYou}
          labels={ctx.labels}
        />
      </div>
      {sessionStatus === "done" ? null : (
        <ControlActionButton
          isYou={isYou}
          labels={ctx.labels}
          onTakeOver={onTakeOver}
          onHandBack={onHandBack}
        />
      )}
    </div>
  );
}
function useComputerUseModel<TSource>(props: ComputerUseProps<TSource>) {
  const reducedMotion = Boolean(useReducedMotion());
  const surface = props.surface ?? "clean";
  const adapted = useAdaptedData<ComputerUseData, TSource>(props);
  const { agent, url, sessionStatus, control, cursor, step, progress, onTakeOver, onHandBack } =
    props;
  const resolved = resolveComputerUseData(
    { agent, url, sessionStatus, control, cursor, step, progress },
    adapted,
  );
  const dataStatus = resolveDataStatus(
    props.status,
    isComputerUseEmpty(resolved, Boolean(props.children)),
  );
  const labels = useMemo<ComputerUseLabels>(
    () => ({ ...DEFAULT_COMPUTER_USE_LABELS, ...props.labels }),
    [props.labels],
  );
  const [internalControl, setInternalControl] = useState<ComputerUseControl>(
    props.defaultControl ?? "agent",
  );
  const controlledControl = props.control ?? resolved?.control;
  const activeControl: ComputerUseControl = controlledControl ?? internalControl;
  const activeSessionStatus: ComputerUseSessionStatus = resolved?.status ?? "running";

  const handleTakeOver = useCallback(() => {
    if (controlledControl === undefined) setInternalControl("you");
    onTakeOver?.();
  }, [controlledControl, onTakeOver]);

  const handleHandBack = useCallback(() => {
    if (controlledControl === undefined) setInternalControl("agent");
    onHandBack?.();
  }, [controlledControl, onHandBack]);

  const ctx = useMemo<ComputerUseRenderContext>(
    () => ({ surface, labels, reducedMotion }),
    [surface, labels, reducedMotion],
  );

  return {
    resolved,
    dataStatus,
    surface,
    labels,
    activeControl,
    activeSessionStatus,
    handleTakeOver,
    handleHandBack,
    ctx,
  };
}

interface ComputerUseCardProps {
  data: ComputerUseData;
  sessionStatus: ComputerUseSessionStatus;
  control: ComputerUseControl;
  ctx: ComputerUseRenderContext;
  onTakeOver: () => void;
  onHandBack: () => void;
  children?: ReactNode;
}

function ComputerUseCard({
  data,
  sessionStatus,
  control,
  ctx,
  onTakeOver,
  onHandBack,
  children,
}: ComputerUseCardProps) {
  const agentName = data.agent?.name ?? ctx.labels.defaultAgentName;
  const url = data.url ?? ctx.labels.defaultUrl;

  return (
    <section aria-label={ctx.labels.regionAria(agentName)} className={cpuCardClass(ctx.surface)}>
      <ComputerUseHeader
        agent={data.agent}
        agentName={agentName}
        sessionStatus={sessionStatus}
        control={control}
        ctx={ctx}
      />
      <ComputerUseViewport
        url={url}
        cursor={data.cursor}
        agentName={agentName}
        control={control}
        sessionStatus={sessionStatus}
        ctx={ctx}
      >
        {children}
      </ComputerUseViewport>
      <ComputerUseStepBar
        step={data.step}
        progress={data.progress}
        sessionStatus={sessionStatus}
        control={control}
        ctx={ctx}
        onTakeOver={onTakeOver}
        onHandBack={onHandBack}
      />
    </section>
  );
}

export function ComputerUse<TSource = ComputerUseData>(props: ComputerUseProps<TSource>) {
  const model = useComputerUseModel(props);

  return (
    <div
      data-slot="computer-use"
      data-surface={model.surface}
      data-status={model.dataStatus}
      data-session-status={model.activeSessionStatus}
      data-control={model.activeControl}
      aria-busy={model.dataStatus === "loading" || undefined}
      className={cpuRootClass(props.className)}
      {...omitComputerUseProps(props as ComputerUseProps<unknown>)}
    >
      <style>{COMPUTER_USE_CSS}</style>
      <DataState
        status={model.dataStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={model.labels}
        skeletonRows={3}
        className={cpuStateWrapClass(model.surface)}
      >
        {model.resolved ? (
          <ComputerUseCard
            data={model.resolved}
            sessionStatus={model.activeSessionStatus}
            control={model.activeControl}
            ctx={model.ctx}
            onTakeOver={model.handleTakeOver}
            onHandBack={model.handleHandBack}
          >
            {props.children}
          </ComputerUseCard>
        ) : null}
      </DataState>
    </div>
  );
}
