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
  Brain,
  Check,
  FileText,
  Pause,
  PenLine,
  Pencil,
  Play,
  Search,
  Square,
  Terminal,
  Wrench,
} from "lucide-react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

/** 超调弹簧用于灵动岛在胶囊与展开面板之间的弹性形变 */
export const ISL_MORPH_SPRING = {
  type: "spring",
  stiffness: 360,
  damping: 25,
  mass: 0.9,
} as const;

export const ISL_GLYPH_SPRING = {
  type: "spring",
  stiffness: 460,
  damping: 28,
} as const;

export const ISL_STEP_EASE = [0.22, 1, 0.36, 1] as const;

export const AGENT_ISLAND_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-isl-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
@keyframes matt-isl-pixel {
  0%, 100% { opacity: 0.32; }
  50% { opacity: 1; }
}
@keyframes matt-isl-spin {
  to { transform: rotate(360deg); }
}
[data-slot="isl-shimmer"] {
  background-image: linear-gradient(105deg, var(--ui-muted-foreground) 28%, var(--ui-foreground) 50%, var(--ui-muted-foreground) 72%);
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-isl-shimmer 2s linear infinite;
}
[data-slot="isl-pixel-live"] {
  animation: matt-isl-pixel 1.45s ease-in-out infinite;
}
[data-slot="isl-spin"] {
  animation: matt-isl-spin 0.9s linear infinite;
  transform-origin: center;
}
}`;

export const islRootClass = (className?: string) =>
  cn(
    "relative box-border inline-flex max-w-full flex-col items-center font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const islPillClass = (surface: AgentIslandSurface) =>
  cn(
    "relative inline-flex h-[36px] max-w-[360px] cursor-pointer appearance-none items-center gap-2 overflow-hidden rounded-[18px] px-2.5 text-left font-sans text-foreground outline-none transition-shadow duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border bg-card shadow-xs hover:border-border-strong hover:bg-secondary/40"
      : "border-0 bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_4px_16px_-6px_rgba(0,0,0,0.16)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_6px_20px_-6px_rgba(0,0,0,0.2)]",
  );

export const islPanelClass = (surface: AgentIslandSurface) =>
  cn(
    "relative w-[340px] max-w-full overflow-hidden rounded-[26px] bg-card px-4 pt-3.5 pb-4 text-card-foreground",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_18px_40px_-16px_rgba(0,0,0,0.2)]",
  );

export const islStateWrapClass = (surface: AgentIslandSurface) =>
  cn(
    "w-[340px] max-w-full rounded-[26px] bg-card",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const ISL_CLS = {
  panelHeader:
    "flex w-full cursor-pointer appearance-none items-center gap-2 rounded-xl border-0 bg-transparent p-0 text-left font-sans text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-ring",
  stepList: "m-0 mt-2.5 list-none p-0",
  stepRow: "flex h-7 items-center gap-2",
  actionBar: "mt-3 flex items-center gap-2",
  pauseBtn:
    "inline-flex h-8 min-w-0 flex-1 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-full border-0 bg-secondary px-3 text-xs leading-4 font-medium text-secondary-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  stopBtn:
    "inline-flex h-8 min-w-0 flex-1 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-full border-0 bg-destructive-soft px-3 text-xs leading-4 font-medium text-destructive outline-none transition-colors duration-(--ui-duration-fast) hover:bg-destructive/15 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
} as const;
export type AgentIslandSurface = "clean" | "classic";

export type IslandStepKind = "think" | "search" | "read" | "edit" | "run" | "write" | "tool";

export interface IslandStep {
  id: string;
  kind?: IslandStepKind;
  label: string;
  detail?: string;
}

export type IslandStatus = "idle" | "working" | "paused" | "done";

export interface IslandAgent {
  id?: string;
  name: string;
  color?: string;
}

export interface AgentIslandData {
  steps: readonly IslandStep[];
  agent?: IslandAgent;
  runStatus?: IslandStatus;
  progress?: number;
  elapsed?: number;
  summary?: string;
}

export interface AgentIslandAriaParams {
  agentName: string;
  statusText: string;
  stepLabel: string;
  elapsedText: string;
  expandAction: string;
}

export interface AgentIslandLabels extends DataStateLabels {
  retry: string;
  ready: string;
  working: string;
  paused: string;
  done: string;
  noSteps: string;
  pause: string;
  resume: string;
  stop: string;
  expandAction: string;
  collapseAction: string;
  defaultAgentName: string;
  stepsListLabel: string;
  collapsedAriaSummary: (params: AgentIslandAriaParams) => string;
}

export interface AgentIslandBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  steps?: readonly IslandStep[];
  agent?: IslandAgent;
  runStatus?: IslandStatus;
  progress?: number;
  elapsed?: number;
  summary?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onPauseChange?: (paused: boolean) => void;
  onStop?: () => void;
  label?: string;
  surface?: AgentIslandSurface;
  labels?: Partial<AgentIslandLabels>;
}

export type AgentIslandProps<TSource = AgentIslandData> = AgentIslandBaseProps &
  DataSourceProps<AgentIslandData, TSource>;

export interface IslandPanelContext {
  idPrefix: string;
  labels: AgentIslandLabels;
  reducedMotion: boolean;
}
const ISL_VISIBLE_ROWS = 3;

const formatCollapsedAria = (params: AgentIslandAriaParams): string => {
  const parts = [`${params.agentName}：${params.statusText}`];
  if (params.stepLabel && params.stepLabel !== params.statusText) {
    parts.push(params.stepLabel);
  }
  if (params.elapsedText) {
    parts.push(`耗时 ${params.elapsedText}`);
  }
  return `${parts.join("，")}。${params.expandAction}`;
};

const DEFAULT_AGENT_ISLAND_LABELS: AgentIslandLabels = {
  loading: "加载中",
  empty: "暂无灵动岛任务数据",
  error: "智能体状态加载失败",
  retry: "重试",
  ready: "就绪",
  working: "工作中",
  paused: "已暂停",
  done: "已完成",
  noSteps: "暂无执行步骤",
  pause: "暂停",
  resume: "继续",
  stop: "停止",
  expandAction: "展开步骤控制面板",
  collapseAction: "收起步骤控制面板",
  defaultAgentName: "智能体",
  stepsListLabel: "最近执行步骤",
  collapsedAriaSummary: formatCollapsedAria,
};

const hashSeed = (input: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

/** 按智能体标识生成左右对称的确定性 3×3 像素矩阵 */
const buildIslandPixelGrid = (seedKey: string): readonly boolean[] => {
  const seed = hashSeed(seedKey || "agent-island");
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

const formatIslandElapsed = (elapsed?: number): string => {
  if (typeof elapsed !== "number" || !Number.isFinite(elapsed) || elapsed < 0) {
    return "";
  }
  const totalSeconds = Math.floor(elapsed);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
};

const clampIslandProgress = (progress?: number): number | undefined => {
  if (typeof progress !== "number" || !Number.isFinite(progress)) return undefined;
  return Math.min(1, Math.max(0, progress));
};

const resolveIslandStatus = (data: AgentIslandData): IslandStatus => {
  if (data.runStatus) return data.runStatus;
  return data.steps.length > 0 ? "working" : "idle";
};

const resolveStatusWord = (status: IslandStatus, labels: AgentIslandLabels): string => {
  if (status === "working") return labels.working;
  if (status === "paused") return labels.paused;
  if (status === "done") return labels.done;
  return labels.ready;
};

const firstText = (...candidates: readonly string[]): string =>
  candidates.find((item) => item.length > 0) ?? "";

const resolvePillHeadline = (
  data: AgentIslandData,
  runStatus: IslandStatus,
  labels: AgentIslandLabels,
): string => {
  const summary = data.summary ? data.summary.trim() : "";
  const lastStep = data.steps[data.steps.length - 1];
  const latestLabel = lastStep ? lastStep.label : "";
  if (runStatus === "done") return firstText(summary, latestLabel, labels.done);
  if (runStatus === "idle") return firstText(summary, labels.ready);
  return firstText(latestLabel, summary, labels.noSteps);
};

type VisibleStepSlot =
  | { type: "step"; key: string; step: IslandStep; current: boolean; completed: boolean }
  | { type: "empty"; key: string }
  | { type: "spacer"; key: string };

/** 固定切片并补足 3 行，避免步骤条数变化时展开面板高度跳动 */
const buildVisibleStepSlots = (
  steps: readonly IslandStep[],
  runStatus: IslandStatus,
): readonly VisibleStepSlot[] => {
  if (runStatus === "idle" || steps.length === 0) {
    return [
      { type: "empty", key: "empty-0" },
      { type: "spacer", key: "spacer-1" },
      { type: "spacer", key: "spacer-2" },
    ];
  }

  const recent = steps.slice(-ISL_VISIBLE_ROWS);
  const isLive = runStatus === "working" || runStatus === "paused";
  const slots: VisibleStepSlot[] = recent.map((step, idx) => {
    const isLast = idx === recent.length - 1;
    const current = isLive && isLast;
    return { type: "step", key: step.id, step, current, completed: !current };
  });

  while (slots.length < ISL_VISIBLE_ROWS) {
    slots.push({ type: "spacer", key: `spacer-${slots.length}` });
  }
  return slots;
};

interface IslandDirectInputs {
  steps?: readonly IslandStep[];
  agent?: IslandAgent;
  runStatus?: IslandStatus;
  progress?: number;
  elapsed?: number;
  summary?: string;
}

const hasDirectInput = (direct: IslandDirectInputs): boolean =>
  Object.values(direct).some((value) => value !== undefined);

const pickDefined = <T,>(primary: T | undefined, fallback: T | undefined): T | undefined =>
  primary !== undefined ? primary : fallback;

const EMPTY_ISLAND_DATA: AgentIslandData = { steps: [] };

const resolveAgentIslandData = (
  direct: IslandDirectInputs,
  adapted: AgentIslandData | undefined,
): AgentIslandData | undefined => {
  if (!adapted && !hasDirectInput(direct)) return undefined;
  const base = adapted ?? EMPTY_ISLAND_DATA;
  return {
    steps: direct.steps ?? base.steps,
    agent: pickDefined(direct.agent, base.agent),
    runStatus: pickDefined(direct.runStatus, base.runStatus),
    progress: pickDefined(direct.progress, base.progress),
    elapsed: pickDefined(direct.elapsed, base.elapsed),
    summary: pickDefined(direct.summary, base.summary),
  };
};

interface DerivedIslandDisplay {
  progress?: number;
  elapsedText: string;
  headline: string;
  agentName: string;
  statusWord: string;
  collapsedAria: string;
  liveText: string;
}

const deriveIslandDisplay = (
  data: AgentIslandData,
  runStatus: IslandStatus,
  labels: AgentIslandLabels,
  labelOverride?: string,
): DerivedIslandDisplay => {
  const progress = clampIslandProgress(data.progress);
  const elapsedText = runStatus === "idle" ? "" : formatIslandElapsed(data.elapsed);
  const headline = resolvePillHeadline(data, runStatus, labels);
  const agentName = labelOverride ?? data.agent?.name ?? labels.defaultAgentName;
  const statusWord = resolveStatusWord(runStatus, labels);
  const collapsedAria = labels.collapsedAriaSummary({
    agentName,
    statusText: statusWord,
    stepLabel: headline,
    elapsedText,
    expandAction: labels.expandAction,
  });
  return {
    progress,
    elapsedText,
    headline,
    agentName,
    statusWord,
    collapsedAria,
    liveText: `${agentName}：${statusWord}，${headline}`,
  };
};

const attachIslandDismissEvents = (
  getContainer: () => HTMLElement | null,
  onEscapeClose: () => void,
  onOutsideClose: () => void,
): (() => void) => {
  const onPointerDown = (event: PointerEvent) => {
    const root = getContainer();
    const target = event.target as Node | null;
    if (!root || !target || root.contains(target)) return;
    onOutsideClose();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    onEscapeClose();
  };
  document.addEventListener("pointerdown", onPointerDown);
  document.addEventListener("keydown", onKeyDown);
  return () => {
    document.removeEventListener("pointerdown", onPointerDown);
    document.removeEventListener("keydown", onKeyDown);
  };
};

const omitAgentIslandProps = (props: AgentIslandProps<unknown>): ComponentProps<"div"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    steps: _steps,
    agent: _ag,
    runStatus: _rs,
    progress: _pg,
    elapsed: _el,
    summary: _sm,
    open: _op,
    defaultOpen: _do,
    onOpenChange: _ooc,
    onPauseChange: _opc,
    onStop: _os,
    label: _lbl,
    surface: _sf,
    labels: _lbs,
    className: _cn,
    ...rest
  } = props;
  return rest;
};
const PIXEL_COORDS = [1.8, 6.2, 10.6] as const;
const RING_RADIUS = 5.5;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

interface IslandPixelMarkProps {
  agent?: IslandAgent;
  working: boolean;
  idle?: boolean;
}

function IslandPixelMark({ agent, working, idle = false }: IslandPixelMarkProps) {
  const seedKey = agent?.id ?? agent?.name ?? "agent-island";
  const cells = useMemo(() => buildIslandPixelGrid(seedKey), [seedKey]);
  const fillColor = idle
    ? "var(--ui-muted-foreground)"
    : (agent?.color ?? "var(--ui-palette-blue)");

  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      aria-hidden="true"
      data-slot="isl-pixel-mark"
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
            data-slot={working ? "isl-pixel-live" : undefined}
            style={working ? { animationDelay: `${(row + col) * 150}ms` } : undefined}
          />
        );
      })}
    </svg>
  );
}

interface ProgressRingSvgProps {
  progress: number;
}

function ProgressRingSvg({ progress }: ProgressRingSvgProps) {
  const dashOffset = RING_CIRCUMFERENCE * (1 - progress);
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      aria-hidden="true"
      data-slot="isl-progress-ring"
      data-progress={String(Math.round(progress * 100))}
      className="block size-4 shrink-0"
    >
      <circle
        cx={8}
        cy={8}
        r={RING_RADIUS}
        fill="none"
        stroke="var(--ui-border-strong)"
        strokeWidth={1.6}
      />
      <circle
        cx={8}
        cy={8}
        r={RING_RADIUS}
        fill="none"
        stroke="var(--ui-signal)"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeDasharray={RING_CIRCUMFERENCE}
        strokeDashoffset={dashOffset}
        transform="rotate(-90 8 8)"
        className="transition-[stroke-dashoffset] duration-(--ui-duration-normal) motion-reduce:transition-none"
      />
    </svg>
  );
}

function SpinnerArcSvg() {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      aria-hidden="true"
      data-slot="isl-progress-spinner"
      className="block size-4 shrink-0"
    >
      <circle
        cx={8}
        cy={8}
        r={RING_RADIUS}
        fill="none"
        stroke="var(--ui-border-strong)"
        strokeWidth={1.6}
      />
      <circle
        cx={8}
        cy={8}
        r={RING_RADIUS}
        fill="none"
        stroke="var(--ui-signal)"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeDasharray="10 25"
        data-slot="isl-spin"
      />
    </svg>
  );
}

interface WorkingArcSvgProps {
  progress?: number;
}

function WorkingArcSvg({ progress }: WorkingArcSvgProps) {
  return progress !== undefined ? <ProgressRingSvg progress={progress} /> : <SpinnerArcSvg />;
}

function PausedGlyphSvg() {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      aria-hidden="true"
      data-slot="isl-status-paused"
      className="block size-4 shrink-0"
    >
      <rect x={4.75} y={3.75} width={2.2} height={8.5} rx={1.1} fill="var(--ui-muted-foreground)" />
      <rect x={9.05} y={3.75} width={2.2} height={8.5} rx={1.1} fill="var(--ui-muted-foreground)" />
    </svg>
  );
}

function DoneGlyphSvg() {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      aria-hidden="true"
      data-slot="isl-status-done"
      className="block size-4 shrink-0"
    >
      <circle cx={8} cy={8} r={7} fill="var(--ui-success-soft)" />
      <path
        d="M5 8.2 7 10.2 11 6"
        fill="none"
        stroke="var(--ui-success)"
        strokeWidth={1.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface IslandStatusGlyphProps {
  status: IslandStatus;
  progress?: number;
  reducedMotion?: boolean;
}

function IslandStatusGlyph({ status, progress, reducedMotion = false }: IslandStatusGlyphProps) {
  if (status === "idle") return null;

  return (
    <motion.span
      key={status}
      data-slot="isl-status-glyph"
      data-run-status={status}
      initial={reducedMotion ? false : { scale: 0.72, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={reducedMotion ? { duration: 0 } : ISL_GLYPH_SPRING}
      className="inline-flex size-4 shrink-0 items-center justify-center"
    >
      {status === "working" ? <WorkingArcSvg progress={progress} /> : null}
      {status === "paused" ? <PausedGlyphSvg /> : null}
      {status === "done" ? <DoneGlyphSvg /> : null}
    </motion.span>
  );
}

const STEP_KIND_COLOR: Record<IslandStepKind, string> = {
  think: "var(--ui-palette-purple)",
  search: "var(--ui-palette-blue)",
  read: "var(--ui-palette-cyan)",
  edit: "var(--ui-palette-amber)",
  run: "var(--ui-palette-green)",
  write: "var(--ui-palette-teal)",
  tool: "var(--ui-palette-orange)",
};

const STEP_KIND_ICON = {
  think: Brain,
  search: Search,
  read: FileText,
  edit: Pencil,
  run: Terminal,
  write: PenLine,
  tool: Wrench,
} as const;

interface IslandStepIconProps {
  kind?: IslandStepKind;
  completed: boolean;
}

function IslandStepIcon({ kind = "tool", completed }: IslandStepIconProps) {
  if (completed) {
    return (
      <span
        data-slot="isl-step-done"
        aria-hidden="true"
        className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground"
      >
        <Check size={12} strokeWidth={2} />
      </span>
    );
  }

  const Icon = STEP_KIND_ICON[kind];
  return (
    <span
      data-slot="isl-step-icon"
      data-kind={kind}
      aria-hidden="true"
      style={{ color: STEP_KIND_COLOR[kind] }}
      className="inline-flex size-4 shrink-0 items-center justify-center"
    >
      <Icon size={13} strokeWidth={1.9} />
    </span>
  );
}
interface PanelHeaderProps {
  headerRef: RefObject<HTMLButtonElement | null>;
  data: AgentIslandData;
  runStatus: IslandStatus;
  progress?: number;
  elapsedText: string;
  ctx: IslandPanelContext;
  onCollapse: () => void;
}

function PanelHeader({ headerRef, ...p }: PanelHeaderProps) {
  const { data, runStatus, progress, elapsedText, ctx, onCollapse } = p;
  const agentName = data.agent?.name ?? ctx.labels.defaultAgentName;
  const statusWord = resolveStatusWord(runStatus, ctx.labels);
  const elapsedPart = elapsedText ? `，耗时 ${elapsedText}` : "";
  const headerAria = `${agentName}，${statusWord}${elapsedPart}。${ctx.labels.collapseAction}`;

  return (
    <button
      ref={headerRef}
      type="button"
      aria-expanded={true}
      aria-label={headerAria}
      data-slot="isl-panel-header"
      onClick={onCollapse}
      className={ISL_CLS.panelHeader}
    >
      <IslandPixelMark
        agent={data.agent}
        working={runStatus === "working"}
        idle={runStatus === "idle"}
      />
      <span className="truncate text-[13px] leading-5 font-medium text-foreground">
        {agentName}
      </span>
      <span className="shrink-0 text-xs leading-4 text-muted-foreground">{statusWord}</span>
      <span className="ml-auto flex shrink-0 items-center gap-1.5">
        {elapsedText ? (
          <span
            data-slot="isl-elapsed"
            className="text-xs leading-4 text-muted-foreground tabular-nums"
          >
            {elapsedText}
          </span>
        ) : null}
        <IslandStatusGlyph
          status={runStatus}
          progress={progress}
          reducedMotion={ctx.reducedMotion}
        />
      </span>
    </button>
  );
}

interface StepRowItemProps {
  slot: VisibleStepSlot;
  isWorking: boolean;
  noStepsLabel: string;
}

function StepRowItem({ slot, isWorking, noStepsLabel }: StepRowItemProps) {
  if (slot.type === "spacer") {
    return <li aria-hidden="true" data-slot="isl-step-spacer" className={ISL_CLS.stepRow} />;
  }

  if (slot.type === "empty") {
    return (
      <li data-slot="isl-step-empty" className={ISL_CLS.stepRow}>
        <span className="truncate text-xs leading-4 text-muted-foreground">{noStepsLabel}</span>
      </li>
    );
  }

  const shimmer = slot.current && isWorking;
  return (
    <li
      data-slot="isl-step-row"
      data-active={slot.current ? "true" : "false"}
      className={ISL_CLS.stepRow}
    >
      <IslandStepIcon kind={slot.step.kind} completed={slot.completed} />
      <span
        data-slot={shimmer ? "isl-shimmer" : "isl-step-label"}
        title={slot.step.label}
        className={
          slot.current
            ? "min-w-0 flex-1 truncate text-xs leading-4 font-medium text-foreground"
            : "min-w-0 flex-1 truncate text-xs leading-4 text-muted-foreground"
        }
      >
        {slot.step.label}
      </span>
      {slot.step.detail ? (
        <span
          data-slot="isl-step-detail"
          className="ml-auto shrink-0 text-[11px] leading-4 text-muted-foreground tabular-nums"
        >
          {slot.step.detail}
        </span>
      ) : null}
    </li>
  );
}

interface PanelActionsProps {
  runStatus: IslandStatus;
  ctx: IslandPanelContext;
  onPauseChange?: (paused: boolean) => void;
  onStop?: () => void;
}

function PanelActions({ runStatus, ctx, onPauseChange, onStop }: PanelActionsProps) {
  const showControls =
    (runStatus === "working" || runStatus === "paused") && Boolean(onPauseChange || onStop);
  if (!showControls) return null;

  const isPaused = runStatus === "paused";
  return (
    <div data-slot="isl-actions" className={ISL_CLS.actionBar}>
      {onPauseChange ? (
        <button
          type="button"
          data-slot="isl-pause-btn"
          onClick={() => onPauseChange(!isPaused)}
          className={ISL_CLS.pauseBtn}
        >
          {isPaused ? (
            <Play size={12} strokeWidth={2} aria-hidden="true" />
          ) : (
            <Pause size={12} strokeWidth={2} aria-hidden="true" />
          )}
          <span>{isPaused ? ctx.labels.resume : ctx.labels.pause}</span>
        </button>
      ) : null}
      {onStop ? (
        <button type="button" data-slot="isl-stop-btn" onClick={onStop} className={ISL_CLS.stopBtn}>
          <Square size={11} strokeWidth={2.1} aria-hidden="true" />
          <span>{ctx.labels.stop}</span>
        </button>
      ) : null}
    </div>
  );
}

interface AgentIslandPanelProps {
  headerRef: RefObject<HTMLButtonElement | null>;
  data: AgentIslandData;
  runStatus: IslandStatus;
  progress?: number;
  elapsedText: string;
  panelLabel: string;
  surface: AgentIslandSurface;
  ctx: IslandPanelContext;
  onCollapse: () => void;
  onPauseChange?: (paused: boolean) => void;
  onStop?: () => void;
}

function AgentIslandPanel({ headerRef, ...p }: AgentIslandPanelProps) {
  const { data, runStatus, progress, elapsedText, panelLabel, surface, ctx } = p;
  useEffect(() => {
    headerRef.current?.focus();
  }, [headerRef]);
  const slots = buildVisibleStepSlots(data.steps, runStatus);

  return (
    <motion.div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 展开态灵动岛面板以 group 承载无障碍名称
      role="group"
      aria-label={panelLabel}
      data-slot="isl-panel"
      layoutId={ctx.reducedMotion ? undefined : `${ctx.idPrefix}-shell`}
      transition={ctx.reducedMotion ? { duration: 0 } : ISL_MORPH_SPRING}
      className={islPanelClass(surface)}
    >
      <PanelHeader
        headerRef={headerRef}
        data={data}
        runStatus={runStatus}
        progress={progress}
        elapsedText={elapsedText}
        ctx={ctx}
        onCollapse={p.onCollapse}
      />
      <ul data-slot="isl-steps" aria-label={ctx.labels.stepsListLabel} className={ISL_CLS.stepList}>
        {slots.map((slot) => (
          <StepRowItem
            key={slot.key}
            slot={slot}
            isWorking={runStatus === "working"}
            noStepsLabel={ctx.labels.noSteps}
          />
        ))}
      </ul>
      <PanelActions
        runStatus={runStatus}
        ctx={ctx}
        onPauseChange={p.onPauseChange}
        onStop={p.onStop}
      />
    </motion.div>
  );
}
interface PillHeadlineProps {
  runStatus: IslandStatus;
  headline: string;
  reducedMotion: boolean;
}

function PillHeadline({ runStatus, headline, reducedMotion }: PillHeadlineProps) {
  return (
    <span className="relative flex min-w-0 flex-1 items-center overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={`${runStatus}-${headline}`}
          data-slot={runStatus === "working" ? "isl-shimmer" : "isl-pill-label"}
          initial={reducedMotion ? false : { opacity: 0, y: 7, filter: "blur(3px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -7, filter: "blur(3px)" }}
          transition={{ duration: reducedMotion ? 0 : 0.22, ease: ISL_STEP_EASE }}
          className="block truncate text-xs leading-4 font-medium text-foreground"
        >
          {headline}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

interface CollapsedPillProps {
  pillRef: RefObject<HTMLButtonElement | null>;
  data: AgentIslandData;
  runStatus: IslandStatus;
  display: DerivedIslandDisplay;
  surface: AgentIslandSurface;
  ctx: IslandPanelContext;
  onExpand: () => void;
}

function CollapsedPill({ pillRef, ...p }: CollapsedPillProps) {
  const { data, runStatus, display, surface, ctx, onExpand } = p;
  return (
    <motion.button
      ref={pillRef}
      type="button"
      aria-expanded={false}
      aria-label={display.collapsedAria}
      data-slot="isl-pill"
      layoutId={ctx.reducedMotion ? undefined : `${ctx.idPrefix}-shell`}
      transition={ctx.reducedMotion ? { duration: 0 } : ISL_MORPH_SPRING}
      onClick={onExpand}
      className={islPillClass(surface)}
    >
      <IslandPixelMark
        agent={data.agent}
        working={runStatus === "working"}
        idle={runStatus === "idle"}
      />
      <PillHeadline
        runStatus={runStatus}
        headline={display.headline}
        reducedMotion={ctx.reducedMotion}
      />
      {display.elapsedText ? (
        <span
          data-slot="isl-elapsed"
          className="shrink-0 text-xs leading-4 text-muted-foreground tabular-nums"
        >
          {display.elapsedText}
        </span>
      ) : null}
      <IslandStatusGlyph
        status={runStatus}
        progress={display.progress}
        reducedMotion={ctx.reducedMotion}
      />
    </motion.button>
  );
}

function useIslandDismissAndFocus(
  rootRef: RefObject<HTMLDivElement | null>,
  pillRef: RefObject<HTMLButtonElement | null>,
  isOpen: boolean,
  setOpen: (next: boolean) => void,
) {
  const restoreFocusRef = useRef(false);
  const wasOpenRef = useRef(isOpen);

  const handleCollapse = useCallback(() => {
    restoreFocusRef.current = true;
    setOpen(false);
  }, [setOpen]);

  const handleOutside = useCallback(() => {
    restoreFocusRef.current = false;
    setOpen(false);
  }, [setOpen]);

  useEffect(() => {
    if (!isOpen) return;
    return attachIslandDismissEvents(() => rootRef.current, handleCollapse, handleOutside);
  }, [isOpen, rootRef, handleCollapse, handleOutside]);

  useEffect(() => {
    if (wasOpenRef.current && !isOpen && restoreFocusRef.current) pillRef.current?.focus();
    restoreFocusRef.current = false;
    wasOpenRef.current = isOpen;
  }, [isOpen, pillRef]);

  return handleCollapse;
}

function useAgentIslandModel<TSource>(props: AgentIslandProps<TSource>) {
  const idPrefix = useId();
  const reducedMotion = Boolean(useReducedMotion());
  const adapted = useAdaptedData<AgentIslandData, TSource>(props);
  const { steps, agent, runStatus: rawStatus, progress, elapsed, summary } = props;
  const resolved = resolveAgentIslandData(
    { steps, agent, runStatus: rawStatus, progress, elapsed, summary },
    adapted,
  );
  const status = resolveDataStatus(props.status, resolved === undefined);
  const runStatus: IslandStatus = resolved ? resolveIslandStatus(resolved) : "idle";
  const labels = useMemo<AgentIslandLabels>(
    () => ({ ...DEFAULT_AGENT_ISLAND_LABELS, ...props.labels }),
    [props.labels],
  );
  const [internalOpen, setInternalOpen] = useState(Boolean(props.defaultOpen));
  const isControlled = props.open !== undefined;
  const isOpen = props.open ?? internalOpen;
  const { onOpenChange } = props;
  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );
  const ctx = useMemo<IslandPanelContext>(
    () => ({ idPrefix, labels, reducedMotion }),
    [idPrefix, labels, reducedMotion],
  );
  return { resolved, status, runStatus, labels, ctx, isOpen, setOpen };
}

interface AgentIslandViewProps {
  rootRef: RefObject<HTMLDivElement | null>;
  resolved: AgentIslandData;
  runStatus: IslandStatus;
  label?: string;
  isOpen: boolean;
  setOpen: (next: boolean) => void;
  surface: AgentIslandSurface;
  ctx: IslandPanelContext;
  onPauseChange?: (paused: boolean) => void;
  onStop?: () => void;
}

function AgentIslandView({ rootRef, ...p }: AgentIslandViewProps) {
  const { resolved, runStatus, label, isOpen, setOpen, surface, ctx } = p;
  const pillRef = useRef<HTMLButtonElement | null>(null);
  const headerRef = useRef<HTMLButtonElement | null>(null);
  const handleExpand = useCallback(() => setOpen(true), [setOpen]);
  const handleCollapse = useIslandDismissAndFocus(rootRef, pillRef, isOpen, setOpen);
  const display = deriveIslandDisplay(resolved, runStatus, ctx.labels, label);

  return (
    <LayoutGroup id={ctx.idPrefix}>
      {isOpen ? (
        <AgentIslandPanel
          headerRef={headerRef}
          data={resolved}
          runStatus={runStatus}
          progress={display.progress}
          elapsedText={display.elapsedText}
          panelLabel={display.agentName}
          surface={surface}
          ctx={ctx}
          onCollapse={handleCollapse}
          onPauseChange={p.onPauseChange}
          onStop={p.onStop}
        />
      ) : (
        <CollapsedPill
          pillRef={pillRef}
          data={resolved}
          runStatus={runStatus}
          display={display}
          surface={surface}
          ctx={ctx}
          onExpand={handleExpand}
        />
      )}
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {display.liveText}
      </span>
    </LayoutGroup>
  );
}

export function AgentIsland<TSource = AgentIslandData>(props: AgentIslandProps<TSource>) {
  const surface = props.surface ?? "clean";
  const model = useAgentIslandModel(props);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const viewProps = model.resolved
    ? {
        resolved: model.resolved,
        runStatus: model.runStatus,
        label: props.label,
        isOpen: model.isOpen,
        setOpen: model.setOpen,
        surface,
        ctx: model.ctx,
        onPauseChange: props.onPauseChange,
        onStop: props.onStop,
      }
    : null;

  return (
    <div
      ref={rootRef}
      data-slot="agent-island"
      data-surface={surface}
      data-status={model.status}
      data-run-status={model.runStatus}
      data-open={model.isOpen ? "true" : "false"}
      aria-busy={model.status === "loading" || undefined}
      className={islRootClass(props.className)}
      {...omitAgentIslandProps(props as AgentIslandProps<unknown>)}
    >
      <style>{AGENT_ISLAND_CSS}</style>
      <DataState
        status={model.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={model.labels}
        skeletonRows={3}
        className={islStateWrapClass(surface)}
      >
        {viewProps ? <AgentIslandView rootRef={rootRef} {...viewProps} /> : null}
      </DataState>
    </div>
  );
}
