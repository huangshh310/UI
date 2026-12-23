// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiChatAgentsScreen：窄对话栏配多智能体点阵画布编排树。
 * 左侧窄对话流承接协调器对话与智能体阻塞提问并支持直接回复解锁；
 * 右侧在点阵画布上展示编排主管与多路并行智能体步骤卡片，
 * 点击阻塞节点或关联卡片可定位对应提问并在回复后实时更新节点状态与触发 onResolveBlocker。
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
  AlertTriangle,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  Cpu,
  FileText,
  LayoutGrid,
  Loader2,
  Maximize2,
  Mic,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  SquarePen,
  X,
} from "lucide-react";
import { type ComponentProps, type FormEvent, useCallback, useId, useMemo, useState } from "react";

export const agentsScreenRootVariants = cva(
  "@container box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0",
        false: "h-[740px] min-h-[580px] rounded-2xl border border-border shadow-xs",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        done: "bg-success/12 text-success",
        running: "bg-signal/12 text-signal",
        blocked: "bg-warning/16 text-warning",
        pending: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const agentDotNodeVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 px-1.5 py-1 text-left text-[11px] leading-snug transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  {
    variants: {
      status: {
        done: "bg-transparent text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
        running: "bg-signal/8 font-medium text-foreground hover:bg-signal/14",
        blocked: "bg-warning/10 font-medium text-foreground hover:bg-warning/16",
        pending: "bg-transparent text-muted-foreground hover:bg-secondary/50",
      },
      selected: {
        true: "ring-1 ring-signal",
        false: "",
      },
    },
    defaultVariants: { status: "pending", selected: false },
  },
);

export const agentsCanvasDotBgClass =
  "bg-[radial-gradient(color-mix(in_oklab,var(--ui-border)_85%,transparent)_1px,transparent_1px)] [background-size:16px_16px]";

export const agentsComposerCardClass =
  "rounded-2xl bg-card px-3 pt-2.5 pb-2 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring),0_2px_8px_rgba(0,0,0,0.04)]";

export const agentsScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto p-3.5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentsFilterButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-transparent px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-[0_0_0_0.5px_var(--ui-border)]";

export const agentsQuickOptionClass =
  "box-border inline-flex cursor-pointer appearance-none items-center rounded-lg border-0 bg-card px-2.5 py-1 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const agentsQuickPrimaryOptionClass =
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-primary px-2.5 py-1 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const agentsInputClass =
  "box-border w-full min-w-0 border-0 bg-transparent py-1 text-[12.5px] text-foreground placeholder:text-muted-foreground outline-none";

export const agentsPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const agentsCanvasControlButtonClass =
  "box-border inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const agentsBlockerFocusButtonClass =
  "mt-2 box-border inline-flex h-6 cursor-pointer appearance-none items-center rounded-md border-0 bg-primary px-2 text-[10.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring";
/** 任务节点与智能体执行状态 */
export type AgentTaskNodeStatus = "done" | "running" | "blocked" | "pending";

/** 右侧点阵看板状态筛选项 */
export type AgentStatusFilter = "all" | AgentTaskNodeStatus;

/** 单个任务点阵节点 */
export interface AgentTaskNode {
  id: string;
  label: string;
  status: AgentTaskNodeStatus;
  blockerId?: string;
  duration?: string;
  summary?: string;
}

/** 单个并行智能体行 */
export interface AgentRunRow {
  id: string;
  name: string;
  role: string;
  status: AgentTaskNodeStatus;
  nodes: readonly AgentTaskNode[];
}

/** 左侧对话流中的智能体阻塞提问卡片 */
export interface AgentBlockerPrompt {
  id: string;
  agentId: string;
  agentName: string;
  nodeId: string;
  nodeLabel: string;
  question: string;
  options?: readonly string[];
  timestamp?: string;
  resolvedReply?: string;
}

/** 左侧窄对话流普通消息 */
export interface AgentChatEntry {
  id: string;
  role: "user" | "coordinator";
  content: string;
  timestamp?: string;
  blockerId?: string;
}

/** 回复阻塞提问并解锁的回调载荷 */
export interface ResolveBlockerPayload {
  blockerId: string;
  agentId: string;
  nodeId: string;
  reply: string;
}

/** AiChatAgentsScreen 数据模型 */
export interface AiChatAgentsScreenData {
  title: string;
  subtitle?: string;
  runId?: string;
  agents: readonly AgentRunRow[];
  blockers: readonly AgentBlockerPrompt[];
  messages: readonly AgentChatEntry[];
}

/** 组件全部可见文案与无障碍标签 */
export interface AiChatAgentsScreenLabels extends DataStateLabels {
  chatPaneRegion: string;
  matrixPaneRegion: string;
  chatPaneHeading: string;
  filterGroupLabel: string;
  filterAll: string;
  statusDone: string;
  statusRunning: string;
  statusBlocked: string;
  statusPending: string;
  progressPrefix: string;
  blockedBadgeSuffix: string;
  blockerPendingTag: string;
  blockerResolvedTag: string;
  replyingTargetPrefix: string;
  cancelTargetAction: string;
  locateBlockerAction: string;
  detailHeading: string;
  detailEmptyHint: string;
  composerLabel: string;
  composerPlaceholder: string;
  blockerComposerPlaceholder: string;
  sendAction: string;
  resolveAction: string;
  userRole: string;
  coordinatorRole: string;
  justNow: string;
}

