// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  ChevronDown,
  CircleDot,
  Code2,
  FileText,
  GitBranch,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  type LucideIcon,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const AT_SPRING = {
  type: "spring",
  stiffness: 420,
  damping: 34,
  mass: 0.85,
} as const;

export const AGENT_TRAIL_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-at-spin {
  to { transform: rotate(360deg); }
}
@keyframes matt-at-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
@keyframes matt-at-spark {
  0% { stroke-dashoffset: 24; opacity: 0; }
  12% { opacity: 1; }
  85% { opacity: 1; }
  100% { stroke-dashoffset: -100; opacity: 0; }
}
@keyframes matt-at-halo {
  0% { transform: scale(1); opacity: 0.65; }
  75% { transform: scale(2.8); opacity: 0; }
  100% { transform: scale(2.8); opacity: 0; }
}
[data-slot="at-spinner"] {
  transform-origin: center;
  animation: matt-at-spin 0.9s linear infinite;
}
[data-slot="at-shimmer"] {
  background-image: linear-gradient(
    105deg,
    var(--ui-trail-strong) 25%,
    var(--ui-trail) 50%,
    var(--ui-trail-strong) 75%
  );
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-at-shimmer 2s linear infinite;
}
[data-slot="at-spark"] {
  stroke-dasharray: 24 100;
  animation: matt-at-spark 1.9s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}
