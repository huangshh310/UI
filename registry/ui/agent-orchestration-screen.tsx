// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentOrchestrationScreen：多智能体树状编排画布与追踪工作台。
 * 包含顶部运行摘要与暂停/恢复控制、中央交互式树状画布（SVG 曲线连线与任务流动方向）、
 * 右侧智能体检查器（子任务清单、上下文占用与成本统计）与底部按时间排序的调用轨迹清单。
 */

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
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
import { cva } from "class-variance-authority";
import {
  Activity,
  AlertTriangle,
  Bot,
  CheckCircle2,
  Clock,
  Coins,
  Cpu,
  GitBranch,
  ListChecks,
  Loader2,
  Pause,
  Play,
} from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useId, useMemo, useState } from "react";

export const agentOrchestrationRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      embedded: {
        false: "h-[740px] min-h-[600px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0 bg-card",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const agentOrchestrationRunBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      runState: {
        running: "bg-info/12 text-info",
        paused: "bg-warning/14 text-warning",
        completed: "bg-success/12 text-success",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { runState: "running" },
  },
);

export const agentOrchestrationStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        running: "bg-info/12 text-info",
        completed: "bg-success/12 text-success",
        waiting: "bg-secondary text-muted-foreground",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "waiting" },
  },
);

export const agentOrchestrationNodeVariants = cva(
  "box-border flex h-[104px] w-[224px] cursor-pointer appearance-none flex-col justify-between rounded-xl border-0 bg-card p-2.5 text-left shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.03)] transition-shadow duration-(--ui-duration-fast) outline-none hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_2px_6px_rgba(0,0,0,0.05)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "",
        true: "ring-1 ring-signal",
      },
      status: {
        running: "ring-1 ring-signal/45",
        completed: "",
        waiting: "",
        failed: "ring-1 ring-destructive/60",
      },
    },
    compoundVariants: [
      {
        selected: true,
        status: "running",
        class: "ring-1 ring-signal",
      },
      {
        selected: true,
        status: "failed",
        class: "ring-1 ring-signal",
      },
    ],
    defaultVariants: { selected: false, status: "waiting" },
  },
);

export const agentOrchestrationTraceItemVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-3 border-0 border-b border-border/50 bg-card px-4 py-1.5 text-left text-xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "",
        true: "bg-signal/[0.04] ring-1 ring-inset ring-signal/35",
      },
      status: {
        running: "",
        completed: "",
        waiting: "",
        failed: "bg-destructive/[0.03]",
      },
    },
    defaultVariants: { selected: false, status: "completed" },
  },
);

export const agentOrchestrationContextBarVariants = cva(
  "h-full rounded-full transition-all duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      level: {
        normal: "bg-signal",
        warning: "bg-warning",
        critical: "bg-destructive",
      },
    },
    defaultVariants: { level: "normal" },
  },
);

export const orchestrationTraceBarVariants = cva(
  "h-full rounded-full transition-all duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      status: {
        running: "bg-signal",
        completed: "bg-success",
        waiting: "bg-muted-foreground/45",
        failed: "bg-destructive",
      },
    },
    defaultVariants: { status: "completed" },
  },
);