export interface AiChatAgentsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态，传 false 或省略时不包裹外壳 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时透传给 AppShell 的导航数据 */
  shellData?: AppShellData;
  /** 受控当前聚焦的阻塞提问 ID */
  selectedBlockerId?: string;
  /** 非受控初始聚焦的阻塞提问 ID */
  defaultSelectedBlockerId?: string;
  /** 切换聚焦阻塞提问回调 */
  onSelectBlocker?: (blocker: AgentBlockerPrompt) => void;
  /** 受控当前选中节点 ID */
  selectedNodeId?: string;
  /** 非受控初始选中节点 ID */
  defaultSelectedNodeId?: string;
  /** 点击点阵节点回调 */
  onSelectNode?: (agent: AgentRunRow, node: AgentTaskNode) => void;
  /** 受控状态过滤条件 */
  statusFilter?: AgentStatusFilter;
  /** 非受控初始状态过滤条件 */
  defaultStatusFilter?: AgentStatusFilter;
  /** 切换状态过滤回调 */
  onStatusFilterChange?: (filter: AgentStatusFilter) => void;
  /** 回复阻塞提问并更新节点状态后的回调 */
  onResolveBlocker?: (payload: ResolveBlockerPayload) => void;
  /** 发送普通协调消息回调 */
  onSendMessage?: (message: string) => void;
  /** 自定义数值格式化函数 */
  formatValue?: (v: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AiChatAgentsScreenLabels>;
}

export type AiChatAgentsScreenProps<TSource = AiChatAgentsScreenData> =
  AiChatAgentsScreenBaseProps & DataSourceProps<AiChatAgentsScreenData, TSource>;
const DEFAULT_AGENTS_SCREEN_LABELS: AiChatAgentsScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  chatPaneRegion: "智能体协调对话栏",
  matrixPaneRegion: "多智能体点阵进度看板",
  chatPaneHeading: "协调对话与阻塞回复",
  filterGroupLabel: "按状态筛选智能体",
  filterAll: "全部",
  statusDone: "已完成",
  statusRunning: "运行中",
  statusBlocked: "阻塞等待",
  statusPending: "待执行",
  progressPrefix: "节点进度",
  blockedBadgeSuffix: "项待回复",
  blockerPendingTag: "阻塞待回复",
  blockerResolvedTag: "已回复解锁",
  replyingTargetPrefix: "正在解锁",
  cancelTargetAction: "切换普通对话",
  locateBlockerAction: "定位阻塞提问",
  detailHeading: "当前节点详情",
  detailEmptyHint: "点击任意状态点阵查看步骤详情，点击黄色阻塞节点可直接定位提问回复。",
  composerLabel: "回复阻塞提问或发送协调指令",
  composerPlaceholder: "向并行协调器发送指令…",
  blockerComposerPlaceholder: "输入回复内容以解锁当前阻塞节点…",
  sendAction: "发送",
  resolveAction: "回复解锁",
  userRole: "你",
  coordinatorRole: "协调器",
  justNow: "刚刚",
};

const isAgentsScreenDataEmpty = (data?: AiChatAgentsScreenData): boolean => {
  if (!data) return true;
  return data.agents.length === 0 && data.blockers.length === 0 && data.messages.length === 0;
};

const defaultFormatAgentsNumber = (value: number): string => new Intl.NumberFormat().format(value);

const getAgentStatusLabel = (
  status: AgentTaskNodeStatus,
  labels: AiChatAgentsScreenLabels,
): string => {
  if (status === "done") return labels.statusDone;
  if (status === "running") return labels.statusRunning;
  if (status === "blocked") return labels.statusBlocked;
  return labels.statusPending;
};

const deriveRowStatus = (
  nodes: readonly AgentTaskNode[],
  fallback: AgentTaskNodeStatus,
): AgentTaskNodeStatus => {
  if (nodes.length === 0) return fallback;
  if (nodes.some((n) => n.status === "blocked")) return "blocked";
  if (nodes.every((n) => n.status === "done")) return "done";
  if (nodes.some((n) => n.status === "running" || n.status === "done")) return "running";
  return "pending";
};

/** 将已回复解锁的阻塞映射应用到智能体点阵与阻塞提问列表 */
const applyResolvedBlockers = (
  agents: readonly AgentRunRow[],
  blockers: readonly AgentBlockerPrompt[],
  resolvedMap: Readonly<Record<string, string>>,
) => {
  const nextBlockers = blockers.map((blocker) =>
    Object.hasOwn(resolvedMap, blocker.id)
      ? { ...blocker, resolvedReply: resolvedMap[blocker.id] }
      : blocker,
  );
  const nextAgents = agents.map((agent) => {
    const nextNodes = agent.nodes.map((node) => {
      const unlocked = Boolean(node.blockerId && Object.hasOwn(resolvedMap, node.blockerId));
      return unlocked ? { ...node, status: "done" as const } : node;
    });
    return { ...agent, nodes: nextNodes, status: deriveRowStatus(nextNodes, agent.status) };
  });
  return { agents: nextAgents, blockers: nextBlockers };
};

interface AgentsBoardSummary {
  totalNodes: number;
  doneNodes: number;
  runningAgents: number;
  pendingBlockers: number;
}

const summarizeAgentsBoard = (
  agents: readonly AgentRunRow[],
  blockers: readonly AgentBlockerPrompt[],
): AgentsBoardSummary => {
  let totalNodes = 0;
  let doneNodes = 0;
  let runningAgents = 0;
  for (const agent of agents) {
    totalNodes += agent.nodes.length;
    doneNodes += agent.nodes.filter((n) => n.status === "done").length;
    if (agent.status === "running") runningAgents += 1;
  }
  const pendingBlockers = blockers.filter((b) => !b.resolvedReply).length;
  return { totalNodes, doneNodes, runningAgents, pendingBlockers };
};

