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
  Activity,
  ArrowDown,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Coins,
  Layers,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

/** 分组折叠与摘要切换使用统一缓出曲线 */
export const MAR_EASE = [0.32, 0.72, 0, 1] as const;

export const MAR_COLLAPSE_DURATION = 0.24;

export const MAR_SWAP_DURATION = 0.2;

export const MULTI_AGENT_RUN_CSS = `[data-slot="mar-scroll"]:focus-visible ~ [data-slot="mar-fade"],
[data-slot="mar-scroll"]:has(:focus-visible) ~ [data-slot="mar-fade"] {
  opacity: 0;
}
@media (prefers-reduced-motion: no-preference) {
@keyframes matt-mar-spin {
  to { transform: rotate(360deg); }
}
@keyframes matt-mar-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
[data-slot="mar-spinner"] {
  transform-origin: center;
  animation: matt-mar-spin 0.9s linear infinite;
}
[data-slot="mar-shimmer"] {
  background-image: linear-gradient(
    105deg,
    var(--ui-muted-foreground) 26%,
    var(--ui-foreground) 50%,
    var(--ui-muted-foreground) 74%
  );
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-mar-shimmer 2s linear infinite;
}
}`;

export const marRootClass = (className?: string) =>
  cn(
    "relative box-border w-[380px] max-w-full font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const marCardClass = (surface: MultiAgentRunSurface) =>
  cn(
    "relative flex w-full flex-col overflow-hidden bg-card text-card-foreground",
    surface === "classic"
      ? "rounded-xl border border-border-strong shadow-xs"
      : "rounded-2xl border border-border shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.08)]",
  );

export const marStateWrapClass = (surface: MultiAgentRunSurface) =>
  cn(
    "w-full bg-card",
    surface === "classic"
      ? "rounded-xl border border-border-strong shadow-xs"
      : "rounded-2xl border border-border",
  );

export const marPillClass = (active: boolean) =>
  cn(
    "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-md px-2 text-xs leading-none font-medium tabular-nums",
    active ? "bg-info-soft text-info" : "bg-secondary text-muted-foreground",
  );

export const marFadeClass = (edge: "top" | "bottom", visible: boolean) =>
  cn(
    "pointer-events-none absolute inset-x-0 z-10 h-7 transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none",
    edge === "top"
      ? "top-0 bg-gradient-to-b from-card to-transparent"
      : "bottom-0 bg-gradient-to-t from-card to-transparent",
    visible ? "opacity-100" : "opacity-0",
  );

export const MAR_CLS = {
  header:
    "flex h-[60px] shrink-0 items-center justify-between gap-3 border-b border-border/60 px-4",
  headerTitleWrap: "flex min-w-0 flex-1 flex-col gap-0.5",
  headerTitle: "m-0 truncate text-[14px] leading-5 font-semibold text-card-foreground",
  headerSummary: "m-0 truncate text-xs leading-4 text-muted-foreground tabular-nums",
  scrollWrap: "relative w-full overflow-hidden",
  scrollArea:
    "w-full overflow-y-auto px-3 py-2 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  groupList: "m-0 flex list-none flex-col gap-1 p-0",
  groupItem: "flex flex-col",
  groupTrigger:
    "flex h-12 w-full cursor-pointer appearance-none items-center gap-2.5 rounded-lg border-0 bg-transparent px-1.5 text-left outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  groupMeta: "flex min-w-0 flex-1 flex-col gap-0.5",
  groupTitle: "truncate text-[13px] leading-[18px] font-semibold text-card-foreground",
  groupSubRow: "flex min-w-0 items-center gap-1.5 text-xs leading-4 text-muted-foreground",
  groupSubText: "truncate",
  groupInlinePill:
    "inline-flex h-[18px] shrink-0 items-center rounded bg-info-soft px-1.5 text-[11px] leading-none font-medium text-info tabular-nums",
  chevron:
    "shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
  subList: "m-0 flex list-none flex-col p-0",
  subRow: "relative flex h-[30px] items-center gap-2 pr-1.5 pl-[34px]",
  treeCorner:
    "pointer-events-none absolute left-[17px] top-0 h-[15px] w-[13px] rounded-bl-[8px] border-b-[1.5px] border-l-[1.5px] border-border-strong",
  treeFirstCorner:
    "pointer-events-none absolute left-[17px] -top-1 h-[19px] w-[13px] rounded-bl-[8px] border-b-[1.5px] border-l-[1.5px] border-border-strong",
  treeStem:
    "pointer-events-none absolute left-[17px] top-[7px] bottom-0 w-[1.5px] bg-border-strong",
  leadAvatar:
    "inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
  subAvatar:
    "inline-flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-card",
  subName: "shrink-0 text-[12.5px] leading-4 font-medium text-card-foreground",
  subTask: "min-w-0 flex-1 truncate text-[12.5px] leading-4 text-muted-foreground",
  planningRow: "flex min-h-12 items-center gap-2.5 rounded-lg px-1.5 py-2",
  jumpBtn:
    "absolute bottom-2.5 left-1/2 z-20 inline-flex size-7 -translate-x-1/2 cursor-pointer appearance-none items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  footer:
    "flex h-[55px] shrink-0 items-center justify-between gap-2 border-t border-border/60 px-4",
  statsList: "m-0 flex min-w-0 flex-1 items-center gap-4 overflow-hidden p-0",
  statCell: "flex min-w-0 flex-col gap-0.5",
  statTerm: "flex items-center gap-1 text-[11px] leading-[14px] text-muted-foreground",
  statValue: "m-0 truncate text-xs leading-4 font-semibold text-card-foreground tabular-nums",
  actionBtn:
    "inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border border-border bg-card px-2.5 text-xs leading-none font-medium text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)] outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
} as const;
export type MultiAgentRunSurface = "clean" | "classic";

export type MultiAgentRunState = "running" | "done" | "stopped";

export type MultiAgentSubagentState = "queued" | "working" | "done" | "stopped";

export type MultiAgentBadgeMark =
  "prism" | "grid" | "orbit" | "spark" | "compass" | "hex" | "layers" | "pulse";

export type MultiAgentStatIcon = "clock" | "check" | "tokens" | "layers" | "activity";

export interface MultiAgentIdentity {
  id?: string;
  name: string;
  mark?: MultiAgentBadgeMark;
  color?: string;
}

export interface MultiAgentSubagent {
  id: string;
  agent: MultiAgentIdentity;
  task: string;
  state: MultiAgentSubagentState;
}

export interface MultiAgentRunGroup {
  id: string;
  title: string;
  lead: MultiAgentIdentity;
  result?: string;
  subagents: readonly MultiAgentSubagent[];
}

export interface MultiAgentRunStat {
  id?: string;
  label: string;
  value: string;
  icon?: MultiAgentStatIcon;
}

export interface MultiAgentRunData {
  goal: string;
  runs: readonly MultiAgentRunGroup[];
  state?: MultiAgentRunState;
  elapsed?: string;
  stats?: readonly MultiAgentRunStat[];
}

export interface MultiAgentRunLabels extends DataStateLabels {
  retry: string;
  emptyAgentsSummary: string;
  agentsSummary: (leadCount: number, subagentCount: number) => string;
  planning: string;
  planningDetail: string;
  runningCount: (count: number) => string;
  done: string;
  stopped: string;
  leadSubagents: (leadName: string, count: number) => string;
  elapsedLabel: string;
  stop: string;
  restart: string;
  jumpToLatest: string;
  regionLabel: (goal: string) => string;
  listLabel: string;
  toggleGroup: (title: string, expanded: boolean) => string;
}

export interface MultiAgentRunBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  goal?: string;
  runs?: readonly MultiAgentRunGroup[];
  state?: MultiAgentRunState;
  elapsed?: string;
  stats?: readonly MultiAgentRunStat[];
  surface?: MultiAgentRunSurface;
  height?: number;
  onStop?: () => void;
  onRestart?: () => void;
  labels?: Partial<MultiAgentRunLabels>;
}