export const orchestrationDrawerTabVariants = cva(
  "box-border inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center rounded-md border-0 px-2 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-secondary text-foreground",
        false: "bg-transparent text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const orchestrationPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const orchestrationSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const orchestrationScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
/** 智能体节点、子任务与调用轨迹的执行状态 */
export type AgentOrchestrationStatus = "running" | "completed" | "waiting" | "failed";

/** 整体编排运行态 */
export type AgentOrchestrationRunState = "running" | "paused" | "completed" | "failed";

/** 单个智能体内部的子任务项 */
export interface AgentOrchestrationSubtask {
  id: string;
  title: string;
  status: AgentOrchestrationStatus;
  durationMs?: number;
}

/** 树状编排画布中的智能体节点 */
export interface AgentOrchestrationAgent {
  id: string;
  parentId?: string;
  name: string;
  role: string;
  model: string;
  status: AgentOrchestrationStatus;
  currentTask?: string;
  subtasks: readonly AgentOrchestrationSubtask[];
  contextUsedTokens: number;
  contextLimitTokens: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  latencyMs?: number;
  x?: number;
  y?: number;
}

/** 任务流动有向连线 */
export interface AgentOrchestrationEdge {
  id: string;
  sourceId: string;
  targetId: string;
  label?: string;
}

/** 底部按时间顺序排列的调用轨迹 */
export interface AgentOrchestrationTrace {
  id: string;
  agentId: string;
  agentName: string;
  action: string;
  timestamp: string;
  durationMs: number;
  status: AgentOrchestrationStatus;
  tokensUsed?: number;
  costUsd?: number;
  summary?: string;
}

/** AgentOrchestrationScreen 数据模型 */
export interface AgentOrchestrationData {
  runId?: string;
  title: string;
  subtitle?: string;
  runState: AgentOrchestrationRunState;
  elapsedMs?: number;
  agents: readonly AgentOrchestrationAgent[];
  edges?: readonly AgentOrchestrationEdge[];
  traces: readonly AgentOrchestrationTrace[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentOrchestrationLabels extends DataStateLabels {
  canvasRegionLabel: string;
  inspectorRegionLabel: string;
  tracesRegionLabel: string;
  pauseRun: string;
  resumeRun: string;
  runStateRunning: string;
  runStatePaused: string;
  runStateCompleted: string;
  runStateFailed: string;
  statusRunning: string;
  statusCompleted: string;
  statusWaiting: string;
  statusFailed: string;
  agentsSummary: (active: string, total: string) => string;
  tracesSummary: (count: string) => string;
  costSummary: (cost: string) => string;
  durationLabel: (ms: string) => string;
  subtasksRatio: (completed: string, total: string) => string;
  inspectorTitle: string;
  inspectorEmptyHint: string;
  subtasksHeading: string;
  contextHeading: string;
  contextUsageSummary: (used: string, limit: string, percent: string) => string;
  costHeading: string;
  costTotalLabel: string;
  inputTokensLabel: string;
  outputTokensLabel: string;
  latencyLabel: string;
  tracesHeading: string;
  tracesEmptyHint: string;
  selectedTraceHeading: string;
}

export interface AgentOrchestrationScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控运行暂停状态 */
  paused?: boolean;
  /** 非受控初始暂停状态 */
  defaultPaused?: boolean;
  /** 点击暂停/恢复控制按钮时触发，传出切换后的暂停状态 */
  onToggleRun?: (paused: boolean) => void;
  /** 受控当前选中的智能体节点 ID */
  selectedAgentId?: string;
  /** 非受控初始选中的智能体节点 ID */
  defaultSelectedAgentId?: string;
  /** 点击选中智能体节点时触发 */
  onSelectAgent?: (agentId: string) => void;
  /** 受控当前选中的调用轨迹 ID */
  selectedTraceId?: string;
  /** 非受控初始选中的调用轨迹 ID */
  defaultSelectedTraceId?: string;
  /** 点击选中调用轨迹条目时触发 */
  onSelectTrace?: (trace: AgentOrchestrationTrace) => void;
  /** 自定义数值与耗时格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentOrchestrationLabels>;
}

export type AgentOrchestrationScreenProps<TSource = AgentOrchestrationData> =
  AgentOrchestrationScreenBaseProps & DataSourceProps<AgentOrchestrationData, TSource>;
const ORCHESTRATION_NODE_WIDTH = 224;
const ORCHESTRATION_NODE_HEIGHT = 104;

export const DEFAULT_AGENT_ORCHESTRATION_LABELS: AgentOrchestrationLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  canvasRegionLabel: "多智能体树状编排画布",
  inspectorRegionLabel: "智能体详情检查器",
  tracesRegionLabel: "调用轨迹清单",
  pauseRun: "暂停编排",
  resumeRun: "恢复运行",
  runStateRunning: "运行中",
  runStatePaused: "已暂停",
  runStateCompleted: "已完成",
  runStateFailed: "运行异常",
  statusRunning: "运行中",
  statusCompleted: "已完成",
  statusWaiting: "等待中",
  statusFailed: "失败",
  agentsSummary: (active, total) => `${active}/${total} 智能体活跃`,
  tracesSummary: (count) => `${count} 次调用`,
  costSummary: (cost) => `成本 ${cost}`,
  durationLabel: (ms) => `${ms} ms`,
  subtasksRatio: (completed, total) => `${completed}/${total} 子任务`,
  inspectorTitle: "智能体检查器",
  inspectorEmptyHint: "请在画布中选择一个智能体节点查看明细",
  subtasksHeading: "子任务清单",
  contextHeading: "上下文窗口占用",
  contextUsageSummary: (used, limit, percent) => `${used} / ${limit} tokens (${percent}%)`,
  costHeading: "成本与 Token 统计",
  costTotalLabel: "预估费用",
  inputTokensLabel: "输入 Tokens",
  outputTokensLabel: "输出 Tokens",
  latencyLabel: "平均耗时",
  tracesHeading: "调用轨迹",
  tracesEmptyHint: "暂无调用轨迹记录",
  selectedTraceHeading: "当前选中调用",
};

const formatOrchestrationNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const formatOrchestrationUsd = (costUsd: number): string => `$${costUsd.toFixed(4)}`;

const isAgentOrchestrationDataEmpty = (data?: AgentOrchestrationData): boolean => {
  if (!data) return true;
  return data.agents.length === 0;
};

const getOrchestrationStatusLabel = (
  status: AgentOrchestrationStatus,
  labels: AgentOrchestrationLabels,
): string => {
  const map: Record<AgentOrchestrationStatus, string> = {
    running: labels.statusRunning,
    completed: labels.statusCompleted,
    waiting: labels.statusWaiting,
    failed: labels.statusFailed,
  };
  return map[status];
};

const getOrchestrationRunStateLabel = (
  runState: AgentOrchestrationRunState,
  labels: AgentOrchestrationLabels,
): string => {
  const map: Record<AgentOrchestrationRunState, string> = {
    running: labels.runStateRunning,
    paused: labels.runStatePaused,
    completed: labels.runStateCompleted,
    failed: labels.runStateFailed,
  };
  return map[runState];
};

interface PositionedOrchestrationAgent {
  agent: AgentOrchestrationAgent;
  x: number;
  y: number;
}

const computeAgentDepth = (
  agent: AgentOrchestrationAgent,
  byId: ReadonlyMap<string, AgentOrchestrationAgent>,
): number => {
  let depth = 0;
  let current = agent.parentId;
  const seen = new Set<string>([agent.id]);
  while (current && !seen.has(current)) {
    seen.add(current);
    depth += 1;
    current = byId.get(current)?.parentId;
  }
  return depth;
};

const layoutOrchestrationAgents = (
  agents: readonly AgentOrchestrationAgent[],
): readonly PositionedOrchestrationAgent[] => {
  const byId = new Map(agents.map((item) => [item.id, item]));
  const levels = new Map<number, AgentOrchestrationAgent[]>();
  for (const agent of agents) {
    const depth = computeAgentDepth(agent, byId);
    const row = levels.get(depth) ?? [];
    row.push(agent);
    levels.set(depth, row);
  }

  let maxCols = 1;
  for (const row of levels.values()) maxCols = Math.max(maxCols, row.length);
  const canvasSpan = Math.max(760, maxCols * (ORCHESTRATION_NODE_WIDTH + 48) + 48);

  const positioned: PositionedOrchestrationAgent[] = [];
  for (const [depth, row] of levels.entries()) {
    const rowWidth = row.length * ORCHESTRATION_NODE_WIDTH + (row.length - 1) * 44;
    const startX = Math.max(32, Math.round((canvasSpan - rowWidth) / 2));
    const autoY = 32 + depth * (ORCHESTRATION_NODE_HEIGHT + 76);
    row.forEach((agent, index) => {
      const autoX = startX + index * (ORCHESTRATION_NODE_WIDTH + 44);
      positioned.push({
        agent,
        x: agent.x ?? autoX,
        y: agent.y ?? autoY,
      });
    });
  }
  return positioned;
};

const resolveOrchestrationEdges = (
  agents: readonly AgentOrchestrationAgent[],
  explicitEdges?: readonly AgentOrchestrationEdge[],
): readonly AgentOrchestrationEdge[] => {
  const existingKeys = new Set<string>();
  const result: AgentOrchestrationEdge[] = [];
  for (const edge of explicitEdges ?? []) {
    existingKeys.add(`${edge.sourceId}->${edge.targetId}`);
    result.push(edge);
  }
  for (const agent of agents) {
    if (!agent.parentId) continue;
    const key = `${agent.parentId}->${agent.id}`;
    if (existingKeys.has(key)) continue;
    existingKeys.add(key);
    result.push({
      id: `auto-edge-${agent.parentId}-${agent.id}`,
      sourceId: agent.parentId,
      targetId: agent.id,
    });
  }
  return result;
};

interface OrchestrationCurveGeometry {
  path: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  midX: number;
  midY: number;
  arrowPoints: string;
}

const computeOrchestrationTreeCurve = (
  source: PositionedOrchestrationAgent,
  target: PositionedOrchestrationAgent,
): OrchestrationCurveGeometry => {
  const startX = source.x + ORCHESTRATION_NODE_WIDTH / 2;
  const startY = source.y + ORCHESTRATION_NODE_HEIGHT;
  const endX = target.x + ORCHESTRATION_NODE_WIDTH / 2;
  const endY = target.y;
  const controlOffset = Math.max(36, Math.abs(endY - startY) * 0.52);
  const path = `M ${startX} ${startY} C ${startX} ${startY + controlOffset}, ${endX} ${endY - controlOffset}, ${endX} ${endY - 5}`;
  const arrowPoints = `${endX},${endY} ${endX - 5},${endY - 9} ${endX + 5},${endY - 9}`;
  return {
    path,
    startX,
    startY,
    endX,
    endY,
    midX: Math.round((startX + endX) / 2),
    midY: Math.round((startY + endY) / 2),
    arrowPoints,
  };
};

const computeOrchestrationBounds = (
  positioned: readonly PositionedOrchestrationAgent[],
): { width: number; height: number } => {
  let maxX = 760;
  let maxY = 380;
  for (const item of positioned) {
    maxX = Math.max(maxX, item.x + ORCHESTRATION_NODE_WIDTH + 56);
    maxY = Math.max(maxY, item.y + ORCHESTRATION_NODE_HEIGHT + 48);
  }
  return { width: maxX, height: maxY };
};

const computeOrchestrationSummary = (agents: readonly AgentOrchestrationAgent[]) => {
  let activeCount = 0;
  let totalCostUsd = 0;
  for (const agent of agents) {
    if (agent.status === "running") activeCount += 1;
    totalCostUsd += agent.costUsd;
  }
  return { activeCount, totalCount: agents.length, totalCostUsd };
};

const computeContextPercent = (used: number, limit: number): number => {
  if (limit <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((used / limit) * 100)));
};

const resolveContextLevel = (percent: number): "normal" | "warning" | "critical" => {
  if (percent >= 85) return "critical";
  if (percent >= 65) return "warning";
  return "normal";
};

const useOrchestrationControlledState = <T,>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

const stripAgentOrchestrationProps = (
  props: AgentOrchestrationScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    paused: _pa,
    defaultPaused: _dpa,
    onToggleRun: _otr,
    selectedAgentId: _sai,
    defaultSelectedAgentId: _dsai,
    onSelectAgent: _osa,
    selectedTraceId: _sti,
    defaultSelectedTraceId: _dsti,
    onSelectTrace: _ost,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface OrchestrationHeaderProps {
  runId?: string;
  title: string;
  subtitle?: string;
  runState: AgentOrchestrationRunState;
  paused: boolean;
  activeAgents: number;
  totalAgents: number;
  tracesCount: number;
  totalCostUsd: number;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
  onToggleRun: () => void;
}

const OrchestrationTitleBlock = (
  props: Pick<
    OrchestrationHeaderProps,
    | "runId"
    | "title"
    | "subtitle"
    | "runState"
    | "activeAgents"
    | "totalAgents"
    | "labels"
    | "formatValue"
  >,
) => (
  <div className="flex min-w-0 flex-wrap items-center gap-2">
    <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <GitBranch className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">{props.title}</h2>
    </div>
    {props.runId && (
      <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
        {props.runId}
      </span>
    )}
    <span
      data-slot="agent-orchestration-run-badge"
      className={agentOrchestrationRunBadgeVariants({ runState: props.runState })}
    >
      {getOrchestrationRunStateLabel(props.runState, props.labels)}
    </span>
    <span className="hidden truncate text-[11px] text-muted-foreground tabular-nums @[780px]:inline">
      {props.subtitle ? `${props.subtitle} · ` : ""}
      {props.labels.agentsSummary(
        formatOrchestrationNumber(props.activeAgents, props.formatValue),
        formatOrchestrationNumber(props.totalAgents, props.formatValue),
      )}
    </span>
  </div>
);

const OrchestrationControlsBlock = (
  props: Pick<
    OrchestrationHeaderProps,
    "paused" | "tracesCount" | "totalCostUsd" | "labels" | "formatValue" | "onToggleRun"
  >,
) => (
  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
    <span className="inline-flex h-7 items-center gap-1 rounded-lg bg-secondary/70 px-2 font-mono text-[11px] font-medium text-foreground tabular-nums">
      <Activity className="size-3 text-muted-foreground" aria-hidden="true" />
      {props.labels.tracesSummary(formatOrchestrationNumber(props.tracesCount, props.formatValue))}
    </span>
    <span className="inline-flex h-7 items-center gap-1 rounded-lg bg-secondary/70 px-2 font-mono text-[11px] font-medium text-foreground tabular-nums">
      <Coins className="size-3 text-muted-foreground" aria-hidden="true" />
      {props.labels.costSummary(formatOrchestrationUsd(props.totalCostUsd))}
    </span>
    <button
      type="button"
      aria-pressed={props.paused}
      data-slot="agent-orchestration-toggle-run"
      onClick={props.onToggleRun}
      className={props.paused ? orchestrationPrimaryButtonClass : orchestrationSecondaryButtonClass}
    >
      {props.paused ? (
        <Play className="size-3" aria-hidden="true" />
      ) : (
        <Pause className="size-3" aria-hidden="true" />
      )}
      {props.paused ? props.labels.resumeRun : props.labels.pauseRun}
    </button>
  </div>
);

const OrchestrationHeaderBar = (props: OrchestrationHeaderProps) => (
  <header
    data-slot="agent-orchestration-header"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <OrchestrationTitleBlock
      runId={props.runId}
      title={props.title}
      subtitle={props.subtitle}
      runState={props.runState}
      activeAgents={props.activeAgents}
      totalAgents={props.totalAgents}
      labels={props.labels}
      formatValue={props.formatValue}
    />
    <OrchestrationControlsBlock
      paused={props.paused}
      tracesCount={props.tracesCount}
      totalCostUsd={props.totalCostUsd}
      labels={props.labels}
      formatValue={props.formatValue}
      onToggleRun={props.onToggleRun}
    />
  </header>
);
interface OrchestrationCanvasPaneProps {
  regionLabel: string;
  positioned: readonly PositionedOrchestrationAgent[];
  edges: readonly AgentOrchestrationEdge[];
  selectedAgentId: string;
  paused: boolean;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
  onSelectAgent: (agentId: string) => void;
}

const resolveFlowStroke = (
  targetStatus: AgentOrchestrationStatus,
  paused: boolean,
): { stroke: string; strokeWidth: number; active: boolean } => {
  if (targetStatus === "failed") {
    return { stroke: "var(--ui-destructive)", strokeWidth: 1.75, active: true };
  }
  if (targetStatus === "running" && !paused) {
    return { stroke: "var(--ui-signal)", strokeWidth: 2, active: true };
  }
  if (targetStatus === "completed") {
    return { stroke: "var(--ui-success)", strokeWidth: 1.75, active: true };
  }
  return { stroke: "var(--ui-border-strong)", strokeWidth: 1.5, active: false };
};

const OrchestrationStatusIcon = ({
  status,
  paused,
}: {
  status: AgentOrchestrationStatus;
  paused: boolean;
}) => {
  if (status === "running") {
    return (
      <Loader2
        className={cn(
          "size-3 shrink-0",
          paused ? undefined : "animate-spin motion-reduce:animate-none",
        )}
        aria-hidden="true"
      />
    );
  }
  if (status === "completed")
    return <CheckCircle2 className="size-3 shrink-0" aria-hidden="true" />;
  if (status === "failed") return <AlertTriangle className="size-3 shrink-0" aria-hidden="true" />;
  return <Clock className="size-3 shrink-0" aria-hidden="true" />;
};

const OrchestrationTreeEdge = (p: {
  source: PositionedOrchestrationAgent;
  target: PositionedOrchestrationAgent;
  paused: boolean;
}) => {
  const curve = computeOrchestrationTreeCurve(p.source, p.target);
  const style = resolveFlowStroke(p.target.agent.status, p.paused);
  return (
    <g data-edge-active={style.active ? "true" : undefined}>
      <path
        d={curve.path}
        fill="none"
        stroke={style.stroke}
        strokeWidth={style.strokeWidth}
        strokeLinecap="round"
        strokeDasharray={p.target.agent.status === "waiting" ? "5 4" : undefined}
      />
      <circle
        cx={curve.startX}
        cy={curve.startY}
        r={3}
        fill="var(--ui-card)"
        stroke={style.stroke}
        strokeWidth={1.5}
      />
      <polygon points={curve.arrowPoints} fill={style.stroke} />
    </g>
  );
};

const OrchestrationTreeEdgesSvg = (p: {
  positioned: readonly PositionedOrchestrationAgent[];
  edges: readonly AgentOrchestrationEdge[];
  width: number;
  height: number;
  paused: boolean;
}) => {
  const byId = new Map(p.positioned.map((item) => [item.agent.id, item]));
  return (
    <svg
      width={p.width}
      height={p.height}
      aria-hidden="true"
      data-slot="agent-orchestration-edges"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {p.edges.map((edge) => {
        const source = byId.get(edge.sourceId);
        const target = byId.get(edge.targetId);
        if (!source || !target) return null;
        return (
          <OrchestrationTreeEdge key={edge.id} source={source} target={target} paused={p.paused} />
        );
      })}
    </svg>
  );
};

const OrchestrationEdgeLabels = ({
  positioned,
  edges,
}: {
  positioned: readonly PositionedOrchestrationAgent[];
  edges: readonly AgentOrchestrationEdge[];
}) => {
  const byId = new Map(positioned.map((item) => [item.agent.id, item]));
  return (
    <>
      {edges.map((edge) => {
        if (!edge.label) return null;
        const source = byId.get(edge.sourceId);
        const target = byId.get(edge.targetId);
        if (!source || !target) return null;
        const curve = computeOrchestrationTreeCurve(source, target);
        return (
          <span
            key={`${edge.id}-label`}
            style={{ left: curve.midX, top: curve.midY }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-card px-2 py-0.5 text-[10px] font-medium text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
          >
            {edge.label}
          </span>
        );
      })}
    </>
  );
};

const OrchestrationNodeHeader = ({
  agent,
  paused,
  labels,
}: {
  agent: PositionedOrchestrationAgent["agent"];
  paused: boolean;
  labels: AgentOrchestrationLabels;
}) => (
  <div className="flex w-full items-center justify-between gap-1.5">
    <span className="inline-flex min-w-0 items-center gap-1 rounded-[5px] bg-secondary/80 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
      <Bot className="size-3 shrink-0 text-info" aria-hidden="true" />
      <span className="truncate">{agent.role}</span>
    </span>
    <span className={agentOrchestrationStatusBadgeVariants({ status: agent.status })}>
      <OrchestrationStatusIcon status={agent.status} paused={paused} />
      {getOrchestrationStatusLabel(agent.status, labels)}
    </span>
  </div>
);

const formatNodeMetrics = (
  agent: PositionedOrchestrationAgent["agent"],
  labels: AgentOrchestrationLabels,
  formatValue?: (value: number) => string,
): string => {
  const cost = formatOrchestrationUsd(agent.costUsd);
  if (agent.latencyMs !== undefined) {
    return `${cost} · ${labels.durationLabel(formatOrchestrationNumber(agent.latencyMs, formatValue))}`;
  }
  const completed = agent.subtasks.filter((task) => task.status === "completed").length;
  return `${cost} · ${labels.subtasksRatio(
    formatOrchestrationNumber(completed, formatValue),
    formatOrchestrationNumber(agent.subtasks.length, formatValue),
  )}`;
};

const OrchestrationNodeCard = (p: {
  item: PositionedOrchestrationAgent;
  selected: boolean;
  paused: boolean;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
  onSelectAgent: (agentId: string) => void;
}) => {
  const { agent } = p.item;
  return (
    <button
      type="button"
      aria-pressed={p.selected}
      data-slot="agent-orchestration-node"
      data-agent-id={agent.id}
      data-status={agent.status}
      onClick={() => p.onSelectAgent(agent.id)}
      style={{ left: p.item.x, top: p.item.y }}
      className={cn(
        "absolute",
        agentOrchestrationNodeVariants({ selected: p.selected, status: agent.status }),
      )}
    >
      <OrchestrationNodeHeader agent={agent} paused={p.paused} labels={p.labels} />
      <div className="min-w-0">
        <span className="block truncate text-[12px] font-semibold text-foreground">
          {agent.name}
        </span>
        {agent.currentTask && (
          <span className="mt-0.5 block truncate text-[10.5px] text-muted-foreground">
            {agent.currentTask}
          </span>
        )}
      </div>
      <div className="flex w-full items-center justify-between gap-2 text-[10px] text-muted-foreground">
        <span className="truncate font-mono">{agent.model}</span>
        <span className="shrink-0 font-mono tabular-nums">
          {formatNodeMetrics(agent, p.labels, p.formatValue)}
        </span>
      </div>
    </button>
  );
};

const OrchestrationCanvasPane = (props: OrchestrationCanvasPaneProps) => {
  const bounds = computeOrchestrationBounds(props.positioned);
  return (
    <section
      aria-label={props.regionLabel}
      data-slot="agent-orchestration-canvas"
      className="relative flex min-h-0 flex-1 flex-col bg-background/60"
    >
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={orchestrationScrollAreaClass}
      >
        <div
          className="relative"
          style={{
            width: bounds.width,
            height: bounds.height,
            backgroundImage:
              "radial-gradient(circle, color-mix(in srgb, var(--ui-border) 85%, transparent) 1px, transparent 1px)",
            backgroundSize: "16px 16px",
          }}
        >
          <OrchestrationTreeEdgesSvg
            positioned={props.positioned}
            edges={props.edges}
            width={bounds.width}
            height={bounds.height}
            paused={props.paused}
          />
          <OrchestrationEdgeLabels positioned={props.positioned} edges={props.edges} />
          {props.positioned.map((item) => (
            <OrchestrationNodeCard
              key={item.agent.id}
              item={item}
              selected={item.agent.id === props.selectedAgentId}
              paused={props.paused}
              labels={props.labels}
              formatValue={props.formatValue}
              onSelectAgent={props.onSelectAgent}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
interface OrchestrationInspectorPaneProps {
  regionLabel: string;
  agent?: AgentOrchestrationAgent;
  selectedTrace?: AgentOrchestrationTrace;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
}

const InspectorSubtaskIcon = ({ status }: { status: AgentOrchestrationStatus }) => {
  if (status === "completed") {
    return <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "running") {
    return (
      <Loader2
        className="size-3.5 shrink-0 animate-spin text-info motion-reduce:animate-none"
        aria-hidden="true"
      />
    );
  }
  if (status === "failed") {
    return <AlertTriangle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
  }
  return <Clock className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />;
};

const InspectorContextSection = ({
  agent,
  labels,
  formatValue,
}: {
  agent: AgentOrchestrationAgent;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
}) => {
  const percent = computeContextPercent(agent.contextUsedTokens, agent.contextLimitTokens);
  const level = resolveContextLevel(percent);
  return (
    <div className="rounded-xl bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-foreground">
          <Cpu className="size-3.5 text-muted-foreground" aria-hidden="true" />
          {labels.contextHeading}
        </span>
        <span className="font-mono text-[11.5px] font-semibold text-foreground tabular-nums">
          {percent}%
        </span>
      </div>
      <progress aria-label={labels.contextHeading} value={percent} max={100} className="sr-only" />
      <div
        aria-hidden="true"
        className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary"
      >
        <div
          style={{ width: `${percent}%` }}
          className={agentOrchestrationContextBarVariants({ level })}
        />
      </div>
      <p className="mt-1.5 mb-0 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {labels.contextUsageSummary(
          formatOrchestrationNumber(agent.contextUsedTokens, formatValue),
          formatOrchestrationNumber(agent.contextLimitTokens, formatValue),
          formatOrchestrationNumber(percent, formatValue),
        )}
      </p>
    </div>
  );
};

const InspectorCostSection = ({
  agent,
  labels,
  formatValue,
}: {
  agent: AgentOrchestrationAgent;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="rounded-xl bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
    <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-foreground">
      <Coins className="size-3.5 text-muted-foreground" aria-hidden="true" />
      {labels.costHeading}
    </div>
    <dl className="mt-2 mb-0 grid grid-cols-2 gap-1.5">
      <div className="rounded-lg bg-secondary/45 px-2.5 py-2">
        <dt className="text-[10px] text-muted-foreground">{labels.costTotalLabel}</dt>
        <dd className="m-0 mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
          {formatOrchestrationUsd(agent.costUsd)}
        </dd>
      </div>
      <div className="rounded-lg bg-secondary/45 px-2.5 py-2">
        <dt className="text-[10px] text-muted-foreground">{labels.latencyLabel}</dt>
        <dd className="m-0 mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
          {agent.latencyMs !== undefined
            ? labels.durationLabel(formatOrchestrationNumber(agent.latencyMs, formatValue))
            : "—"}
        </dd>
      </div>
      <div className="rounded-lg bg-secondary/45 px-2.5 py-2">
        <dt className="text-[10px] text-muted-foreground">{labels.inputTokensLabel}</dt>
        <dd className="m-0 mt-0.5 font-mono text-xs font-medium text-foreground tabular-nums">
          {formatOrchestrationNumber(agent.inputTokens, formatValue)}
        </dd>
      </div>
      <div className="rounded-lg bg-secondary/45 px-2.5 py-2">
        <dt className="text-[10px] text-muted-foreground">{labels.outputTokensLabel}</dt>
        <dd className="m-0 mt-0.5 font-mono text-xs font-medium text-foreground tabular-nums">
          {formatOrchestrationNumber(agent.outputTokens, formatValue)}
        </dd>
      </div>
    </dl>
  </div>
);

const InspectorSubtasksSection = ({
  agent,
  labels,
  formatValue,
}: {
  agent: AgentOrchestrationAgent;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]">
    <div className="flex items-center justify-between gap-2 border-b border-border/50 px-3 py-2">
      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-foreground">
        <ListChecks className="size-3.5 text-muted-foreground" aria-hidden="true" />
        {labels.subtasksHeading}
      </span>
      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {formatOrchestrationNumber(agent.subtasks.length, formatValue)}
      </span>
    </div>
    <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
      {agent.subtasks.map((task) => (
        <li key={task.id} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
          <span className="flex min-w-0 items-center gap-1.5">
            <InspectorSubtaskIcon status={task.status} />
            <span className="truncate text-foreground">{task.title}</span>
          </span>
          {task.durationMs !== undefined && (
            <span className="shrink-0 font-mono text-[10px] text-muted-foreground tabular-nums">
              {labels.durationLabel(formatOrchestrationNumber(task.durationMs, formatValue))}
            </span>
          )}
        </li>
      ))}
    </ul>
  </div>
);

const InspectorSelectedTraceCard = ({
  trace,
  labels,
  formatValue,
}: {
  trace: AgentOrchestrationTrace;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
}) => (
  <div
    data-slot="agent-orchestration-selected-trace"
    className="rounded-xl bg-signal/[0.04] p-3 ring-1 ring-signal/35"
  >
    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-info">
      <span>{labels.selectedTraceHeading}</span>
      <span className="font-mono tabular-nums">
        {labels.durationLabel(formatOrchestrationNumber(trace.durationMs, formatValue))}
      </span>
    </div>
    <p className="mt-1 mb-0 font-mono text-xs font-medium text-foreground">{trace.action}</p>
    {trace.summary && (
      <p className="mt-1 mb-0 text-[11px] text-muted-foreground">{trace.summary}</p>
    )}
  </div>
);

const InspectorAgentContent = ({
  agent,
  selectedTrace,
  labels,
  formatValue,
}: {
  agent: AgentOrchestrationAgent;
  selectedTrace?: AgentOrchestrationTrace;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex flex-col gap-3 p-3.5">
    <div className="border-b border-border/50 pb-3">
      <p className="m-0 text-[13px] font-semibold text-foreground">{agent.name}</p>
      <p className="mt-0.5 mb-0 text-[11.5px] text-muted-foreground">
        {agent.role} · <span className="font-mono">{agent.model}</span>
      </p>
      {agent.currentTask && (
        <p className="mt-2 mb-0 rounded-lg bg-secondary/55 px-2.5 py-1.5 text-[11.5px] text-foreground">
          {agent.currentTask}
        </p>
      )}
    </div>
    <InspectorSubtasksSection agent={agent} labels={labels} formatValue={formatValue} />
    <InspectorContextSection agent={agent} labels={labels} formatValue={formatValue} />
    <InspectorCostSection agent={agent} labels={labels} formatValue={formatValue} />
    {selectedTrace && selectedTrace.agentId === agent.id && (
      <InspectorSelectedTraceCard trace={selectedTrace} labels={labels} formatValue={formatValue} />
    )}
  </div>
);

const OrchestrationInspectorPane = ({
  regionLabel,
  agent,
  selectedTrace,
  labels,
  formatValue,
}: OrchestrationInspectorPaneProps) => (
  <aside
    aria-label={regionLabel}
    data-slot="agent-orchestration-inspector"
    className="flex min-h-0 flex-col border-t border-border/60 bg-card @[900px]:border-t-0 @[900px]:border-l"
  >
    <div className="flex min-h-10 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3.5 py-2">
      <h2 className="m-0 text-[11.5px] font-semibold text-foreground">{labels.inspectorTitle}</h2>
      {agent && (
        <span className={agentOrchestrationStatusBadgeVariants({ status: agent.status })}>
          {getOrchestrationStatusLabel(agent.status, labels)}
        </span>
      )}
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={orchestrationScrollAreaClass}
    >
      {!agent ? (
        <p className="m-0 p-4 text-xs text-muted-foreground">{labels.inspectorEmptyHint}</p>
      ) : (
        <InspectorAgentContent
          agent={agent}
          selectedTrace={selectedTrace}
          labels={labels}
          formatValue={formatValue}
        />
      )}
    </div>
  </aside>
);
type DrawerViewMode = "trace" | "tokens" | "events";

const DRAWER_VIEW_TABS: readonly { id: DrawerViewMode; label: string }[] = [
  { id: "trace", label: "Trace" },
  { id: "tokens", label: "Tokens" },
  { id: "events", label: "Events" },
];

interface OrchestrationTracesPaneProps {
  regionLabel: string;
  traces: readonly AgentOrchestrationTrace[];
  selectedTraceId: string;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
  onSelectTrace: (trace: AgentOrchestrationTrace) => void;
}

const computeWaterfallBar = (
  index: number,
  total: number,
  durationMs: number,
  maxDurationMs: number,
): { offsetPct: number; widthPct: number } => {
  const safeMax = Math.max(1, maxDurationMs);
  const rawWidth = Math.round((durationMs / safeMax) * 70);
  const widthPct = Math.min(72, Math.max(10, rawWidth));
  const maxOffset = Math.max(0, 100 - widthPct);
  const stepRatio = total <= 1 ? 0 : index / (total - 1);
  return { offsetPct: Math.round(stepRatio * maxOffset * 0.45), widthPct };
};

interface TraceRowMetaProps {
  trace: AgentOrchestrationTrace;
  viewMode: DrawerViewMode;
  index: number;
  total: number;
  maxDurationMs: number;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
}

const OrchestrationTokensMeta = (
  p: Pick<TraceRowMetaProps, "trace" | "labels" | "formatValue">,
) => (
  <div className="flex shrink-0 items-center gap-2.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
    <span>
      {p.trace.tokensUsed !== undefined
        ? `${formatOrchestrationNumber(p.trace.tokensUsed, p.formatValue)} tok`
        : "—"}
    </span>
    <span className="w-14 text-right">
      {p.trace.costUsd !== undefined ? formatOrchestrationUsd(p.trace.costUsd) : "—"}
    </span>
    <span className={agentOrchestrationStatusBadgeVariants({ status: p.trace.status })}>
      {getOrchestrationStatusLabel(p.trace.status, p.labels)}
    </span>
  </div>
);

const OrchestrationTraceRowMeta = (p: TraceRowMetaProps) => {
  if (p.viewMode === "tokens") {
    return (
      <OrchestrationTokensMeta trace={p.trace} labels={p.labels} formatValue={p.formatValue} />
    );
  }
  const bar = computeWaterfallBar(p.index, p.total, p.trace.durationMs, p.maxDurationMs);
  return (
    <div className="flex shrink-0 items-center gap-2.5">
      {p.viewMode === "trace" && (
        <span
          aria-hidden="true"
          className="relative hidden h-1.5 w-20 overflow-hidden rounded-full bg-secondary/80 @[560px]:block @[820px]:w-28"
        >
          <span
            style={{ left: `${bar.offsetPct}%`, width: `${bar.widthPct}%` }}
            className={`absolute top-0 bottom-0 ${orchestrationTraceBarVariants({ status: p.trace.status })}`}
          />
        </span>
      )}
      <span className="w-14 shrink-0 text-right font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {p.labels.durationLabel(formatOrchestrationNumber(p.trace.durationMs, p.formatValue))}
      </span>
      <span className={agentOrchestrationStatusBadgeVariants({ status: p.trace.status })}>
        {getOrchestrationStatusLabel(p.trace.status, p.labels)}
      </span>
    </div>
  );
};

interface TraceRowProps extends TraceRowMetaProps {
  selected: boolean;
  onSelectTrace: (trace: AgentOrchestrationTrace) => void;
}

const OrchestrationTraceRow = (p: TraceRowProps) => (
  <li>
    <button
      type="button"
      aria-pressed={p.selected}
      data-slot="agent-orchestration-trace-item"
      data-trace-id={p.trace.id}
      data-status={p.trace.status}
      onClick={() => p.onSelectTrace(p.trace)}
      className={agentOrchestrationTraceItemVariants({
        selected: p.selected,
        status: p.trace.status,
      })}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="w-14 shrink-0 font-mono text-[10.5px] text-muted-foreground tabular-nums">
          {p.trace.timestamp}
        </span>
        <span className="shrink-0 rounded-[5px] bg-secondary/80 px-1.5 py-0.5 text-[10.5px] font-medium text-foreground">
          {p.trace.agentName}
        </span>
        <span className="truncate font-mono text-[11.5px] font-medium text-foreground">
          {p.trace.action}
        </span>
        {p.trace.summary && (
          <span className="hidden truncate text-[11px] text-muted-foreground @[760px]:inline">
            {p.trace.summary}
          </span>
        )}
      </div>
      <OrchestrationTraceRowMeta {...p} />
    </button>
  </li>
);

const OrchestrationTracesHeader = (p: {
  tracesCount: number;
  viewMode: DrawerViewMode;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
  onChangeView: (next: DrawerViewMode) => void;
}) => (
  <div className="flex min-h-9 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
    <div className="flex items-center gap-3">
      <h2 className="m-0 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-foreground">
        <Activity className="size-3.5 text-muted-foreground" aria-hidden="true" />
        {p.labels.tracesHeading}
      </h2>
      <div className="flex items-center gap-0.5">
        {DRAWER_VIEW_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={p.viewMode === tab.id}
            onClick={() => p.onChangeView(tab.id)}
            className={orchestrationDrawerTabVariants({ active: p.viewMode === tab.id })}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
    <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
      {p.labels.tracesSummary(formatOrchestrationNumber(p.tracesCount, p.formatValue))}
    </span>
  </div>
);

const OrchestrationTracesPane = (p: OrchestrationTracesPaneProps) => {
  const [viewMode, setViewMode] = useState<DrawerViewMode>("trace");
  const maxDurationMs = p.traces.reduce((acc, item) => Math.max(acc, item.durationMs), 1);

  return (
    <section
      aria-label={p.regionLabel}
      data-slot="agent-orchestration-traces"
      className="flex h-[188px] shrink-0 flex-col border-t border-border/60 bg-card"
    >
      <OrchestrationTracesHeader
        tracesCount={p.traces.length}
        viewMode={viewMode}
        labels={p.labels}
        formatValue={p.formatValue}
        onChangeView={setViewMode}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={orchestrationScrollAreaClass}
      >
        {p.traces.length === 0 ? (
          <p className="m-0 p-4 text-xs text-muted-foreground">{p.labels.tracesEmptyHint}</p>
        ) : (
          <ol className="m-0 flex list-none flex-col p-0">
            {p.traces.map((trace, index) => (
              <OrchestrationTraceRow
                key={trace.id}
                trace={trace}
                selected={trace.id === p.selectedTraceId}
                viewMode={viewMode}
                index={index}
                total={p.traces.length}
                maxDurationMs={maxDurationMs}
                labels={p.labels}
                formatValue={p.formatValue}
                onSelectTrace={p.onSelectTrace}
              />
            ))}
          </ol>
        )}
      </div>
    </section>
  );
};
const EMPTY_ORCHESTRATION_DATA: AgentOrchestrationData = {
  title: "",
  runState: "running",
  agents: [],
  traces: [],
};

const useAgentOrchestrationState = <TSource,>(props: AgentOrchestrationScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentOrchestrationData, TSource>(props);
  const model = adapted ?? EMPTY_ORCHESTRATION_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_ORCHESTRATION_LABELS, ...props.labels }),
    [props.labels],
  );
  const [paused, setPaused] = useOrchestrationControlledState(
    props.paused,
    props.defaultPaused ?? model.runState === "paused",
    props.onToggleRun,
  );
  const [selectedAgentId, setSelectedAgentId] = useOrchestrationControlledState(
    props.selectedAgentId,
    props.defaultSelectedAgentId ?? model.agents[0]?.id ?? "",
    props.onSelectAgent,
  );
  const [selectedTraceId, setSelectedTraceId] = useOrchestrationControlledState(
    props.selectedTraceId,
    props.defaultSelectedTraceId ?? "",
  );
  const positioned = useMemo(() => layoutOrchestrationAgents(model.agents), [model.agents]);
  const edges = useMemo(
    () => resolveOrchestrationEdges(model.agents, model.edges),
    [model.agents, model.edges],
  );
  const summary = useMemo(() => computeOrchestrationSummary(model.agents), [model.agents]);
  const effectiveRunState: AgentOrchestrationRunState = paused
    ? "paused"
    : model.runState === "paused"
      ? "running"
      : model.runState;

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentOrchestrationDataEmpty(adapted)),
    paused,
    setPaused,
    effectiveRunState,
    selectedAgentId,
    setSelectedAgentId,
    selectedTraceId,
    setSelectedTraceId,
    positioned,
    edges,
    summary,
  };
};

const OrchestrationMainGrid = ({
  uid,
  state,
  formatValue,
  onSelectTrace,
}: {
  uid: string;
  state: ReturnType<typeof useAgentOrchestrationState>;
  formatValue?: (value: number) => string;
  onSelectTrace: (trace: AgentOrchestrationTrace) => void;
}) => {
  const selectedAgent =
    state.model.agents.find((item) => item.id === state.selectedAgentId) ?? state.model.agents[0];
  const selectedTrace = state.model.traces.find((item) => item.id === state.selectedTraceId);
  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 @[900px]:grid-cols-[minmax(0,1fr)_312px]">
      <div className="flex min-h-0 flex-col">
        <OrchestrationCanvasPane
          regionLabel={`${state.labels.canvasRegionLabel} (${uid})`}
          positioned={state.positioned}
          edges={state.edges}
          selectedAgentId={selectedAgent?.id ?? ""}
          paused={state.paused}
          labels={state.labels}
          formatValue={formatValue}
          onSelectAgent={state.setSelectedAgentId}
        />
        <OrchestrationTracesPane
          regionLabel={`${state.labels.tracesRegionLabel} (${uid})`}
          traces={state.model.traces}
          selectedTraceId={state.selectedTraceId}
          labels={state.labels}
          formatValue={formatValue}
          onSelectTrace={onSelectTrace}
        />
      </div>
      <OrchestrationInspectorPane
        regionLabel={`${state.labels.inspectorRegionLabel} (${uid})`}
        agent={selectedAgent}
        selectedTrace={selectedTrace}
        labels={state.labels}
        formatValue={formatValue}
      />
    </div>
  );
};

const OrchestrationWorkspace = ({
  uid,
  state,
  formatValue,
  onSelectTrace,
}: {
  uid: string;
  state: ReturnType<typeof useAgentOrchestrationState>;
  formatValue?: (value: number) => string;
  onSelectTrace?: (trace: AgentOrchestrationTrace) => void;
}) => {
  const handleSelectTrace = (trace: AgentOrchestrationTrace) => {
    state.setSelectedTraceId(trace.id);
    if (trace.agentId !== state.selectedAgentId) state.setSelectedAgentId(trace.agentId);
    onSelectTrace?.(trace);
  };

  return (
    <>
      <OrchestrationHeaderBar
        runId={state.model.runId}
        title={state.model.title}
        subtitle={state.model.subtitle}
        runState={state.effectiveRunState}
        paused={state.paused}
        activeAgents={state.summary.activeCount}
        totalAgents={state.summary.totalCount}
        tracesCount={state.model.traces.length}
        totalCostUsd={state.summary.totalCostUsd}
        labels={state.labels}
        formatValue={formatValue}
        onToggleRun={() => state.setPaused(!state.paused)}
      />
      <OrchestrationMainGrid
        uid={uid}
        state={state}
        formatValue={formatValue}
        onSelectTrace={handleSelectTrace}
      />
    </>
  );
};

const wrapOrchestrationShell = <TSource,>(
  props: AgentOrchestrationScreenProps<TSource>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      frame={props.shell}
      data={props.shellData}
      showWorkspace={false}
      header={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const AgentOrchestrationScreen = <TSource = AgentOrchestrationData,>(
  props: AgentOrchestrationScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentOrchestrationState(props);
  const isEmbedded = Boolean(props.shell);
  const content = (
    <div
      {...stripAgentOrchestrationProps(props)}
      data-slot="agent-orchestration-screen"
      data-run-state={state.effectiveRunState}
      className={cn(
        agentOrchestrationRootVariants({ embedded: isEmbedded }),
        isEmbedded ? undefined : props.className,
      )}
      style={isEmbedded ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="min-h-0 flex-1"
      >
        <OrchestrationWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onSelectTrace={props.onSelectTrace}
        />
      </DataState>
    </div>
  );

  return wrapOrchestrationShell(props, content);
};