const filterAgentsByStatus = (
  agents: readonly AgentRunRow[],
  filter: AgentStatusFilter,
): readonly AgentRunRow[] => {
  if (filter === "all") return agents;
  return agents.filter(
    (agent) => agent.status === filter || agent.nodes.some((node) => node.status === filter),
  );
};

const findSelectedNodeInfo = (
  agents: readonly AgentRunRow[],
  nodeId: string,
): { agent: AgentRunRow; node: AgentTaskNode } | null => {
  for (const agent of agents) {
    const found = agent.nodes.find((node) => node.id === nodeId);
    if (found) return { agent, node: found };
  }
  return null;
};

const useAgentsControlledState = <T,>(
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

const stripAgentsControlProps = (
  props: AiChatAgentsScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    shell: _shell,
    shellData: _shellData,
    selectedBlockerId: _selectedBlockerId,
    defaultSelectedBlockerId: _defaultSelectedBlockerId,
    onSelectBlocker: _onSelectBlocker,
    selectedNodeId: _selectedNodeId,
    defaultSelectedNodeId: _defaultSelectedNodeId,
    onSelectNode: _onSelectNode,
    statusFilter: _statusFilter,
    defaultStatusFilter: _defaultStatusFilter,
    onStatusFilterChange: _onStatusFilterChange,
    onResolveBlocker: _onResolveBlocker,
    onSendMessage: _onSendMessage,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...domProps
  } = props;
  return domProps;
};
const AGENT_ICON_TONES = [
  "bg-palette-blue/14 text-palette-blue",
  "bg-palette-purple/14 text-palette-purple",
  "bg-palette-green/14 text-palette-green",
  "bg-palette-pink/14 text-palette-pink",
] as const;

const NodeStepIcon = ({ status }: { status: AgentTaskNodeStatus }) => {
  if (status === "done") {
    return <CheckCircle2 aria-hidden="true" className="size-3 shrink-0 text-success" />;
  }
  if (status === "running") {
    return <Loader2 aria-hidden="true" className="size-3 shrink-0 animate-spin text-signal" />;
  }
  if (status === "blocked") {
    return <AlertTriangle aria-hidden="true" className="size-3 shrink-0 text-warning" />;
  }
  return <Circle aria-hidden="true" className="size-3 shrink-0 text-muted-foreground/55" />;
};

const OrchestratorRootCard = ({
  agentCount,
  summary,
  labels,
  formatValue,
}: {
  agentCount: number;
  summary: AgentsBoardSummary;
  labels: AiChatAgentsScreenLabels;
  formatValue: (v: number) => string;
}) => {
  const allDone = summary.totalNodes > 0 && summary.doneNodes === summary.totalNodes;
  return (
    <div className="w-[248px] rounded-xl bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_6px_rgba(0,0,0,0.03)]">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
          <LayoutGrid aria-hidden="true" className="size-3.5 text-signal" />
          <span>{labels.coordinatorRole}</span>
        </span>
        <span className={agentStatusBadgeVariants({ status: allDone ? "done" : "running" })}>
          {allDone ? labels.statusDone : labels.statusRunning}
        </span>
      </div>
      <p className="m-0 mt-1 text-[10.5px] text-muted-foreground tabular-nums">
        任务拆解与并行分发 · {formatValue(agentCount)} 路智能体 · {formatValue(summary.doneNodes)}/
        {formatValue(summary.totalNodes)}
      </p>
      <div className="mt-2 space-y-1 text-[11px]">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <CheckCircle2 aria-hidden="true" className="size-3 text-success" />
          <span>解析需求并生成执行图</span>
        </div>
        <div className="flex items-center gap-1.5 font-medium text-foreground">
          <Loader2
            aria-hidden="true"
            className={cn("size-3 text-signal", !allDone && "animate-spin")}
          />
          <span>{allDone ? "已完成全部节点汇总" : "实时监控各子智能体进度"}</span>
        </div>
      </div>
    </div>
  );
};

const CanvasBlockerAttachment = ({
  blocker,
  labels,
  onFocusBlocker,
}: {
  blocker: AgentBlockerPrompt;
  labels: AiChatAgentsScreenLabels;
  onFocusBlocker: (blockerId: string) => void;
}) => (
  <div className="flex w-full flex-col items-center">
    <div className="h-4 border-l border-dashed border-warning" aria-hidden="true" />
    <div className="w-full rounded-xl bg-card p-2.5 shadow-[0_0_0_1px_var(--ui-warning),0_2px_8px_rgba(245,158,11,0.08)]">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
        <AlertTriangle aria-hidden="true" className="size-3 shrink-0 text-warning" />
        <span className="truncate">{blocker.nodeLabel}</span>
      </div>
      <p className="m-0 mt-1 line-clamp-2 text-[10.5px] leading-snug text-muted-foreground">
        {blocker.question}
      </p>
      <button
        type="button"
        onClick={() => onFocusBlocker(blocker.id)}
        className={agentsBlockerFocusButtonClass}
      >
        {labels.locateBlockerAction}
      </button>
    </div>
  </div>
);

const AgentColumnHeader = ({
  agent,
  index,
  doneCount,
  labels,
  formatValue,
}: {
  agent: AgentRunRow;
  index: number;
  doneCount: number;
  labels: AiChatAgentsScreenLabels;
  formatValue: (v: number) => string;
}) => (
  <>
    <div className="flex items-start justify-between gap-1.5">
      <div className="flex min-w-0 items-center gap-1.5">
        <span
          className={cn(
            "inline-flex size-5 shrink-0 items-center justify-center rounded-md",
            AGENT_ICON_TONES[index % AGENT_ICON_TONES.length],
          )}
        >
          <Cpu aria-hidden="true" className="size-3" />
        </span>
        <span className="truncate text-[12px] font-semibold text-foreground">{agent.name}</span>
      </div>
      <span className={agentStatusBadgeVariants({ status: agent.status })}>
        {getAgentStatusLabel(agent.status, labels)}
      </span>
    </div>
    <p className="m-0 truncate text-[10.5px] text-muted-foreground tabular-nums">
      {agent.role} · {formatValue(doneCount)}/{formatValue(agent.nodes.length)}
    </p>
  </>
);