export type MultiAgentRunProps<TSource = MultiAgentRunData> = MultiAgentRunBaseProps &
  DataSourceProps<MultiAgentRunData, TSource>;

export interface MultiAgentRunMetrics {
  leadCount: number;
  subagentCount: number;
  workingCount: number;
  runState: MultiAgentRunState;
  pillState: "planning" | "running" | "done" | "stopped";
  pillLabel: string;
}

export interface MultiAgentRunContext {
  surface: MultiAgentRunSurface;
  labels: MultiAgentRunLabels;
  reducedMotion: boolean;
  runState: MultiAgentRunState;
}
const MAR_DEFAULT_HEIGHT = 336;
const MAR_MIN_HEIGHT = 120;
const MAR_BOTTOM_TOLERANCE = 12;

const DEFAULT_MULTI_AGENT_RUN_LABELS: MultiAgentRunLabels = {
  loading: "加载中",
  empty: "暂无执行任务",
  error: "多智能体执行记录加载失败",
  retry: "重试",
  emptyAgentsSummary: "暂无智能体",
  agentsSummary: (leadCount: number, subagentCount: number) =>
    `${leadCount} 个主智能体 · ${subagentCount} 个子智能体`,
  planning: "拆解任务中",
  planningDetail: "正在分析目标并编排主智能体与专员队列",
  runningCount: (count: number) => `${count} 个执行中`,
  done: "已完成",
  stopped: "已停止",
  leadSubagents: (leadName: string, count: number) => `${leadName} 带领 ${count} 个子智能体`,
  elapsedLabel: "耗时",
  stop: "停止",
  restart: "重新运行",
  jumpToLatest: "跳转至最新进展",
  regionLabel: (goal: string) => `${goal} 多智能体执行面板`,
  listLabel: "多智能体执行列表",
  toggleGroup: (title: string, expanded: boolean) =>
    `${expanded ? "折叠" : "展开"} ${title} 子智能体列表`,
};

const MAR_MARK_POOL: readonly MultiAgentBadgeMark[] = [
  "prism",
  "grid",
  "orbit",
  "spark",
  "compass",
  "hex",
  "layers",
  "pulse",
];