[data-slot="at-halo"] {
  animation: matt-at-halo 1.8s cubic-bezier(0.2, 0.7, 0.3, 1) infinite;
}
}`;

export const atRootClass = (className?: string) =>
  cn(
    "relative box-border w-full max-w-[380px] font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const atCardClass = (surface: AgentTrailSurface) =>
  cn(
    "relative w-full rounded-xl bg-card px-2 pt-1 pb-2.5 text-card-foreground",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_12px_30px_-14px_rgba(0,0,0,0.16)]",
  );

export const atStateWrapClass = (surface: AgentTrailSurface) =>
  cn(
    "w-full rounded-xl bg-card",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const atStemClass = (edge: "top" | "bottom", completed: boolean) =>
  cn(
    "pointer-events-none absolute left-1/2 w-[1.5px] -translate-x-1/2",
    edge === "top" ? "top-0 h-2" : "bottom-0 h-2",
    completed ? "bg-trail" : "bg-border-strong",
  );

export const atStepTitleClass = (state: TrailStepState) =>
  cn(
    "min-w-0 flex-1 truncate text-left text-[13px] leading-5",
    state === "running" || state === "waiting"
      ? "font-medium text-foreground"
      : state === "failed"
        ? "font-medium text-destructive"
        : state === "declined"
          ? "text-muted-foreground line-through"
          : "text-muted-foreground",
  );

export const atSubstepDotClass = (state: TrailSubstepState, parentDone: boolean) =>
  cn(
    "relative z-10 inline-block size-[5px] shrink-0 rounded-full",
    state === "running"
      ? "bg-trail"
      : state === "failed"
        ? "bg-destructive"
        : state === "pending"
          ? "border border-border-strong bg-card"
          : parentDone
            ? "bg-trail"
            : "bg-muted-foreground",
  );

export const atSubstepTitleClass = (state: TrailSubstepState) =>
  cn(
    "min-w-0 flex-1 truncate text-xs leading-4",
    state === "running"
      ? "font-medium text-foreground"
      : state === "failed"
        ? "font-medium text-destructive"
        : "text-muted-foreground",
  );

export const AT_CLS = {
  header: "flex h-9 items-center justify-between gap-2 px-2",
  headerTitle: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-foreground",
  agentPill:
    "inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-[5px] bg-secondary/80 px-2 text-[11px] leading-none font-medium text-foreground",
  counter: "shrink-0 text-xs font-medium text-muted-foreground tabular-nums",
  stepRow: "relative flex h-8 items-center gap-2 rounded-lg px-2",
  stepToggleBtn:
    "flex h-full min-w-0 flex-1 cursor-pointer appearance-none items-center gap-2 rounded-md border-0 bg-transparent px-1 -mx-1 text-left outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  stepStaticBody: "flex h-full min-w-0 flex-1 items-center gap-2",
  toolChip:
    "inline-flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground",
  duration: "shrink-0 text-xs text-muted-foreground tabular-nums",
  runningVerb: "shrink-0 text-xs font-medium text-trail-strong",
  gatePendingBadge:
    "inline-flex shrink-0 items-center rounded-[5px] bg-warning-soft px-1.5 py-0.5 text-[11px] leading-4 font-medium text-warning",
  gateWaitingBtn:
    "inline-flex h-[22px] shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-[5px] border-0 bg-warning-soft px-1.5 text-[11px] leading-none font-medium text-warning outline-none transition-colors duration-(--ui-duration-fast) hover:bg-warning-soft/80 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  failedBadge:
    "inline-flex shrink-0 items-center rounded-[5px] bg-destructive-soft px-1.5 py-0.5 text-[11px] leading-4 font-medium text-destructive",
  foldBtn:
    "inline-flex h-5 cursor-pointer appearance-none items-center rounded border-0 bg-transparent px-1 text-[11px] leading-none font-medium text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  substepDetail: "shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums",
  drawerCard:
    "my-1 ml-7 mr-1 rounded-lg border border-border bg-secondary/50 px-2.5 py-2 text-xs text-foreground",
  declineBtn:
    "inline-flex h-6 cursor-pointer appearance-none items-center rounded-md border border-border bg-card px-2.5 text-[11px] leading-none font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  approveBtn:
    "inline-flex h-6 cursor-pointer appearance-none items-center rounded-md border-0 bg-primary px-2.5 text-[11px] leading-none font-medium text-primary-foreground outline-none transition-opacity duration-(--ui-duration-fast) hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
} as const;
export type AgentTrailSurface = "clean" | "classic";

export type TrailStepState = "done" | "running" | "pending" | "waiting" | "failed" | "declined";

export type TrailSubstepState = "done" | "running" | "pending" | "failed";

export type TrailToolKind =
  "ticket" | "preview" | "repo" | "docs" | "terminal" | "search" | "code" | "check";

export interface AgentTrailAgent {
  name: string;
  icon?: ReactNode;
}

export interface AgentTrailSubstep {
  id: string;
  title: string;
  detail?: string;
  state: TrailSubstepState;
}

export interface AgentTrailStep {
  id: string;
  title: string;
  state: TrailStepState;
  tool?: string;
  toolKind?: TrailToolKind;
  icon?: ReactNode;
  ms?: number;
  duration?: string;
  statusText?: string;
  gate?: boolean;
  ask?: string;
  substeps?: readonly AgentTrailSubstep[];
}

export interface AgentTrailData {
  title?: string;
  agent?: AgentTrailAgent;
  steps: readonly AgentTrailStep[];
  live?: boolean;
}

export interface AgentTrailLabels extends DataStateLabels {
  trailAria: string;
  runningVerb: string;
  gatePending: string;
  gateWaiting: string;
  approve: string;
  decline: string;
  declined: string;
  failed: string;
  collapseSubsteps: string;
  earlierSubsteps: (count: number) => string;
  moreSubsteps: (count: number) => string;
  approvalAria: (title: string) => string;
}

export interface AgentTrailBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  surface?: AgentTrailSurface;
  expanded?: readonly string[];
  defaultExpanded?: readonly string[];
  onExpandedChange?: (expanded: string[]) => void;
  onApprove?: (stepId: string) => void;
  onDecline?: (stepId: string) => void;
  labels?: Partial<AgentTrailLabels>;
}

export type AgentTrailProps<TSource = AgentTrailData> = AgentTrailBaseProps &
  DataSourceProps<AgentTrailData, TSource>;

export interface TrailSubstepWindow {
  visible: readonly AgentTrailSubstep[];
  hiddenBefore: number;
  hiddenAfter: number;
  canFold: boolean;
}

export interface TrailBranchMetrics {
  rowCount: number;
  spineEnd: number;
  totalHeight: number;
  activeRowIdx: number;
  activeY: number;
}

export interface TrailHeaderProps {
  title: string;
  agent?: AgentTrailAgent;
  done: number;
  total: number;
}

export interface TrailStatusMarkProps {
  state: TrailStepState;
  gate?: boolean;
}

export interface TrailToolChipProps {
  tool?: string;
  toolKind?: TrailToolKind;
  icon?: ReactNode;
  pending: boolean;
}

export interface TrailStepMetaProps {
  step: AgentTrailStep;
  liveTick: number;
  drawerOpen: boolean;
  labels: AgentTrailLabels;
  gateBtnRef: RefObject<HTMLButtonElement | null>;
  onToggleDrawer: () => void;
}

export interface TrailBranchProps {
  step: AgentTrailStep;
  isLast: boolean;
  showAll: boolean;
  reducedMotion: boolean;
  labels: AgentTrailLabels;
  onShowAllChange: (showAll: boolean) => void;
}

export interface TrailApprovalDrawerProps {
  step: AgentTrailStep;
  isLast: boolean;
  reducedMotion: boolean;
  labels: AgentTrailLabels;
  gateBtnRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onApprove?: (stepId: string) => void;
  onDecline?: (stepId: string) => void;
}

export interface BranchRailSvgProps {
  metrics: TrailBranchMetrics;
  isLast: boolean;
  isRunning: boolean;
  parentDone: boolean;
}

export interface SubstepListProps {
  step: AgentTrailStep;
  win: TrailSubstepWindow;
  labels: AgentTrailLabels;
  onShowAllChange: (showAll: boolean) => void;
}

export interface DrawerActionsProps {
  stepId: string;
  hasAsk: boolean;
  labels: AgentTrailLabels;
  approveBtnRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onApprove?: (stepId: string) => void;
  onDecline?: (stepId: string) => void;
}

export interface TrailController {
  resolved?: AgentTrailData;
  status: DataStatus;
  labels: AgentTrailLabels;
  controlledExpanded?: readonly string[];
  overrides: Record<string, boolean>;
  showAllMap: Record<string, boolean>;
  openGateId: string | null;
  liveTick: number;
  reducedMotion: boolean;
  onToggleExpand: (stepId: string) => void;
  onToggleDrawer: (stepId: string) => void;
  onCloseDrawer: () => void;
  onShowAllSubsteps: (stepId: string, showAll: boolean) => void;
  onApprove?: (stepId: string) => void;
  onDecline?: (stepId: string) => void;
}

export interface StepRowBarProps {
  step: AgentTrailStep;
  isFirst: boolean;
  isLast: boolean;
  prevDone: boolean;
  branchOpen: boolean;
  drawerOpen: boolean;
  gateBtnRef: RefObject<HTMLButtonElement | null>;
  ctrl: TrailController;
}

export interface TrailStepItemProps {
  step: AgentTrailStep;
  isFirst: boolean;
  isLast: boolean;
  prevDone: boolean;
  ctrl: TrailController;
}
const AT_SUBSTEP_FOLD_THRESHOLD = 6;
const AT_SUBSTEP_WINDOW_SIZE = 5;
const AT_CURVE_HEIGHT = 14;
const AT_SUBSTEP_ROW_HEIGHT = 24;

const DEFAULT_AGENT_TRAIL_LABELS: AgentTrailLabels = {
  loading: "加载执行轨迹中",
  empty: "暂无执行轨迹步骤",
  error: "执行轨迹加载失败",
  retry: "重试",
  trailAria: "智能体执行轨迹",
  runningVerb: "执行中",
  gatePending: "需审批",
  gateWaiting: "待你确认",
  approve: "批准",
  decline: "拒绝",
  declined: "已拒绝",
  failed: "执行失败",
  collapseSubsteps: "收起部分",
  earlierSubsteps: (count) => `+${count} 条更早`,
  moreSubsteps: (count) => `+${count} 条更多`,
  approvalAria: (title) => `${title} 审批确认`,
};

const formatTrailSeconds = (seconds: number): string => {
  const safe = Math.max(0, Math.round(Number.isFinite(seconds) ? seconds : 0));
  if (safe < 60) return `${safe}s`;
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return rem === 0 ? `${mins}m` : `${mins}m ${rem}s`;
};

const formatTrailMs = (ms?: number, custom?: string): string | null => {
  if (custom && custom.trim().length > 0) return custom;
  if (typeof ms !== "number" || !Number.isFinite(ms) || ms < 0) return null;
  if (ms > 0 && ms < 1000) return `${Math.round(ms)}ms`;
  return formatTrailSeconds(ms / 1000);
};

const formatTrailLiveClock = (baseMs: number | undefined, liveTick: number): string => {
  const baseSec =
    typeof baseMs === "number" && Number.isFinite(baseMs)
      ? Math.max(0, Math.floor(baseMs / 1000))
      : 0;
  return formatTrailSeconds(baseSec + liveTick);
};

const countCompletedSteps = (steps: readonly AgentTrailStep[]): number =>
  steps.filter((step) => step.state === "done").length;

const hasRunningLiveStep = (data: AgentTrailData | undefined): boolean =>
  Boolean(data && data.live !== false && data.steps.some((step) => step.state === "running"));

const buildTrailClockKey = (data: AgentTrailData | undefined): string => {
  if (!data) return "none";
  const running = data.steps.find((step) => step.state === "running");
  return running ? `${running.id}:${running.ms ?? 0}` : "idle";
};

const findSubstepAnchor = (substeps: readonly AgentTrailSubstep[]): number => {
  const runningIdx = substeps.findIndex((item) => item.state === "running");
  if (runningIdx >= 0) return runningIdx;
  for (let i = substeps.length - 1; i >= 0; i -= 1) {
    const state = substeps[i]?.state;
    if (state === "done" || state === "failed") return i;
  }
  return 0;
};

const computeSubstepWindow = (
  substeps: readonly AgentTrailSubstep[],
  showAll: boolean,
): TrailSubstepWindow => {
  if (substeps.length <= AT_SUBSTEP_FOLD_THRESHOLD) {
    return { visible: substeps, hiddenBefore: 0, hiddenAfter: 0, canFold: false };
  }
  if (showAll) {
    return { visible: substeps, hiddenBefore: 0, hiddenAfter: 0, canFold: true };
  }
  const anchor = findSubstepAnchor(substeps);
  const maxStart = substeps.length - AT_SUBSTEP_WINDOW_SIZE;
  const start = Math.max(0, Math.min(maxStart, anchor - 2));
  const end = start + AT_SUBSTEP_WINDOW_SIZE;
  return {
    visible: substeps.slice(start, end),
    hiddenBefore: start,
    hiddenAfter: substeps.length - end,
    canFold: false,
  };
};

const computeBranchMetrics = (win: TrailSubstepWindow, isLast: boolean): TrailBranchMetrics => {
  const beforeRow = win.hiddenBefore > 0 ? 1 : 0;
  const afterRow = win.hiddenAfter > 0 || win.canFold ? 1 : 0;
  const rowCount = beforeRow + win.visible.length + afterRow;
  const rowsHeight = rowCount * AT_SUBSTEP_ROW_HEIGHT;
  const spineEnd = isLast
    ? AT_CURVE_HEIGHT + Math.max(0, rowCount - 1) * AT_SUBSTEP_ROW_HEIGHT + 12
    : AT_CURVE_HEIGHT + rowsHeight;
  const totalHeight = isLast ? AT_CURVE_HEIGHT + rowsHeight : AT_CURVE_HEIGHT * 2 + rowsHeight;
  const runningIdx = win.visible.findIndex((item) => item.state === "running");
  const activeRowIdx = runningIdx >= 0 ? beforeRow + runningIdx : -1;
  const activeY = AT_CURVE_HEIGHT + activeRowIdx * AT_SUBSTEP_ROW_HEIGHT + 12;
  return { rowCount, spineEnd, totalHeight, activeRowIdx, activeY };
};

const isStepExpanded = (
  step: AgentTrailStep,
  controlled: readonly string[] | undefined,
  overrides: Record<string, boolean>,
): boolean => {
  if (!step.substeps || step.substeps.length === 0) return false;
  if (controlled !== undefined) return controlled.includes(step.id);
  if (Object.hasOwn(overrides, step.id)) return overrides[step.id] === true;
  return step.state === "running";
};

const buildExpandedList = (
  steps: readonly AgentTrailStep[],
  controlled: readonly string[] | undefined,
  overrides: Record<string, boolean>,
): string[] =>
  steps.filter((step) => isStepExpanded(step, controlled, overrides)).map((step) => step.id);

const createInitialOverrides = (
  defaultExpanded: readonly string[] | undefined,
): Record<string, boolean> => {
  const next: Record<string, boolean> = Object.create(null) as Record<string, boolean>;
  if (!defaultExpanded) return next;
  for (const id of defaultExpanded) next[id] = true;
  return next;
};

const OMIT_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,surface,expanded,defaultExpanded,onExpandedChange,onApprove,onDecline,labels,className".split(
    ",",
  ),
);

const omitAgentTrailProps = (
  props: AgentTrailProps<unknown>,
): Omit<ComponentProps<"div">, "children" | "title"> => {
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(props)) {
    if (!OMIT_KEYS.has(key)) out[key] = val;
  }
  return out as Omit<ComponentProps<"div">, "children" | "title">;
};
const TOOL_ICON_MAP: Record<TrailToolKind, LucideIcon> = {
  ticket: CircleDot,
  preview: Play,
  repo: GitBranch,
  docs: FileText,
  terminal: Terminal,
  search: Search,
  code: Code2,
  check: ShieldCheck,
};

const FILLED_MARK_SPECS = {
  done: {
    slot: "at-mark-done",
    bg: "var(--ui-info-soft)",
    stroke: "var(--ui-trail)",
    d: "M5 8.2L7.1 10.3L11.2 6",
  },
  waiting: {
    slot: "at-mark-waiting",
    bg: "var(--ui-warning-soft)",
    stroke: "var(--ui-warning)",
    d: "M6.4 5.5V10.5M9.6 5.5V10.5",
  },
  failed: {
    slot: "at-mark-failed",
    bg: "var(--ui-destructive-soft)",
    stroke: "var(--ui-destructive)",
    d: "M5.6 5.6L10.4 10.4M10.4 5.6L5.6 10.4",
  },
  declined: {
    slot: "at-mark-declined",
    bg: "var(--ui-secondary)",
    stroke: "var(--ui-muted-foreground)",
    d: "M5.5 8H10.5",
  },
} as const;

function TrailHeader({ title, agent, done, total }: TrailHeaderProps) {
  return (
    <header data-slot="at-header" className={AT_CLS.header}>
      <h2 className={AT_CLS.headerTitle}>{title}</h2>
      <div className="flex shrink-0 items-center gap-2">
        {agent ? (
          <span data-slot="at-agent-pill" className={AT_CLS.agentPill}>
            <span className="inline-flex size-3 shrink-0 items-center justify-center text-trail-strong">
              {agent.icon ?? <Sparkles size={12} strokeWidth={2} aria-hidden="true" />}
            </span>
            <span>{agent.name}</span>
          </span>
        ) : null}
        <output data-slot="at-counter" className={AT_CLS.counter}>
          {done}/{total}
        </output>
      </div>
    </header>
  );
}

function StatusSvg({ slot, children }: { slot: string; children: ReactNode }) {
  return (
    <svg
      data-slot={slot}
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="relative z-10 shrink-0"
    >
      {children}
    </svg>
  );
}

function StatusRunningMark() {
  return (
    <StatusSvg slot="at-mark-running">
      <circle cx="8" cy="8" r="7" fill="var(--ui-card)" />
      <circle
        cx="8"
        cy="8"
        r="6.25"
        stroke="var(--ui-trail)"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
      <path
        data-slot="at-spinner"
        d="M8 1.75A6.25 6.25 0 0 1 14.25 8"
        stroke="var(--ui-trail)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </StatusSvg>
  );
}

function TrailStatusMark({ state, gate }: TrailStatusMarkProps) {
  if (state === "running") return <StatusRunningMark />;
  if (state === "pending") {
    return (
      <StatusSvg slot={gate ? "at-mark-gate" : "at-mark-pending"}>
        <circle
          cx="8"
          cy="8"
          r="6.25"
          fill="var(--ui-card)"
          stroke={gate ? "var(--ui-palette-orange)" : "var(--ui-border-strong)"}
          strokeWidth="1.5"
          strokeDasharray={gate ? "2.4 2.5" : undefined}
          strokeLinecap={gate ? "round" : undefined}
        />
      </StatusSvg>
    );
  }
  const spec = FILLED_MARK_SPECS[state];
  return (
    <StatusSvg slot={spec.slot}>
      <circle cx="8" cy="8" r="8" fill={spec.bg} />
      <path
        d={spec.d}
        stroke={spec.stroke}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </StatusSvg>
  );
}

function TrailToolChip({ tool, toolKind, icon, pending }: TrailToolChipProps) {
  const Icon = toolKind ? TOOL_ICON_MAP[toolKind] : Terminal;
  return (
    <span
      data-slot="at-tool-chip"
      title={tool}
      className={pending ? `${AT_CLS.toolChip} opacity-55` : AT_CLS.toolChip}
    >
      {icon ?? <Icon size={11} strokeWidth={1.9} aria-hidden="true" />}
    </span>
  );
}

function WaitingGateTrigger({
  label,
  drawerOpen,
  gateBtnRef,
  onToggleDrawer,
}: {
  label: string;
  drawerOpen: boolean;
  gateBtnRef: TrailStepMetaProps["gateBtnRef"];
  onToggleDrawer: () => void;
}) {
  const chevronCls = drawerOpen
    ? "rotate-180 transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none"
    : "transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none";
  return (
    <button
      ref={gateBtnRef}
      type="button"
      data-slot="at-gate-trigger"
      aria-expanded={drawerOpen}
      onClick={onToggleDrawer}
      className={AT_CLS.gateWaitingBtn}
    >
      <span>{label}</span>
      <ChevronDown size={11} strokeWidth={2.2} aria-hidden="true" className={chevronCls} />
    </button>
  );
}

function PassiveStepMeta({ step, labels }: { step: AgentTrailStep; labels: AgentTrailLabels }) {
  if (step.state === "pending" && step.gate) {
    return (
      <span data-slot="at-gate-badge" className={AT_CLS.gatePendingBadge}>
        {labels.gatePending}
      </span>
    );
  }
  if (step.state === "failed") {
    return (
      <span data-slot="at-failed-badge" className={AT_CLS.failedBadge}>
        {labels.failed}
      </span>
    );
  }
  if (step.state === "declined") {
    return <span className={AT_CLS.duration}>{labels.declined}</span>;
  }
  return null;
}

function TrailStepMeta({
  step,
  liveTick,
  drawerOpen,
  labels,
  gateBtnRef,
  onToggleDrawer,
}: TrailStepMetaProps) {
  if (step.state === "done") {
    const label = formatTrailMs(step.ms, step.duration);
    return label ? (
      <span data-slot="at-duration" className={AT_CLS.duration}>
        {label}
      </span>
    ) : null;
  }
  if (step.state === "running") {
    return (
      <span className="flex shrink-0 items-center gap-1.5">
        <span data-slot="at-shimmer" className={AT_CLS.runningVerb}>
          {step.statusText ?? labels.runningVerb}
        </span>
        <span data-slot="at-live-clock" className={AT_CLS.duration}>
          {step.duration ?? formatTrailLiveClock(step.ms, liveTick)}
        </span>
      </span>
    );
  }
  if (step.state === "waiting") {
    return (
      <WaitingGateTrigger
        label={labels.gateWaiting}
        drawerOpen={drawerOpen}
        gateBtnRef={gateBtnRef}
        onToggleDrawer={onToggleDrawer}
      />
    );
  }
  return <PassiveStepMeta step={step} labels={labels} />;
}
function BranchRailSvg({ metrics, isLast, isRunning, parentDone }: BranchRailSvgProps) {
  const stroke = parentDone ? "var(--ui-trail)" : "var(--ui-border-strong)";
  const showSpark = isRunning && metrics.activeRowIdx >= 0;
  return (
    <svg
      data-slot="at-branch-svg"
      width={28}
      height={metrics.totalHeight}
      viewBox={`0 0 28 ${metrics.totalHeight}`}
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-2 shrink-0"
    >
      <path d="M9 0 C9 8 21 6 21 14" stroke={stroke} strokeWidth="1.5" />
      <line
        x1="21"
        y1={AT_CURVE_HEIGHT}
        x2="21"
        y2={metrics.spineEnd}
        stroke={stroke}
        strokeWidth="1.5"
      />
      {!isLast ? (
        <path
          transform={`translate(0 ${metrics.spineEnd})`}
          d="M21 0 C21 8 9 6 9 14"
          stroke={stroke}
          strokeWidth="1.5"
        />
      ) : null}
      {showSpark ? (
        <path
          data-slot="at-spark"
          d={`M9 0 C9 8 21 6 21 14 L21 ${metrics.activeY}`}
          pathLength={100}
          stroke="var(--ui-trail)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      ) : null}
    </svg>
  );
}

function SubstepRow({ substep, parentDone }: { substep: AgentTrailSubstep; parentDone: boolean }) {
  return (
    <li
      data-slot="at-substep-row"
      data-state={substep.state}
      className="relative flex h-6 list-none items-center gap-2 pr-2 pl-2"
    >
      <span className="relative inline-flex w-[28px] shrink-0 items-center justify-center pl-[14px]">
        {substep.state === "running" ? (
          <span
            data-slot="at-halo"
            aria-hidden="true"
            className="pointer-events-none absolute size-[5px] rounded-full bg-trail"
          />
        ) : null}
        <span data-slot="at-substep-dot" className={atSubstepDotClass(substep.state, parentDone)} />
      </span>
      <span className={atSubstepTitleClass(substep.state)}>{substep.title}</span>
      {substep.detail ? (
        <span data-slot="at-substep-detail" className={AT_CLS.substepDetail}>
          {substep.detail}
        </span>
      ) : null}
    </li>
  );
}

function FoldRow({ label, slot, onClick }: { label: string; slot: string; onClick: () => void }) {
  return (
    <li className="relative flex h-6 list-none items-center gap-2 pr-2 pl-2">
      <span className="inline-flex w-[28px] shrink-0 items-center justify-center pl-[14px]">
        <span className="inline-block size-1 rounded-full bg-border-strong" aria-hidden="true" />
      </span>
      <button type="button" data-slot={slot} onClick={onClick} className={AT_CLS.foldBtn}>
        {label}
      </button>
    </li>
  );
}

function SubstepList({ step, win, labels, onShowAllChange }: SubstepListProps) {
  return (
    <ol aria-label={step.title} className="m-0 p-0">
      {win.hiddenBefore > 0 ? (
        <FoldRow
          label={labels.earlierSubsteps(win.hiddenBefore)}
          slot="at-substeps-earlier"
          onClick={() => onShowAllChange(true)}
        />
      ) : null}
      {win.visible.map((substep) => (
        <SubstepRow key={substep.id} substep={substep} parentDone={step.state === "done"} />
      ))}
      {win.hiddenAfter > 0 ? (
        <FoldRow
          label={labels.moreSubsteps(win.hiddenAfter)}
          slot="at-substeps-more"
          onClick={() => onShowAllChange(true)}
        />
      ) : null}
      {win.canFold ? (
        <FoldRow
          label={labels.collapseSubsteps}
          slot="at-substeps-collapse"
          onClick={() => onShowAllChange(false)}
        />
      ) : null}
    </ol>
  );
}

function TrailSubstepBranch({
  step,
  isLast,
  showAll,
  reducedMotion,
  labels,
  onShowAllChange,
}: TrailBranchProps) {
  const substeps = step.substeps ?? [];
  if (substeps.length === 0) return null;
  const win = computeSubstepWindow(substeps, showAll);
  const metrics = computeBranchMetrics(win, isLast);
  return (
    <motion.div
      data-slot="at-branch"
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={reducedMotion ? { duration: 0 } : AT_SPRING}
      className={isLast ? "relative -mt-2 pt-[14px]" : "relative -mt-2 pt-[14px] pb-[14px]"}
    >
      <BranchRailSvg
        metrics={metrics}
        isLast={isLast}
        isRunning={step.state === "running"}
        parentDone={step.state === "done"}
      />
      <SubstepList step={step} win={win} labels={labels} onShowAllChange={onShowAllChange} />
    </motion.div>
  );
}

function DrawerActions({
  stepId,
  hasAsk,
  labels,
  approveBtnRef,
  onClose,
  onApprove,
  onDecline,
}: DrawerActionsProps) {
  return (
    <div
      className={
        hasAsk
          ? "mt-2 flex items-center justify-end gap-1.5"
          : "flex items-center justify-end gap-1.5"
      }
    >
      <button
        type="button"
        data-slot="at-decline-btn"
        onClick={() => {
          onDecline?.(stepId);
          onClose();
        }}
        className={AT_CLS.declineBtn}
      >
        {labels.decline}
      </button>
      <button
        ref={approveBtnRef}
        type="button"
        data-slot="at-approve-btn"
        onClick={() => {
          onApprove?.(stepId);
          onClose();
        }}
        className={AT_CLS.approveBtn}
      >
        {labels.approve}
      </button>
    </div>
  );
}

function useDrawerEscape(
  drawerRef: RefObject<HTMLElement | null>,
  gateBtnRef: RefObject<HTMLButtonElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    const el = drawerRef.current;
    if (!el) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
      gateBtnRef.current?.focus();
    };
    el.addEventListener("keydown", onKeyDown);
    return () => el.removeEventListener("keydown", onKeyDown);
  }, [drawerRef, gateBtnRef, onClose]);
}

function TrailApprovalDrawer(p: TrailApprovalDrawerProps) {
  const { step, isLast, reducedMotion, labels, gateBtnRef, onClose, onApprove, onDecline } = p;
  const drawerRef = useRef<HTMLElement | null>(null);
  const approveBtnRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    approveBtnRef.current?.focus();
  }, []);
  useDrawerEscape(drawerRef, gateBtnRef, onClose);
  return (
    <motion.div
      data-slot="at-drawer-wrap"
      initial={reducedMotion ? false : { gridTemplateRows: "0fr", opacity: 0 }}
      animate={{ gridTemplateRows: "1fr", opacity: 1 }}
      transition={reducedMotion ? { duration: 0 } : AT_SPRING}
      className="relative grid"
    >
      {!isLast ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-[16.25px] w-[1.5px] bg-border-strong"
        />
      ) : null}
      <div className="overflow-hidden">
        <section
          ref={drawerRef}
          data-slot="at-approval-drawer"
          aria-label={labels.approvalAria(step.title)}
          className={AT_CLS.drawerCard}
        >
          {step.ask ? <p className="m-0 leading-5 text-foreground">{step.ask}</p> : null}
          <DrawerActions
            stepId={step.id}
            hasAsk={Boolean(step.ask)}
            labels={labels}
            approveBtnRef={approveBtnRef}
            onClose={onClose}
            onApprove={onApprove}
            onDecline={onDecline}
          />
        </section>
      </div>
    </motion.div>
  );
}
function StepRowLabel({ step }: { step: AgentTrailStep }) {
  return (
    <>
      <TrailToolChip
        tool={step.tool}
        toolKind={step.toolKind}
        icon={step.icon}
        pending={step.state === "pending"}
      />
      <span className={atStepTitleClass(step.state)}>{step.title}</span>
    </>
  );
}

function StepRowRail({
  step,
  isFirst,
  isLast,
  prevDone,
  branchOpen,
}: Pick<StepRowBarProps, "step" | "isFirst" | "isLast" | "prevDone" | "branchOpen">) {
  return (
    <div className="relative flex h-8 w-[18px] shrink-0 items-center justify-center">
      {!isFirst ? <span aria-hidden="true" className={atStemClass("top", prevDone)} /> : null}
      <TrailStatusMark state={step.state} gate={step.gate} />
      {!isLast && !branchOpen ? (
        <span aria-hidden="true" className={atStemClass("bottom", step.state === "done")} />
      ) : null}
    </div>
  );
}

function StepRowBar(p: StepRowBarProps) {
  const { step, branchOpen, drawerOpen, gateBtnRef, ctrl } = p;
  const hasSubsteps = (step.substeps?.length ?? 0) > 0;
  const isWaiting = step.state === "waiting";
  const metaNode = (
    <TrailStepMeta
      step={step}
      liveTick={ctrl.liveTick}
      drawerOpen={drawerOpen}
      labels={ctrl.labels}
      gateBtnRef={gateBtnRef}
      onToggleDrawer={() => ctrl.onToggleDrawer(step.id)}
    />
  );
  return (
    <div data-slot="at-step-row" className={AT_CLS.stepRow}>
      <StepRowRail
        step={step}
        isFirst={p.isFirst}
        isLast={p.isLast}
        prevDone={p.prevDone}
        branchOpen={branchOpen}
      />
      {hasSubsteps ? (
        <>
          <button
            type="button"
            data-slot="at-step-toggle"
            aria-expanded={branchOpen}
            onClick={() => ctrl.onToggleExpand(step.id)}
            className={AT_CLS.stepToggleBtn}
          >
            <StepRowLabel step={step} />
            {!isWaiting ? metaNode : null}
          </button>
          {isWaiting ? metaNode : null}
        </>
      ) : (
        <div className={AT_CLS.stepStaticBody}>
          <StepRowLabel step={step} />
          {metaNode}
        </div>
      )}
    </div>
  );
}
function useTrailLiveClock(active: boolean, resetKey: string): number {
  const [tick, setTick] = useState({ key: resetKey, count: 0 });
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      setTick((prev) =>
        prev.key === resetKey
          ? { key: resetKey, count: prev.count + 1 }
          : { key: resetKey, count: 1 },
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [active, resetKey]);
  return tick.key === resetKey ? tick.count : 0;
}

function useTrailExpansion(
  resolved: AgentTrailData | undefined,
  expanded: readonly string[] | undefined,
  defaultExpanded: readonly string[] | undefined,
  onExpandedChange: ((ids: string[]) => void) | undefined,
) {
  const [overrides, setOverrides] = useState<Record<string, boolean>>(() =>
    createInitialOverrides(defaultExpanded),
  );
  const onToggleExpand = useCallback(
    (stepId: string) => {
      if (!resolved) return;
      const current = buildExpandedList(resolved.steps, expanded, overrides);
      const isOpen = current.includes(stepId);
      const nextList = isOpen ? current.filter((id) => id !== stepId) : [...current, stepId];
      if (expanded === undefined) setOverrides((prev) => ({ ...prev, [stepId]: !isOpen }));
      onExpandedChange?.(nextList);
    },
    [resolved, expanded, overrides, onExpandedChange],
  );
  return { overrides, onToggleExpand };
}

function useTrailDrawerState() {
  const [showAllMap, setShowAllMap] = useState<Record<string, boolean>>(
    () => Object.create(null) as Record<string, boolean>,
  );
  const [openGateId, setOpenGateId] = useState<string | null>(null);
  const onToggleDrawer = useCallback(
    (stepId: string) => setOpenGateId((prev) => (prev === stepId ? null : stepId)),
    [],
  );
  const onCloseDrawer = useCallback(() => setOpenGateId(null), []);
  const onShowAllSubsteps = useCallback((stepId: string, showAll: boolean) => {
    setShowAllMap((prev) => ({ ...prev, [stepId]: showAll }));
  }, []);
  return { showAllMap, openGateId, onToggleDrawer, onCloseDrawer, onShowAllSubsteps };
}

function useTrailController<TSource>(props: AgentTrailProps<TSource>): TrailController {
  const { expanded, defaultExpanded, onExpandedChange, labels: labelOverrides } = props;
  const reducedMotion = Boolean(useReducedMotion());
  const resolved = useAdaptedData<AgentTrailData, TSource>(props);
  const status = resolveDataStatus(props.status, !resolved || resolved.steps.length === 0);
  const labels = useMemo<AgentTrailLabels>(
    () => ({ ...DEFAULT_AGENT_TRAIL_LABELS, ...labelOverrides }),
    [labelOverrides],
  );
  const exp = useTrailExpansion(resolved, expanded, defaultExpanded, onExpandedChange);
  const drawer = useTrailDrawerState();
  const liveTick = useTrailLiveClock(hasRunningLiveStep(resolved), buildTrailClockKey(resolved));
  return {
    resolved,
    status,
    labels,
    controlledExpanded: expanded,
    liveTick,
    reducedMotion,
    ...exp,
    ...drawer,
    onApprove: props.onApprove,
    onDecline: props.onDecline,
  };
}

function TrailStepItem({ step, isFirst, isLast, prevDone, ctrl }: TrailStepItemProps) {
  const gateBtnRef = useRef<HTMLButtonElement | null>(null);
  const branchOpen = isStepExpanded(step, ctrl.controlledExpanded, ctrl.overrides);
  const drawerOpen = step.state === "waiting" && ctrl.openGateId === step.id;
  const showAll = Object.hasOwn(ctrl.showAllMap, step.id) && ctrl.showAllMap[step.id] === true;
  return (
    <li data-slot="at-step-item" data-state={step.state} className="relative list-none">
      <StepRowBar
        step={step}
        isFirst={isFirst}
        isLast={isLast}
        prevDone={prevDone}
        branchOpen={branchOpen}
        drawerOpen={drawerOpen}
        gateBtnRef={gateBtnRef}
        ctrl={ctrl}
      />
      {branchOpen ? (
        <TrailSubstepBranch
          step={step}
          isLast={isLast}
          showAll={showAll}
          reducedMotion={ctrl.reducedMotion}
          labels={ctrl.labels}
          onShowAllChange={(next) => ctrl.onShowAllSubsteps(step.id, next)}
        />
      ) : null}
      {drawerOpen ? (
        <TrailApprovalDrawer
          step={step}
          isLast={isLast}
          reducedMotion={ctrl.reducedMotion}
          labels={ctrl.labels}
          gateBtnRef={gateBtnRef}
          onClose={ctrl.onCloseDrawer}
          onApprove={ctrl.onApprove}
          onDecline={ctrl.onDecline}
        />
      ) : null}
    </li>
  );
}

function TrailCard({
  data,
  surface,
  ctrl,
}: {
  data: AgentTrailData;
  surface: AgentTrailSurface;
  ctrl: TrailController;
}) {
  const aria = data.title ?? ctrl.labels.trailAria;
  return (
    <section data-slot="at-card" aria-label={aria} className={atCardClass(surface)}>
      {data.title ? (
        <TrailHeader
          title={data.title}
          agent={data.agent}
          done={countCompletedSteps(data.steps)}
          total={data.steps.length}
        />
      ) : null}
      <ol aria-label={aria} className="m-0 p-0">
        {data.steps.map((step, idx) => (
          <TrailStepItem
            key={step.id}
            step={step}
            isFirst={idx === 0}
            isLast={idx === data.steps.length - 1}
            prevDone={idx > 0 && data.steps[idx - 1]?.state === "done"}
            ctrl={ctrl}
          />
        ))}
      </ol>
    </section>
  );
}

export function AgentTrail<TSource = AgentTrailData>(props: AgentTrailProps<TSource>) {
  const surface = props.surface ?? "clean";
  const ctrl = useTrailController(props);
  return (
    <div
      data-slot="agent-trail"
      data-surface={surface}
      data-status={ctrl.status}
      aria-busy={ctrl.status === "loading" || undefined}
      className={atRootClass(props.className)}
      {...omitAgentTrailProps(props as AgentTrailProps<unknown>)}
    >
      <style>{AGENT_TRAIL_CSS}</style>
      <DataState
        status={ctrl.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={ctrl.labels}
        skeletonRows={4}
        className={atStateWrapClass(surface)}
      >
        {ctrl.resolved ? <TrailCard data={ctrl.resolved} surface={surface} ctrl={ctrl} /> : null}
      </DataState>
    </div>
  );
}