const AgentStepList = ({
  agent,
  selectedNodeId,
  labels,
  onSelectNode,
}: {
  agent: AgentRunRow;
  selectedNodeId: string;
  labels: AiChatAgentsScreenLabels;
  onSelectNode: (agent: AgentRunRow, node: AgentTaskNode) => void;
}) => (
  <div className="flex flex-col gap-0.5" data-slot="agent-dot-grid">
    {agent.nodes.map((node) => (
      <button
        key={node.id}
        type="button"
        data-node-status={node.status}
        aria-pressed={node.id === selectedNodeId}
        aria-label={`${agent.name} · ${node.label} (${getAgentStatusLabel(node.status, labels)})`}
        onClick={() => onSelectNode(agent, node)}
        className={agentDotNodeVariants({
          status: node.status,
          selected: node.id === selectedNodeId,
        })}
      >
        <NodeStepIcon status={node.status} />
        <span className="truncate">{node.label}</span>
      </button>
    ))}
  </div>
);

interface AgentTreeColumnProps {
  agent: AgentRunRow;
  index: number;
  selectedNodeId: string;
  pendingBlocker?: AgentBlockerPrompt;
  labels: AiChatAgentsScreenLabels;
  formatValue: (v: number) => string;
  onSelectNode: (agent: AgentRunRow, node: AgentTaskNode) => void;
  onFocusBlocker: (blockerId: string) => void;
}

const AgentTreeColumnCard = (p: AgentTreeColumnProps) => {
  const doneCount = p.agent.nodes.filter((n) => n.status === "done").length;
  const isBlocked = p.agent.status === "blocked";
  return (
    <div className="flex w-[192px] shrink-0 flex-col items-center">
      <div
        aria-hidden="true"
        className={cn(
          "h-5",
          isBlocked ? "border-l border-dashed border-warning" : "border-l border-border",
        )}
      />
      <div
        data-slot="agent-matrix-row"
        data-agent-status={p.agent.status}
        className={cn(
          "flex w-full flex-col gap-2 rounded-xl bg-card p-2.5",
          isBlocked
            ? "shadow-[0_0_0_1px_var(--ui-warning),0_4px_14px_rgba(245,158,11,0.12)]"
            : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)]",
        )}
      >
        <AgentColumnHeader
          agent={p.agent}
          index={p.index}
          doneCount={doneCount}
          labels={p.labels}
          formatValue={p.formatValue}
        />
        <AgentStepList
          agent={p.agent}
          selectedNodeId={p.selectedNodeId}
          labels={p.labels}
          onSelectNode={p.onSelectNode}
        />
      </div>
      {p.pendingBlocker && (
        <CanvasBlockerAttachment
          blocker={p.pendingBlocker}
          labels={p.labels}
          onFocusBlocker={p.onFocusBlocker}
        />
      )}
    </div>
  );
};
const FILTER_OPTIONS: readonly AgentStatusFilter[] = ["all", "blocked", "running", "done"];

const filterOptionLabel = (filter: AgentStatusFilter, labels: AiChatAgentsScreenLabels): string =>
  filter === "all" ? labels.filterAll : getAgentStatusLabel(filter, labels);

interface AgentsBoardHeaderProps {
  title: string;
  subtitle?: string;
  runId?: string;
  summary: AgentsBoardSummary;
  statusFilter: AgentStatusFilter;
  labels: AiChatAgentsScreenLabels;
  formatValue: (v: number) => string;
  onStatusFilterChange: (filter: AgentStatusFilter) => void;
}

const AgentsBoardHeader = (p: AgentsBoardHeaderProps) => (
  <header
    data-slot="agents-screen-header"
    className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-card/90 px-4 backdrop-blur-xs"
  >
    <div className="flex min-w-0 items-center gap-2">
      <FileText aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
      <h2 className="m-0 truncate text-[12.5px] font-medium text-foreground">{p.title}</h2>
      {p.runId && (
        <span className="hidden rounded bg-secondary/80 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground @[640px]:inline">
          {p.runId}
        </span>
      )}
    </div>
    <div className="flex shrink-0 items-center gap-1.5">
      <span className="rounded-full bg-secondary px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground tabular-nums">
        {p.labels.progressPrefix} {p.formatValue(p.summary.doneNodes)}/
        {p.formatValue(p.summary.totalNodes)}
      </span>
      {p.summary.pendingBlockers > 0 && (
        <span
          data-slot="agents-blocked-counter"
          className="inline-flex items-center gap-1 rounded-full bg-warning/16 px-2 py-0.5 text-[10.5px] font-medium text-warning tabular-nums"
        >
          <AlertTriangle aria-hidden="true" className="size-3" />
          {p.formatValue(p.summary.pendingBlockers)} {p.labels.blockedBadgeSuffix}
        </span>
      )}
      <fieldset className="m-0 hidden items-center gap-0.5 rounded-lg border-0 bg-secondary/80 p-0.5 @[560px]:inline-flex">
        <legend className="sr-only">{p.labels.filterGroupLabel}</legend>
        {FILTER_OPTIONS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={p.statusFilter === item}
            onClick={() => p.onStatusFilterChange(item)}
            className={agentsFilterButtonClass}
          >
            {filterOptionLabel(item, p.labels)}
          </button>
        ))}
      </fieldset>
    </div>
  </header>
);