const MAR_COLOR_POOL: readonly string[] = [
  "var(--ui-palette-blue)",
  "var(--ui-palette-teal)",
  "var(--ui-palette-purple)",
  "var(--ui-palette-orange)",
  "var(--ui-palette-green)",
  "var(--ui-palette-cyan)",
  "var(--ui-palette-pink)",
  "var(--ui-palette-amber)",
];

const marHashSeed = (input: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const resolveAgentMark = (agent: MultiAgentIdentity): MultiAgentBadgeMark => {
  if (agent.mark) return agent.mark;
  const seed = marHashSeed(agent.id ?? agent.name);
  return MAR_MARK_POOL[seed % MAR_MARK_POOL.length] ?? "prism";
};

const resolveAgentColor = (agent: MultiAgentIdentity): string => {
  if (agent.color) return agent.color;
  const seed = marHashSeed(agent.id ?? agent.name);
  return MAR_COLOR_POOL[seed % MAR_COLOR_POOL.length] ?? "var(--ui-palette-blue)";
};

const clampRunHeight = (height?: number): number => {
  if (typeof height !== "number" || !Number.isFinite(height)) return MAR_DEFAULT_HEIGHT;
  return Math.max(MAR_MIN_HEIGHT, Math.round(height));
};

const resolveSubagentState = (
  subState: MultiAgentSubagentState,
  runState: MultiAgentRunState,
): MultiAgentSubagentState => {
  if (runState === "stopped" && (subState === "working" || subState === "queued")) {
    return "stopped";
  }
  return subState;
};

const countGroupSubagents = (
  group: MultiAgentRunGroup,
  runState: MultiAgentRunState,
): { workingCount: number; allDone: boolean } => {
  let workingCount = 0;
  let doneCount = 0;
  for (const sub of group.subagents) {
    const eff = resolveSubagentState(sub.state, runState);
    if (eff === "working") workingCount += 1;
    if (eff === "done") doneCount += 1;
  }
  return {
    workingCount,
    allDone: group.subagents.length > 0 && doneCount === group.subagents.length,
  };
};

const inferRunState = (
  runs: readonly MultiAgentRunGroup[],
  explicitState?: MultiAgentRunState,
): MultiAgentRunState => {
  if (explicitState) return explicitState;
  if (runs.length === 0) return "running";
  let hasActive = false;
  let hasStopped = false;
  for (const group of runs) {
    for (const sub of group.subagents) {
      if (sub.state === "working" || sub.state === "queued") hasActive = true;
      if (sub.state === "stopped") hasStopped = true;
    }
  }
  if (hasActive) return "running";
  return hasStopped ? "stopped" : "done";
};

const resolvePillInfo = (
  runState: MultiAgentRunState,
  leadCount: number,
  workingCount: number,
  labels: MultiAgentRunLabels,
): Pick<MultiAgentRunMetrics, "pillState" | "pillLabel"> => {
  if (runState === "stopped") return { pillState: "stopped", pillLabel: labels.stopped };
  if (runState === "done") return { pillState: "done", pillLabel: labels.done };
  if (leadCount === 0) return { pillState: "planning", pillLabel: labels.planning };
  const activeCount = workingCount > 0 ? workingCount : leadCount;
  return { pillState: "running", pillLabel: labels.runningCount(activeCount) };
};

const computeRunMetrics = (
  data: MultiAgentRunData,
  labels: MultiAgentRunLabels,
): MultiAgentRunMetrics => {
  const leadCount = data.runs.length;
  const runState = inferRunState(data.runs, data.state);
  let subagentCount = 0;
  let workingCount = 0;

  for (const group of data.runs) {
    subagentCount += group.subagents.length;
    workingCount += countGroupSubagents(group, runState).workingCount;
  }

  const pill = resolvePillInfo(runState, leadCount, workingCount, labels);
  return {
    leadCount,
    subagentCount,
    workingCount: runState === "running" ? workingCount : 0,
    runState,
    ...pill,
  };
};

interface MultiAgentRunDirectInputs {
  goal?: string;
  runs?: readonly MultiAgentRunGroup[];
  state?: MultiAgentRunState;
  elapsed?: string;
  stats?: readonly MultiAgentRunStat[];
}

const EMPTY_RUN_DATA: MultiAgentRunData = { goal: "", runs: [] };

const hasDirectRunInput = (direct: MultiAgentRunDirectInputs): boolean =>
  Object.values(direct).some((value) => value !== undefined);

const resolveMultiAgentRunData = (
  direct: MultiAgentRunDirectInputs,
  adapted: MultiAgentRunData | undefined,
): MultiAgentRunData | undefined => {
  if (!adapted && !hasDirectRunInput(direct)) return undefined;
  const base = adapted ?? EMPTY_RUN_DATA;
  return {
    goal: direct.goal ?? base.goal,
    runs: direct.runs ?? base.runs,
    state: direct.state ?? base.state,
    elapsed: direct.elapsed ?? base.elapsed,
    stats: direct.stats ?? base.stats,
  };
};

const buildFooterStats = (
  data: MultiAgentRunData,
  labels: MultiAgentRunLabels,
): readonly MultiAgentRunStat[] => {
  const list: MultiAgentRunStat[] = [];
  if (data.elapsed !== undefined && data.elapsed.trim().length > 0) {
    list.push({
      id: "elapsed",
      label: labels.elapsedLabel,
      value: data.elapsed.trim(),
      icon: "clock",
    });
  }
  if (data.stats) {
    for (const item of data.stats) {
      list.push(item);
    }
  }
  return list;
};

const omitMultiAgentRunProps = (props: MultiAgentRunProps<unknown>): ComponentProps<"div"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    goal: _g,
    runs: _rn,
    state: _s,
    elapsed: _el,
    stats: _sts,
    surface: _sf,
    height: _h,
    onStop: _ost,
    onRestart: _ors,
    labels: _lbs,
    className: _cn,
    ...rest
  } = props;
  return rest;
};
const BADGE_GLYPH_RENDERERS: Record<MultiAgentBadgeMark, (color: string) => ReactNode> = {
  prism: (color) => (
    <path d="M8 2.5L13 11.5H3L8 2.5Z" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
  ),
  grid: (color) => (
    <>
      <rect x="3.2" y="3.2" width="3.8" height="3.8" rx="0.9" fill={color} />
      <rect x="9" y="3.2" width="3.8" height="3.8" rx="0.9" fill={color} fillOpacity="0.45" />
      <rect x="3.2" y="9" width="3.8" height="3.8" rx="0.9" fill={color} fillOpacity="0.45" />
      <rect x="9" y="9" width="3.8" height="3.8" rx="0.9" fill={color} />
    </>
  ),
  orbit: (color) => (
    <>
      <circle cx="8" cy="8" r="2.2" fill={color} />
      <ellipse
        cx="8"
        cy="8"
        rx="5.5"
        ry="2.6"
        transform="rotate(-32 8 8)"
        stroke={color}
        strokeWidth="1.35"
      />
    </>
  ),
  spark: (color) => (
    <path d="M8 2.4L9.5 6.5L13.6 8L9.5 9.5L8 13.6L6.5 9.5L2.4 8L6.5 6.5L8 2.4Z" fill={color} />
  ),
  compass: (color) => (
    <>
      <circle cx="8" cy="8" r="5.2" stroke={color} strokeWidth="1.4" />
      <path d="M10.4 5.6L9 9L5.6 10.4L7 7L10.4 5.6Z" fill={color} />
    </>
  ),
  hex: (color) => (
    <path
      d="M8 2.6L12.6 5.3V10.7L8 13.4L3.4 10.7V5.3L8 2.6Z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  ),
  layers: (color) => (
    <>
      <path d="M3 6.2L8 3.6L13 6.2L8 8.8L3 6.2Z" fill={color} />
      <path d="M3.5 9.8L8 12.2L12.5 9.8" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  pulse: (color) => (
    <path
      d="M2.5 8H5.1L6.7 4.4L9.3 11.6L10.9 8H13.5"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
};

function AgentBadgeAvatar({
  agent,
  size,
  muted = false,
}: {
  agent: MultiAgentIdentity;
  size: "lead" | "sub";
  muted?: boolean;
}) {
  const mark = resolveAgentMark(agent);
  const color = resolveAgentColor(agent);
  const iconPx = size === "lead" ? 13 : 11;
  const cls = size === "lead" ? MAR_CLS.leadAvatar : MAR_CLS.subAvatar;

  return (
    <span
      data-slot={size === "lead" ? "mar-lead-avatar" : "mar-sub-avatar"}
      aria-hidden="true"
      className={muted ? `${cls} opacity-50` : cls}
    >
      <svg width={iconPx} height={iconPx} viewBox="0 0 16 16" fill="none">
        {BADGE_GLYPH_RENDERERS[mark](color)}
      </svg>
    </span>
  );
}

function RunSpinnerIcon({ size = 12, tone = "info" }: { size?: number; tone?: "info" | "muted" }) {
  const stroke = tone === "info" ? "var(--ui-info)" : "var(--ui-muted-foreground)";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="8" cy="8" r="6" stroke={stroke} strokeOpacity="0.22" strokeWidth="1.7" />
      <path
        data-slot="mar-spinner"
        d="M8 2A6 6 0 0 1 14 8"
        stroke={stroke}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function StatusStaticSvg({ slot, children }: { slot: string; children: ReactNode }) {
  return (
    <svg
      data-slot={slot}
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      {children}
    </svg>
  );
}

function SubagentStatusIcon({ state }: { state: MultiAgentSubagentState }) {
  if (state === "working") {
    return (
      <span
        data-slot="mar-status-working"
        className="inline-flex size-4 shrink-0 items-center justify-center"
        aria-hidden="true"
      >
        <RunSpinnerIcon size={15} tone="info" />
      </span>
    );
  }
  if (state === "queued") {
    return (
      <StatusStaticSvg slot="mar-status-queued">
        <circle
          cx="8"
          cy="8"
          r="5.75"
          stroke="var(--ui-border-strong)"
          strokeWidth="1.4"
          strokeDasharray="2.4 2.4"
          strokeLinecap="round"
        />
      </StatusStaticSvg>
    );
  }
  if (state === "stopped") {
    return (
      <StatusStaticSvg slot="mar-status-stopped">
        <circle cx="8" cy="8" r="7.5" fill="var(--ui-secondary)" />
        <rect x="5.4" y="5.4" width="5.2" height="5.2" rx="1.2" fill="var(--ui-muted-foreground)" />
      </StatusStaticSvg>
    );
  }
  return (
    <StatusStaticSvg slot="mar-status-done">
      <circle cx="8" cy="8" r="7.5" fill="var(--ui-secondary)" />
      <path
        d="M5.1 8.2L7.1 10.2L11 6.1"
        stroke="var(--ui-muted-foreground)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </StatusStaticSvg>
  );
}

const STAT_ICON_MAP = {
  clock: Clock3,
  check: CheckCircle2,
  tokens: Coins,
  layers: Layers,
  activity: Activity,
} as const;

function RunStatGlyph({ icon }: { icon?: MultiAgentStatIcon }) {
  const Icon = icon ? STAT_ICON_MAP[icon] : Activity;
  return <Icon size={11} strokeWidth={1.9} aria-hidden="true" className="shrink-0" />;
}
function MultiAgentSubRow({
  subagent,
  isFirst,
  isLast,
  ctx,
}: {
  subagent: MultiAgentSubagent;
  isFirst: boolean;
  isLast: boolean;
  ctx: MultiAgentRunContext;
}) {
  const state = resolveSubagentState(subagent.state, ctx.runState);
  const working = state === "working";

  return (
    <li data-slot="mar-sub-row" data-state={state} className={MAR_CLS.subRow}>
      <span aria-hidden="true" className={isFirst ? MAR_CLS.treeFirstCorner : MAR_CLS.treeCorner} />
      {!isLast ? <span aria-hidden="true" className={MAR_CLS.treeStem} /> : null}
      <AgentBadgeAvatar agent={subagent.agent} size="sub" muted={state === "queued"} />
      <span className={MAR_CLS.subName}>{subagent.agent.name}</span>
      <span data-slot={working ? "mar-shimmer" : "mar-sub-task"} className={MAR_CLS.subTask}>
        {subagent.task}
      </span>
      <SubagentStatusIcon state={state} />
    </li>
  );
}

function GroupResultSubtitle({
  result,
  reducedMotion,
}: {
  result: string;
  reducedMotion: boolean;
}) {
  const transition = { duration: reducedMotion ? 0 : MAR_SWAP_DURATION, ease: MAR_EASE };
  return (
    <motion.span
      key="result"
      data-slot="mar-group-result"
      initial={reducedMotion ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -3 }}
      transition={transition}
      className={MAR_CLS.groupSubText}
    >
      {result}
    </motion.span>
  );
}

function GroupProgressSubtitle({
  group,
  workingCount,
  ctx,
}: {
  group: MultiAgentRunGroup;
  workingCount: number;
  ctx: MultiAgentRunContext;
}) {
  const transition = { duration: ctx.reducedMotion ? 0 : MAR_SWAP_DURATION, ease: MAR_EASE };
  return (
    <motion.span
      key="progress"
      data-slot="mar-group-lead"
      initial={ctx.reducedMotion ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      exit={ctx.reducedMotion ? undefined : { opacity: 0, y: -3 }}
      transition={transition}
      className="flex min-w-0 items-center gap-1.5"
    >
      <span className={MAR_CLS.groupSubText}>
        {ctx.labels.leadSubagents(group.lead.name, group.subagents.length)}
      </span>
      {workingCount > 0 ? (
        <span data-slot="mar-group-active-pill" className={MAR_CLS.groupInlinePill}>
          {ctx.labels.runningCount(workingCount)}
        </span>
      ) : null}
    </motion.span>
  );
}

function GroupSubagentPanel({
  panelId,
  subagents,
  ctx,
}: {
  panelId: string;
  subagents: readonly MultiAgentSubagent[];
  ctx: MultiAgentRunContext;
}) {
  const transition = { duration: ctx.reducedMotion ? 0 : MAR_COLLAPSE_DURATION, ease: MAR_EASE };
  return (
    <motion.div
      id={panelId}
      key="sublist"
      initial={ctx.reducedMotion ? false : { height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={ctx.reducedMotion ? undefined : { height: 0, opacity: 0 }}
      transition={transition}
      className="overflow-hidden"
    >
      <ul className={MAR_CLS.subList}>
        {subagents.map((sub, idx) => (
          <MultiAgentSubRow
            key={sub.id}
            subagent={sub}
            isFirst={idx === 0}
            isLast={idx === subagents.length - 1}
            ctx={ctx}
          />
        ))}
      </ul>
    </motion.div>
  );
}

interface MultiAgentGroupSectionProps {
  group: MultiAgentRunGroup;
  panelId: string;
  expanded: boolean;
  ctx: MultiAgentRunContext;
  onToggle: (groupId: string) => void;
}

function GroupHeaderButton({
  group,
  panelId,
  expanded,
  workingCount,
  showResult,
  ctx,
  onToggle,
}: {
  group: MultiAgentRunGroup;
  panelId: string;
  expanded: boolean;
  workingCount: number;
  showResult: boolean;
  ctx: MultiAgentRunContext;
  onToggle: (groupId: string) => void;
}) {
  return (
    <button
      type="button"
      data-slot="mar-group-trigger"
      aria-expanded={expanded}
      aria-controls={panelId}
      aria-label={ctx.labels.toggleGroup(group.title, expanded)}
      onClick={() => onToggle(group.id)}
      className={MAR_CLS.groupTrigger}
    >
      <AgentBadgeAvatar agent={group.lead} size="lead" />
      <span className={MAR_CLS.groupMeta}>
        <span className={MAR_CLS.groupTitle}>{group.title}</span>
        <span className={MAR_CLS.groupSubRow}>
          <AnimatePresence mode="wait" initial={false}>
            {showResult && group.result ? (
              <GroupResultSubtitle result={group.result} reducedMotion={ctx.reducedMotion} />
            ) : (
              <GroupProgressSubtitle group={group} workingCount={workingCount} ctx={ctx} />
            )}
          </AnimatePresence>
        </span>
      </span>
      <ChevronDown
        size={14}
        strokeWidth={2}
        aria-hidden="true"
        className={expanded ? MAR_CLS.chevron : `${MAR_CLS.chevron} -rotate-90`}
      />
    </button>
  );
}

function MultiAgentGroupSection({
  group,
  panelId,
  expanded,
  ctx,
  onToggle,
}: MultiAgentGroupSectionProps) {
  const { workingCount, allDone } = countGroupSubagents(group, ctx.runState);
  const showResult = allDone && Boolean(group.result);

  return (
    <li
      data-slot="mar-group"
      data-expanded={expanded ? "true" : "false"}
      className={MAR_CLS.groupItem}
    >
      <GroupHeaderButton
        group={group}
        panelId={panelId}
        expanded={expanded}
        workingCount={workingCount}
        showResult={showResult}
        ctx={ctx}
        onToggle={onToggle}
      />
      <AnimatePresence initial={false}>
        {expanded ? (
          <GroupSubagentPanel panelId={panelId} subagents={group.subagents} ctx={ctx} />
        ) : null}
      </AnimatePresence>
    </li>
  );
}

const PLANNER_IDENTITY = {
  id: "planner-lead",
  name: "总控规划",
  mark: "compass" as const,
  color: "var(--ui-muted-foreground)",
};

function MultiAgentPlanningRow({ ctx }: { ctx: MultiAgentRunContext }) {
  const stopped = ctx.runState === "stopped";
  return (
    <div data-slot="mar-planning-row" className={MAR_CLS.planningRow}>
      <AgentBadgeAvatar agent={PLANNER_IDENTITY} size="lead" muted={stopped} />
      <div className={MAR_CLS.groupMeta}>
        <span
          data-slot={stopped ? "mar-planning-stopped" : "mar-shimmer"}
          className={MAR_CLS.groupTitle}
        >
          {stopped ? ctx.labels.stopped : ctx.labels.planning}
        </span>
        <span className={MAR_CLS.groupSubText}>
          {stopped ? ctx.labels.emptyAgentsSummary : ctx.labels.planningDetail}
        </span>
      </div>
      {stopped ? <SubagentStatusIcon state="stopped" /> : <RunSpinnerIcon size={15} tone="muted" />}
    </div>
  );
}
interface ScrollChromeState {
  canScrollUp: boolean;
  canScrollDown: boolean;
  autoFollow: boolean;
}

const INITIAL_SCROLL_STATE: ScrollChromeState = {
  canScrollUp: false,
  canScrollDown: false,
  autoFollow: true,
};

function measureScroll(el: HTMLDivElement): { up: boolean; down: boolean } {
  const up = el.scrollTop > 2;
  const down = el.scrollHeight - el.scrollTop - el.clientHeight > MAR_BOTTOM_TOLERANCE;
  return { up, down };
}

function scrollElementToBottom(el: HTMLDivElement, smooth: boolean) {
  if (typeof el.scrollTo === "function") {
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
    return;
  }
  el.scrollTop = el.scrollHeight;
}

function useAutoFollowScroll(contentKey: string, reducedMotion: boolean) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const autoFollowRef = useRef(true);
  const prevKeyRef = useRef("");
  const [chrome, setChrome] = useState<ScrollChromeState>(INITIAL_SCROLL_STATE);

  const syncFromElement = useCallback((updateFollow: boolean) => {
    const el = scrollRef.current;
    if (!el) return;
    const { up, down } = measureScroll(el);
    const nextFollow = updateFollow ? !down : autoFollowRef.current;
    autoFollowRef.current = nextFollow;
    setChrome((prev) =>
      prev.canScrollUp === up && prev.canScrollDown === down && prev.autoFollow === nextFollow
        ? prev
        : { canScrollUp: up, canScrollDown: down, autoFollow: nextFollow },
    );
  }, []);

  const handleScroll = useCallback(() => syncFromElement(true), [syncFromElement]);

  const jumpToLatest = useCallback(() => {
    const el = scrollRef.current;
    autoFollowRef.current = true;
    if (el) scrollElementToBottom(el, !reducedMotion);
    setChrome((prev) => ({ ...prev, autoFollow: true, canScrollDown: false }));
  }, [reducedMotion]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (prevKeyRef.current !== contentKey) {
      prevKeyRef.current = contentKey;
      if (autoFollowRef.current) scrollElementToBottom(el, false);
    }
    const frameId = window.requestAnimationFrame(() => syncFromElement(false));
    return () => window.cancelAnimationFrame(frameId);
  }, [contentKey, syncFromElement]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => syncFromElement(false));
    observer.observe(el);
    return () => observer.disconnect();
  }, [syncFromElement]);

  return { scrollRef, chrome, handleScroll, jumpToLatest };
}

function RunHeader({
  goal,
  metrics,
  labels,
}: {
  goal: string;
  metrics: MultiAgentRunMetrics;
  labels: MultiAgentRunLabels;
}) {
  const summary =
    metrics.leadCount === 0
      ? labels.emptyAgentsSummary
      : labels.agentsSummary(metrics.leadCount, metrics.subagentCount);
  const isRunning = metrics.pillState === "running";
  const isPlanning = metrics.pillState === "planning";

  return (
    <header data-slot="mar-header" className={MAR_CLS.header}>
      <div className={MAR_CLS.headerTitleWrap}>
        <h3 className={MAR_CLS.headerTitle}>{goal}</h3>
        <p data-slot="mar-summary" className={MAR_CLS.headerSummary}>
          {summary}
        </p>
      </div>
      <output
        data-slot="mar-pill"
        data-pill-state={metrics.pillState}
        className={marPillClass(isRunning)}
      >
        {isRunning ? <RunSpinnerIcon size={12} tone="info" /> : null}
        {isPlanning ? <RunSpinnerIcon size={12} tone="muted" /> : null}
        <span>{metrics.pillLabel}</span>
      </output>
    </header>
  );
}

function RunScrollOverlays({
  canScrollUp,
  canScrollDown,
  showJump,
  reducedMotion,
  jumpLabel,
  onJump,
}: {
  canScrollUp: boolean;
  canScrollDown: boolean;
  showJump: boolean;
  reducedMotion: boolean;
  jumpLabel: string;
  onJump: () => void;
}) {
  const transition = { duration: reducedMotion ? 0 : 0.16, ease: MAR_EASE };
  return (
    <>
      <div
        data-slot="mar-fade"
        data-edge="top"
        aria-hidden="true"
        className={marFadeClass("top", canScrollUp)}
      />
      <div
        data-slot="mar-fade"
        data-edge="bottom"
        aria-hidden="true"
        className={marFadeClass("bottom", canScrollDown)}
      />
      <AnimatePresence>
        {showJump ? (
          <motion.button
            type="button"
            data-slot="mar-jump-btn"
            aria-label={jumpLabel}
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 6 }}
            transition={transition}
            onClick={onJump}
            className={MAR_CLS.jumpBtn}
          >
            <ArrowDown size={14} strokeWidth={2.1} aria-hidden="true" />
          </motion.button>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function RunFooter({
  stats,
  isRunning,
  labels,
  onStop,
  onRestart,
}: {
  stats: readonly MultiAgentRunStat[];
  isRunning: boolean;
  labels: MultiAgentRunLabels;
  onStop?: () => void;
  onRestart?: () => void;
}) {
  return (
    <footer data-slot="mar-footer" className={MAR_CLS.footer}>
      <dl data-slot="mar-stats" className={MAR_CLS.statsList}>
        {stats.map((item, idx) => (
          <div key={item.id ?? `${item.label}-${idx}`} className={MAR_CLS.statCell}>
            <dt className={MAR_CLS.statTerm}>
              <RunStatGlyph icon={item.icon} />
              <span>{item.label}</span>
            </dt>
            <dd className={MAR_CLS.statValue}>{item.value}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        data-slot="mar-action-btn"
        onClick={isRunning ? onStop : onRestart}
        className={MAR_CLS.actionBtn}
      >
        {isRunning ? labels.stop : labels.restart}
      </button>
    </footer>
  );
}
function useCollapsedGroups() {
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set());
  const toggleGroup = useCallback((groupId: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  }, []);
  return { collapsed, toggleGroup };
}

function useMultiAgentRunModel<TSource>(props: MultiAgentRunProps<TSource>) {
  const reducedMotion = Boolean(useReducedMotion());
  const surface = props.surface ?? "clean";
  const height = clampRunHeight(props.height);
  const adapted = useAdaptedData<MultiAgentRunData, TSource>(props);
  const { goal, runs, state, elapsed, stats } = props;
  const resolved = resolveMultiAgentRunData({ goal, runs, state, elapsed, stats }, adapted);
  const status = resolveDataStatus(props.status, !resolved);
  const labels = useMemo<MultiAgentRunLabels>(
    () => ({ ...DEFAULT_MULTI_AGENT_RUN_LABELS, ...props.labels }),
    [props.labels],
  );
  const metrics = useMemo(
    () => (resolved ? computeRunMetrics(resolved, labels) : undefined),
    [resolved, labels],
  );
  const ctx = useMemo<MultiAgentRunContext>(
    () => ({ surface, labels, reducedMotion, runState: metrics?.runState ?? "running" }),
    [surface, labels, reducedMotion, metrics?.runState],
  );
  return { surface, height, resolved, status, labels, metrics, ctx };
}

interface MultiAgentRunBodyProps {
  data: MultiAgentRunData;
  metrics: MultiAgentRunMetrics;
  height: number;
  ctx: MultiAgentRunContext;
  onStop?: () => void;
  onRestart?: () => void;
}

function RunGroupList({
  runs,
  baseId,
  collapsed,
  ctx,
  onToggle,
}: {
  runs: MultiAgentRunData["runs"];
  baseId: string;
  collapsed: ReadonlySet<string>;
  ctx: MultiAgentRunContext;
  onToggle: (groupId: string) => void;
}) {
  if (runs.length === 0) return <MultiAgentPlanningRow ctx={ctx} />;
  return (
    <ul className={MAR_CLS.groupList}>
      {runs.map((group) => (
        <MultiAgentGroupSection
          key={group.id}
          group={group}
          panelId={`${baseId}-${group.id}`}
          expanded={!collapsed.has(group.id)}
          ctx={ctx}
          onToggle={onToggle}
        />
      ))}
    </ul>
  );
}

function RunScrollRegion(p: {
  runs: MultiAgentRunData["runs"];
  contentKey: string;
  height: number;
  baseId: string;
  collapsed: ReadonlySet<string>;
  ctx: MultiAgentRunContext;
  onToggle: (groupId: string) => void;
}) {
  const { scrollRef, chrome, handleScroll, jumpToLatest } = useAutoFollowScroll(
    p.contentKey,
    p.ctx.reducedMotion,
  );
  return (
    <div data-slot="mar-scroll-wrap" className={MAR_CLS.scrollWrap}>
      <div
        ref={scrollRef}
        data-slot="mar-scroll"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 固定高度滚动容器支持键盘聚焦滚动
        tabIndex={0}
        aria-label={p.ctx.labels.listLabel}
        onScroll={handleScroll}
        style={{ height: p.height }}
        className={MAR_CLS.scrollArea}
      >
        <RunGroupList
          runs={p.runs}
          baseId={p.baseId}
          collapsed={p.collapsed}
          ctx={p.ctx}
          onToggle={p.onToggle}
        />
      </div>
      <RunScrollOverlays
        canScrollUp={chrome.canScrollUp}
        canScrollDown={chrome.canScrollDown}
        showJump={!chrome.autoFollow && chrome.canScrollDown}
        reducedMotion={p.ctx.reducedMotion}
        jumpLabel={p.ctx.labels.jumpToLatest}
        onJump={jumpToLatest}
      />
    </div>
  );
}

function MultiAgentRunBody(p: MultiAgentRunBodyProps) {
  const baseId = useId();
  const { collapsed, toggleGroup } = useCollapsedGroups();
  const contentKey = `${p.data.runs.length}:${p.metrics.subagentCount}:${p.metrics.workingCount}:${collapsed.size}`;
  const footerStats = useMemo(() => buildFooterStats(p.data, p.ctx.labels), [p.data, p.ctx.labels]);

  return (
    <section
      aria-label={p.ctx.labels.regionLabel(p.data.goal)}
      className={marCardClass(p.ctx.surface)}
    >
      <RunHeader goal={p.data.goal} metrics={p.metrics} labels={p.ctx.labels} />
      <RunScrollRegion
        runs={p.data.runs}
        contentKey={contentKey}
        height={p.height}
        baseId={baseId}
        collapsed={collapsed}
        ctx={p.ctx}
        onToggle={toggleGroup}
      />
      <RunFooter
        stats={footerStats}
        isRunning={p.metrics.runState === "running"}
        labels={p.ctx.labels}
        onStop={p.onStop}
        onRestart={p.onRestart}
      />
    </section>
  );
}

export function MultiAgentRun<TSource = MultiAgentRunData>(props: MultiAgentRunProps<TSource>) {
  const model = useMultiAgentRunModel(props);

  return (
    <div
      data-slot="multi-agent-run"
      data-surface={model.surface}
      data-status={model.status}
      data-run-state={model.metrics?.runState}
      aria-busy={model.status === "loading" || undefined}
      className={marRootClass(props.className)}
      {...omitMultiAgentRunProps(props as MultiAgentRunProps<unknown>)}
    >
      <style>{MULTI_AGENT_RUN_CSS}</style>
      <DataState
        status={model.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={model.labels}
        skeletonRows={4}
        className={marStateWrapClass(model.surface)}
      >
        {model.resolved && model.metrics ? (
          <MultiAgentRunBody
            data={model.resolved}
            metrics={model.metrics}
            height={model.height}
            ctx={model.ctx}
            onStop={props.onStop}
            onRestart={props.onRestart}
          />
        ) : null}
      </DataState>
    </div>
  );
}