const clampZoom = (next: number) => Math.min(1.15, Math.max(0.8, Number(next.toFixed(2))));

const SelectedNodePill = (p: {
  selectedInfo: { agent: AgentRunRow; node: AgentTaskNode };
  labels: AiChatAgentsScreenLabels;
}) => (
  <div
    data-slot="agent-node-detail"
    className="pointer-events-auto flex max-w-[360px] items-center gap-2 rounded-xl bg-card/95 px-3 py-1.5 text-[11px] shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_rgba(0,0,0,0.05)] backdrop-blur-xs"
  >
    <span className="truncate font-medium text-foreground">
      {p.selectedInfo.agent.name} · {p.selectedInfo.node.label}
    </span>
    <span className={agentStatusBadgeVariants({ status: p.selectedInfo.node.status })}>
      {getAgentStatusLabel(p.selectedInfo.node.status, p.labels)}
    </span>
  </div>
);

const CanvasZoomToolbar = (p: {
  zoom: number;
  selectedInfo: { agent: AgentRunRow; node: AgentTaskNode } | null;
  labels: AiChatAgentsScreenLabels;
  onZoomChange: (next: number) => void;
}) => (
  <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
    <div
      role="toolbar"
      aria-label="画布缩放控制"
      className="pointer-events-auto inline-flex items-center gap-0.5 rounded-xl bg-card p-1 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_rgba(0,0,0,0.06)]"
    >
      <button
        type="button"
        aria-label="缩小画布"
        onClick={() => p.onZoomChange(clampZoom(p.zoom - 0.1))}
        className={agentsCanvasControlButtonClass}
      >
        <Minus aria-hidden="true" className="size-3.5" />
      </button>
      <button
        type="button"
        aria-label="放大画布"
        onClick={() => p.onZoomChange(clampZoom(p.zoom + 0.1))}
        className={agentsCanvasControlButtonClass}
      >
        <Plus aria-hidden="true" className="size-3.5" />
      </button>
      <button
        type="button"
        aria-label="适应视图"
        onClick={() => p.onZoomChange(0.95)}
        className={agentsCanvasControlButtonClass}
      >
        <Maximize2 aria-hidden="true" className="size-3" />
      </button>
      <button
        type="button"
        aria-label="重置视图"
        onClick={() => p.onZoomChange(1)}
        className={agentsCanvasControlButtonClass}
      >
        <RotateCcw aria-hidden="true" className="size-3" />
      </button>
    </div>
    {p.selectedInfo && <SelectedNodePill selectedInfo={p.selectedInfo} labels={p.labels} />}
  </div>
);

interface AgentsMatrixBoardProps {
  uid: string;
  title: string;
  subtitle?: string;
  runId?: string;
  summary: AgentsBoardSummary;
  statusFilter: AgentStatusFilter;
  agents: readonly AgentRunRow[];
  blockers: readonly AgentBlockerPrompt[];
  selectedNodeId: string;
  selectedInfo: { agent: AgentRunRow; node: AgentTaskNode } | null;
  labels: AiChatAgentsScreenLabels;
  formatValue: (v: number) => string;
  onStatusFilterChange: (filter: AgentStatusFilter) => void;
  onSelectNode: (agent: AgentRunRow, node: AgentTaskNode) => void;
  onFocusBlocker: (blockerId: string) => void;
}

const AgentTreeBranches = ({ p }: { p: AgentsMatrixBoardProps }) => {
  if (p.agents.length === 0) return null;
  return (
    <>
      <div className="h-5 border-l border-border" aria-hidden="true" />
      <div className="relative flex items-start gap-3">
        {p.agents.length > 1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-[96px] left-[96px] h-px bg-border"
          />
        )}
        {p.agents.map((agent, index) => (
          <AgentTreeColumnCard
            key={agent.id}
            agent={agent}
            index={index}
            selectedNodeId={p.selectedNodeId}
            pendingBlocker={p.blockers.find((b) => b.agentId === agent.id && !b.resolvedReply)}
            labels={p.labels}
            formatValue={p.formatValue}
            onSelectNode={p.onSelectNode}
            onFocusBlocker={p.onFocusBlocker}
          />
        ))}
      </div>
    </>
  );
};

const AgentsMatrixBoard = (p: AgentsMatrixBoardProps) => {
  const [zoom, setZoom] = useState(0.95);
  return (
    <section
      aria-label={`${p.labels.matrixPaneRegion} (${p.uid})`}
      data-slot="agents-matrix-board"
      className={cn("relative flex min-h-0 flex-col bg-background/55", agentsCanvasDotBgClass)}
    >
      <AgentsBoardHeader
        title={p.title}
        subtitle={p.subtitle}
        runId={p.runId}
        summary={p.summary}
        statusFilter={p.statusFilter}
        labels={p.labels}
        formatValue={p.formatValue}
        onStatusFilterChange={p.onStatusFilterChange}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="min-h-0 flex-1 overflow-auto px-5 py-6 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <div
          className="mx-auto flex w-fit origin-top flex-col items-center transition-transform duration-(--ui-duration-fast)"
          style={{ transform: `scale(${zoom})` }}
        >
          <OrchestratorRootCard
            agentCount={p.agents.length}
            summary={p.summary}
            labels={p.labels}
            formatValue={p.formatValue}
          />
          <AgentTreeBranches p={p} />
        </div>
      </div>
      <CanvasZoomToolbar
        zoom={zoom}
        selectedInfo={p.selectedInfo}
        labels={p.labels}
        onZoomChange={setZoom}
      />
    </section>
  );
};
const BlockerCardHeader = (p: {
  blocker: AgentBlockerPrompt;
  resolved: boolean;
  labels: AiChatAgentsScreenLabels;
  onSelect: () => void;
}) => (
  <div className="flex items-center justify-between gap-2">
    <button
      type="button"
      onClick={p.onSelect}
      className="box-border inline-flex min-w-0 cursor-pointer appearance-none items-center gap-1 border-0 bg-transparent p-0 text-left text-[11.5px] font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {p.resolved ? (
        <CheckCircle2 aria-hidden="true" className="size-3.5 shrink-0 text-success" />
      ) : (
        <AlertTriangle aria-hidden="true" className="size-3.5 shrink-0 text-warning" />
      )}
      <span className="truncate">{p.blocker.agentName}</span>
      <ChevronRight aria-hidden="true" className="size-3 shrink-0" />
    </button>
    <span
      className={cn(
        "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium",
        p.resolved ? "bg-success/12 text-success" : "bg-warning/16 text-warning",
      )}
    >
      {p.resolved ? p.labels.blockerResolvedTag : p.labels.blockerPendingTag}
    </span>
  </div>
);

const BlockerResolutionFooter = (p: {
  resolvedReply?: string;
  options?: readonly string[];
  onQuickResolve: (reply: string) => void;
}) => {
  if (p.resolvedReply) {
    return (
      <div className="rounded-lg bg-secondary/75 px-2.5 py-1.5 text-[11px] text-foreground">
        {p.resolvedReply}
      </div>
    );
  }
  if (!p.options || p.options.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 pt-0.5">
      {p.options.map((opt, index) => (
        <button
          key={opt}
          type="button"
          onClick={() => p.onQuickResolve(opt)}
          className={index === 0 ? agentsQuickPrimaryOptionClass : agentsQuickOptionClass}
        >
          {opt}
        </button>
      ))}
    </div>
  );
};

const AgentBlockerCard = (p: {
  blocker: AgentBlockerPrompt;
  active: boolean;
  labels: AiChatAgentsScreenLabels;
  onSelect: () => void;
  onQuickResolve: (reply: string) => void;
}) => {
  const resolved = Boolean(p.blocker.resolvedReply);
  return (
    <div
      data-slot="agent-blocker-card"
      data-blocker-id={p.blocker.id}
      data-active-blocker={p.active ? "true" : "false"}
      data-resolved={resolved ? "true" : "false"}
      className={cn(
        "flex flex-col gap-1.5 rounded-xl p-3 transition-shadow duration-(--ui-duration-fast)",
        resolved
          ? "bg-secondary/35 shadow-[0_0_0_0.5px_var(--ui-border)]"
          : p.active
            ? "bg-card shadow-[0_0_0_1px_var(--ui-warning),0_2px_8px_rgba(245,158,11,0.08)]"
            : "bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      )}
    >
      <BlockerCardHeader
        blocker={p.blocker}
        resolved={resolved}
        labels={p.labels}
        onSelect={p.onSelect}
      />
      <p className="m-0 text-[12px] leading-snug font-semibold text-foreground">
        {p.blocker.nodeLabel}
      </p>
      <p className="m-0 text-[11.5px] leading-relaxed text-muted-foreground">
        {p.blocker.question}
      </p>
      <BlockerResolutionFooter
        resolvedReply={p.blocker.resolvedReply}
        options={p.blocker.options}
        onQuickResolve={p.onQuickResolve}
      />
    </div>
  );
};

const AgentsMessageBubbles = ({ messages }: { messages: readonly AgentChatEntry[] }) => (
  <>
    {messages.map((msg) =>
      msg.role === "user" ? (
        <div key={msg.id} className="flex justify-end">
          <div className="max-w-[88%] rounded-2xl bg-secondary px-3 py-2 text-[12.5px] leading-relaxed text-foreground">
            <p className="m-0">{msg.content}</p>
          </div>
        </div>
      ) : (
        <p key={msg.id} className="m-0 text-[12.5px] leading-[1.6] text-foreground">
          {msg.content}
        </p>
      ),
    )}
  </>
);

const ActiveBlockerBanner = (p: {
  target: AgentBlockerPrompt;
  labels: AiChatAgentsScreenLabels;
  onCancel: () => void;
}) => (
  <div className="mb-2 flex items-center justify-between gap-2 rounded-lg bg-warning/14 px-2.5 py-1 text-[11px] text-warning">
    <span className="truncate font-medium">
      {p.labels.replyingTargetPrefix}: {p.target.agentName} · {p.target.nodeLabel}
    </span>
    <button
      type="button"
      aria-label={p.labels.cancelTargetAction}
      onClick={p.onCancel}
      className="box-border inline-flex size-5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-warning outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <X aria-hidden="true" className="size-3.5" />
    </button>
  </div>
);

const ComposerActionBar = (p: { disabled: boolean; submitLabel: string }) => (
  <div className="mt-1.5 flex items-center justify-between gap-1.5">
    <div className="flex items-center gap-1 text-muted-foreground" aria-hidden="true">
      <Plus className="mx-1 size-3.5" />
      <ShieldCheck className="mx-1 size-3.5" />
    </div>
    <div className="flex items-center gap-1.5">
      <span className="inline-flex items-center gap-0.5 text-[11px] text-muted-foreground">
        <span>Auto</span>
        <ChevronDown className="size-3" aria-hidden="true" />
      </span>
      <Mic className="mx-0.5 size-3.5 text-muted-foreground" aria-hidden="true" />
      <button
        type="submit"
        disabled={p.disabled}
        aria-label={p.submitLabel}
        className={agentsPrimaryButtonClass}
      >
        <ArrowUp aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  </div>
);

const AgentsChatComposer = (p: {
  activeBlocker: AgentBlockerPrompt | null;
  labels: AiChatAgentsScreenLabels;
  onCancelTarget: () => void;
  onResolveBlocker: (blocker: AgentBlockerPrompt, reply: string) => void;
  onSendMessage: (content: string) => void;
}) => {
  const [draft, setDraft] = useState("");
  const pendingTarget = p.activeBlocker && !p.activeBlocker.resolvedReply ? p.activeBlocker : null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    if (pendingTarget) p.onResolveBlocker(pendingTarget, cleaned);
    else p.onSendMessage(cleaned);
    setDraft("");
  };

  return (
    <div data-slot="agents-chat-composer" className="shrink-0 bg-card px-3 pt-1 pb-3">
      {pendingTarget && (
        <ActiveBlockerBanner target={pendingTarget} labels={p.labels} onCancel={p.onCancelTarget} />
      )}
      <form onSubmit={handleSubmit} className={agentsComposerCardClass}>
        <input
          type="text"
          aria-label={p.labels.composerLabel}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={
            pendingTarget ? p.labels.blockerComposerPlaceholder : p.labels.composerPlaceholder
          }
          className={agentsInputClass}
        />
        <ComposerActionBar
          disabled={!draft.trim()}
          submitLabel={pendingTarget ? p.labels.resolveAction : p.labels.sendAction}
        />
      </form>
    </div>
  );
};

interface AgentsNarrowChatPaneProps {
  uid: string;
  messages: readonly AgentChatEntry[];
  blockers: readonly AgentBlockerPrompt[];
  activeBlocker: AgentBlockerPrompt | null;
  labels: AiChatAgentsScreenLabels;
  onSelectBlocker: (blocker: AgentBlockerPrompt) => void;
  onCancelTarget: () => void;
  onResolveBlocker: (blocker: AgentBlockerPrompt, reply: string) => void;
  onSendMessage: (content: string) => void;
}

const AgentsNarrowChatPane = (p: AgentsNarrowChatPaneProps) => (
  <aside
    aria-label={`${p.labels.chatPaneRegion} (${p.uid})`}
    data-slot="agents-chat-pane"
    className="flex min-h-0 flex-col border-b border-border/70 bg-card @[820px]:border-r @[820px]:border-b-0"
  >
    <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3.5">
      <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-foreground">
        <LayoutGrid aria-hidden="true" className="size-3.5 text-signal" />
        <span>{p.labels.chatPaneHeading}</span>
      </div>
      <div className="flex items-center gap-2 text-muted-foreground" aria-hidden="true">
        <Clock className="size-3.5" />
        <SquarePen className="size-3.5" />
      </div>
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={agentsScrollAreaClass}
    >
      <div className="flex flex-col gap-3">
        <AgentsMessageBubbles messages={p.messages} />
        {p.blockers.map((blocker) => (
          <AgentBlockerCard
            key={blocker.id}
            blocker={blocker}
            active={p.activeBlocker?.id === blocker.id}
            labels={p.labels}
            onSelect={() => p.onSelectBlocker(blocker)}
            onQuickResolve={(reply) => p.onResolveBlocker(blocker, reply)}
          />
        ))}
      </div>
    </div>
    <AgentsChatComposer
      activeBlocker={p.activeBlocker}
      labels={p.labels}
      onCancelTarget={p.onCancelTarget}
      onResolveBlocker={p.onResolveBlocker}
      onSendMessage={p.onSendMessage}
    />
  </aside>
);
const EMPTY_AGENTS_DATA: AiChatAgentsScreenData = {
  title: "",
  agents: [],
  blockers: [],
  messages: [],
};

const useAgentsControls = (props: AiChatAgentsScreenBaseProps, model: AiChatAgentsScreenData) => {
  const [statusFilter, setStatusFilter] = useAgentsControlledState<AgentStatusFilter>(
    props.statusFilter,
    props.defaultStatusFilter ?? "all",
    props.onStatusFilterChange,
  );
  const [selectedBlockerId, setSelectedBlockerId] = useAgentsControlledState<string>(
    props.selectedBlockerId,
    props.defaultSelectedBlockerId ?? model.blockers.find((b) => !b.resolvedReply)?.id ?? "",
    undefined,
  );
  const [selectedNodeId, setSelectedNodeId] = useAgentsControlledState<string>(
    props.selectedNodeId,
    props.defaultSelectedNodeId ?? "",
    undefined,
  );
  return {
    statusFilter,
    setStatusFilter,
    selectedBlockerId,
    setSelectedBlockerId,
    selectedNodeId,
    setSelectedNodeId,
  };
};

const useAgentsScreenState = <TSource,>(props: AiChatAgentsScreenProps<TSource>) => {
  const adapted = useAdaptedData<AiChatAgentsScreenData, TSource>(props);
  const model = adapted ?? EMPTY_AGENTS_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENTS_SCREEN_LABELS, ...props.labels }),
    [props.labels],
  );
  const resolvedStatus = resolveDataStatus(props.status, isAgentsScreenDataEmpty(adapted));
  const [resolvedMap, setResolvedMap] = useState<Record<string, string>>({});
  const [extraMessages, setExtraMessages] = useState<AgentChatEntry[]>([]);
  const controls = useAgentsControls(props, model);
  const derived = useMemo(
    () => applyResolvedBlockers(model.agents, model.blockers, resolvedMap),
    [model.agents, model.blockers, resolvedMap],
  );
  const summary = useMemo(() => summarizeAgentsBoard(derived.agents, derived.blockers), [derived]);
  const visibleAgents = useMemo(
    () => filterAgentsByStatus(derived.agents, controls.statusFilter),
    [derived.agents, controls.statusFilter],
  );
  const allMessages = useMemo(
    () => [...model.messages, ...extraMessages],
    [model.messages, extraMessages],
  );
  const activeBlocker = derived.blockers.find((b) => b.id === controls.selectedBlockerId) ?? null;
  const selectedInfo = findSelectedNodeInfo(derived.agents, controls.selectedNodeId);

  return {
    model,
    labels,
    resolvedStatus,
    derived,
    summary,
    visibleAgents,
    allMessages,
    activeBlocker,
    selectedInfo,
    setResolvedMap,
    setExtraMessages,
    ...controls,
  };
};

type AgentsDerivedState = ReturnType<typeof useAgentsScreenState>;

const useAgentsActions = (props: AiChatAgentsScreenBaseProps, s: AgentsDerivedState) => {
  const handleFocusBlocker = (blockerId: string) => {
    const target = s.derived.blockers.find((b) => b.id === blockerId);
    if (!target) return;
    s.setSelectedBlockerId(target.id);
    s.setSelectedNodeId(target.nodeId);
    props.onSelectBlocker?.(target);
  };
  const handleSelectNode = (agent: AgentRunRow, node: AgentTaskNode) => {
    s.setSelectedNodeId(node.id);
    props.onSelectNode?.(agent, node);
    if (node.blockerId) handleFocusBlocker(node.blockerId);
  };
  const handleResolveBlocker = (blocker: AgentBlockerPrompt, reply: string) => {
    s.setResolvedMap((prev) => ({ ...prev, [blocker.id]: reply }));
    s.setExtraMessages((prev) => [
      ...prev,
      {
        id: `resolve-${prev.length + 1}`,
        role: "user",
        content: `[${blocker.agentName}] ${reply}`,
        timestamp: s.labels.justNow,
        blockerId: blocker.id,
      },
    ]);
    const nextPending = s.derived.blockers.find((b) => b.id !== blocker.id && !b.resolvedReply);
    s.setSelectedBlockerId(nextPending?.id ?? "");
    props.onResolveBlocker?.({
      blockerId: blocker.id,
      agentId: blocker.agentId,
      nodeId: blocker.nodeId,
      reply,
    });
  };
  const handleSendMessage = (content: string) => {
    s.setExtraMessages((prev) => [
      ...prev,
      { id: `msg-${prev.length + 1}`, role: "user", content, timestamp: s.labels.justNow },
    ]);
    props.onSendMessage?.(content);
  };
  return { handleFocusBlocker, handleSelectNode, handleResolveBlocker, handleSendMessage };
};

interface AgentsSurfaceProps {
  props: AiChatAgentsScreenBaseProps;
  s: AgentsDerivedState;
  uid: string;
  inShell: boolean;
  formatValue: (v: number) => string;
}

const AgentsSplitWorkspace = ({
  s,
  uid,
  formatValue,
  actions,
}: {
  s: AgentsDerivedState;
  uid: string;
  formatValue: (v: number) => string;
  actions: ReturnType<typeof useAgentsActions>;
}) => (
  <div className="grid min-h-0 flex-1 grid-cols-1 @[820px]:grid-cols-[316px_minmax(0,1fr)]">
    <AgentsNarrowChatPane
      uid={uid}
      messages={s.allMessages}
      blockers={s.derived.blockers}
      activeBlocker={s.activeBlocker}
      labels={s.labels}
      onSelectBlocker={(b) => actions.handleFocusBlocker(b.id)}
      onCancelTarget={() => s.setSelectedBlockerId("")}
      onResolveBlocker={actions.handleResolveBlocker}
      onSendMessage={actions.handleSendMessage}
    />
    <AgentsMatrixBoard
      uid={uid}
      title={s.model.title}
      subtitle={s.model.subtitle}
      runId={s.model.runId}
      summary={s.summary}
      statusFilter={s.statusFilter}
      agents={s.visibleAgents}
      blockers={s.derived.blockers}
      selectedNodeId={s.selectedNodeId}
      selectedInfo={s.selectedInfo}
      labels={s.labels}
      formatValue={formatValue}
      onStatusFilterChange={s.setStatusFilter}
      onSelectNode={actions.handleSelectNode}
      onFocusBlocker={actions.handleFocusBlocker}
    />
  </div>
);

const AgentsScreenSurface = ({ props, s, uid, inShell, formatValue }: AgentsSurfaceProps) => {
  const actions = useAgentsActions(props, s);
  return (
    <div data-slot="ai-chat-agents-screen-body" className={agentsScreenRootVariants({ inShell })}>
      <DataState
        status={s.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <AgentsSplitWorkspace s={s} uid={uid} formatValue={formatValue} actions={actions} />
      </DataState>
    </div>
  );
};

export const AiChatAgentsScreen = <TSource = AiChatAgentsScreenData,>(
  props: AiChatAgentsScreenProps<TSource>,
) => {
  const uid = useId();
  const inShell = Boolean(props.shell);
  const formatValue = props.formatValue ?? defaultFormatAgentsNumber;
  const s = useAgentsScreenState(props);
  const body = (
    <AgentsScreenSurface
      props={props}
      s={s}
      uid={uid}
      inShell={inShell}
      formatValue={formatValue}
    />
  );

  return (
    <div
      {...stripAgentsControlProps(props)}
      data-slot="ai-chat-agents-screen"
      data-status={s.resolvedStatus}
      data-shell={props.shell || "none"}
      aria-busy={s.resolvedStatus === "loading" || undefined}
      className={cn("w-full min-w-0", props.className)}
    >
      {props.shell ? (
        <AppShell
          frame={props.shell}
          data={props.shellData}
          defaultSidebarCollapsed
          showWorkspace={false}
          header={false}
        >
          {body}
        </AppShell>
      ) : (
        body
      )}
    </div>
  );
};
