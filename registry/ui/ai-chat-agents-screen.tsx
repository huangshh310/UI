// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiChatAgentsScreen：窄对话栏配多智能体点阵进度看板。
 * 左侧窄对话流承接协调器对话与智能体阻塞提问并支持直接回复解锁；
 * 右侧展示多智能体并行任务状态点阵（已完成/运行中/阻塞等待/待执行），
 * 点击阻塞节点可定位对应提问并在回复后实时更新节点状态与触发 onResolveBlocker。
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
import { AlertTriangle, CheckCircle2, Cpu, MessageSquare, SendHorizontal, X } from "lucide-react";
import { type ComponentProps, type FormEvent, useCallback, useId, useMemo, useState } from "react";

export const agentsScreenRootVariants = cva(
  "@container box-border flex w-full min-w-0 flex-col overflow-hidden text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-[600px] bg-card",
        false: "h-[680px] min-h-[560px] rounded-2xl border border-border bg-card shadow-xs",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentStatusBadgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      status: {
        done: "bg-success/12 text-success",
        running: "bg-secondary text-info",
        blocked: "bg-warning/14 text-warning",
        pending: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const agentDotNodeVariants = cva(
  "box-border relative inline-flex size-4 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[5px] border p-0 transition-transform duration-(--ui-duration-fast) outline-none hover:scale-110 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      status: {
        done: "border-success bg-success",
        running: "border-ring/50 bg-primary motion-safe:animate-pulse",
        blocked: "border-warning bg-warning",
        pending: "border-border bg-muted",
      },
      selected: {
        true: "ring-2 ring-ring ring-offset-2 ring-offset-card",
        false: "",
      },
    },
    defaultVariants: { status: "pending", selected: false },
  },
);

export const agentsScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto p-3.5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentsFilterButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-transparent px-2 py-1 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-2xs";

export const agentsQuickOptionClass =
  "box-border inline-flex cursor-pointer appearance-none items-center rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const agentsInputClass =
  "box-border h-9 min-w-0 flex-1 rounded-xl border border-border shadow-xs bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const agentsPrimaryButtonClass =
  "box-border inline-flex h-9 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-xl border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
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
    className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3"
  >
    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <h2 className="truncate text-sm font-semibold text-foreground">{p.title}</h2>
        {p.runId && (
          <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
            {p.runId}
          </span>
        )}
      </div>
      {p.subtitle && <p className="mt-0.5 truncate text-xs text-muted-foreground">{p.subtitle}</p>}
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-foreground tabular-nums">
        {p.labels.progressPrefix} {p.formatValue(p.summary.doneNodes)}/
        {p.formatValue(p.summary.totalNodes)}
      </span>
      {p.summary.pendingBlockers > 0 && (
        <span
          data-slot="agents-blocked-counter"
          className="inline-flex items-center gap-1 rounded-full bg-warning/14 px-2.5 py-0.5 text-[11px] font-medium text-warning tabular-nums"
        >
          <AlertTriangle aria-hidden="true" className="size-3" />
          {p.formatValue(p.summary.pendingBlockers)} {p.labels.blockedBadgeSuffix}
        </span>
      )}
      <fieldset className="m-0 inline-flex items-center gap-0.5 rounded-lg border-0 bg-secondary p-0.5">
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

const AgentsMatrixLegend = ({ labels }: { labels: AiChatAgentsScreenLabels }) => (
  <div className="flex flex-wrap items-center gap-4 border-b border-border bg-background px-4 py-2 text-[11px] text-muted-foreground">
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-success" />
      {labels.statusDone}
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-primary" />
      {labels.statusRunning}
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-warning" />
      {labels.statusBlocked}
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className="size-2.5 rounded-[3px] border border-border shadow-xs bg-muted"
      />
      {labels.statusPending}
    </span>
  </div>
);

interface AgentRowCardProps {
  agent: AgentRunRow;
  selectedNodeId: string;
  labels: AiChatAgentsScreenLabels;
  formatValue: (v: number) => string;
  onSelectNode: (agent: AgentRunRow, node: AgentTaskNode) => void;
}

const AgentRowHeader = ({
  agent,
  doneCount,
  blockedNode,
  labels,
  formatValue,
  onSelectNode,
}: {
  agent: AgentRunRow;
  doneCount: number;
  blockedNode?: AgentTaskNode;
  labels: AiChatAgentsScreenLabels;
  formatValue: (v: number) => string;
  onSelectNode: (agent: AgentRunRow, node: AgentTaskNode) => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div className="flex min-w-0 items-center gap-2">
      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground">
        <Cpu aria-hidden="true" className="size-3.5" />
      </span>
      <div className="min-w-0">
        <div className="truncate text-xs font-semibold text-foreground">{agent.name}</div>
        <div className="truncate text-[11px] text-muted-foreground">{agent.role}</div>
      </div>
    </div>
    <div className="flex items-center gap-2">
      <span className="text-[11px] text-muted-foreground tabular-nums">
        {formatValue(doneCount)}/{formatValue(agent.nodes.length)}
      </span>
      <span className={agentStatusBadgeVariants({ status: agent.status })}>
        {getAgentStatusLabel(agent.status, labels)}
      </span>
      {blockedNode && (
        <button
          type="button"
          onClick={() => onSelectNode(agent, blockedNode)}
          className="box-border cursor-pointer appearance-none rounded-md border border-warning bg-warning/14 px-2 py-0.5 text-[11px] font-medium text-warning transition-colors duration-(--ui-duration-fast) outline-none hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          {labels.locateBlockerAction}
        </button>
      )}
    </div>
  </div>
);

const AgentDotGrid = ({
  agent,
  selectedNodeId,
  labels,
  onSelectNode,
}: Omit<AgentRowCardProps, "formatValue">) => (
  <div className="flex flex-wrap items-center gap-2" data-slot="agent-dot-grid">
    {agent.nodes.map((node) => {
      const selected = node.id === selectedNodeId;
      return (
        <button
          key={node.id}
          type="button"
          data-node-status={node.status}
          aria-pressed={selected}
          aria-label={`${agent.name} · ${node.label} (${getAgentStatusLabel(node.status, labels)})`}
          onClick={() => onSelectNode(agent, node)}
          className={agentDotNodeVariants({ status: node.status, selected })}
        />
      );
    })}
  </div>
);

const AgentDotRowCard = ({
  agent,
  selectedNodeId,
  labels,
  formatValue,
  onSelectNode,
}: AgentRowCardProps) => {
  const doneCount = agent.nodes.filter((n) => n.status === "done").length;
  const blockedNode = agent.nodes.find((n) => n.status === "blocked");

  return (
    <div
      data-slot="agent-matrix-row"
      data-agent-status={agent.status}
      className="flex flex-col gap-2.5 rounded-xl border border-border bg-card p-3"
    >
      <AgentRowHeader
        agent={agent}
        doneCount={doneCount}
        blockedNode={blockedNode}
        labels={labels}
        formatValue={formatValue}
        onSelectNode={onSelectNode}
      />
      <AgentDotGrid
        agent={agent}
        selectedNodeId={selectedNodeId}
        labels={labels}
        onSelectNode={onSelectNode}
      />
    </div>
  );
};

interface DetailBarProps {
  selectedInfo: { agent: AgentRunRow; node: AgentTaskNode } | null;
  labels: AiChatAgentsScreenLabels;
  onFocusBlocker: (blockerId: string) => void;
}

const AgentSelectedDetailBar = ({ selectedInfo, labels, onFocusBlocker }: DetailBarProps) => (
  <div
    data-slot="agent-node-detail"
    className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-card px-4 py-2.5 text-xs"
  >
    {selectedInfo ? (
      <>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="font-semibold text-foreground">
            {selectedInfo.agent.name} · {selectedInfo.node.label}
          </span>
          <span className={agentStatusBadgeVariants({ status: selectedInfo.node.status })}>
            {getAgentStatusLabel(selectedInfo.node.status, labels)}
          </span>
          {selectedInfo.node.duration && (
            <span className="font-mono text-[11px] text-muted-foreground">
              {selectedInfo.node.duration}
            </span>
          )}
          {selectedInfo.node.summary && (
            <span className="truncate text-muted-foreground">{selectedInfo.node.summary}</span>
          )}
        </div>
        {selectedInfo.node.status === "blocked" && selectedInfo.node.blockerId && (
          <button
            type="button"
            onClick={() => onFocusBlocker(selectedInfo.node.blockerId!)}
            className="box-border inline-flex shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground outline-none hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {labels.locateBlockerAction}
          </button>
        )}
        {selectedInfo.node.status === "done" && (
          <span className="inline-flex items-center gap-1 text-[11px] text-success">
            <CheckCircle2 aria-hidden="true" className="size-3.5" />
            {labels.statusDone}
          </span>
        )}
      </>
    ) : (
      <span className="text-muted-foreground">{labels.detailEmptyHint}</span>
    )}
  </div>
);

interface AgentsMatrixBoardProps {
  uid: string;
  agents: readonly AgentRunRow[];
  selectedNodeId: string;
  selectedInfo: { agent: AgentRunRow; node: AgentTaskNode } | null;
  labels: AiChatAgentsScreenLabels;
  formatValue: (v: number) => string;
  onSelectNode: (agent: AgentRunRow, node: AgentTaskNode) => void;
  onFocusBlocker: (blockerId: string) => void;
}

const AgentsMatrixBoard = (p: AgentsMatrixBoardProps) => (
  <section
    aria-label={`${p.labels.matrixPaneRegion} (${p.uid})`}
    data-slot="agents-matrix-board"
    className="flex min-h-0 flex-col bg-background"
  >
    <AgentsMatrixLegend labels={p.labels} />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={agentsScrollAreaClass}
    >
      <div className="flex flex-col gap-2.5">
        {p.agents.map((agent) => (
          <AgentDotRowCard
            key={agent.id}
            agent={agent}
            selectedNodeId={p.selectedNodeId}
            labels={p.labels}
            formatValue={p.formatValue}
            onSelectNode={p.onSelectNode}
          />
        ))}
      </div>
    </div>
    <AgentSelectedDetailBar
      selectedInfo={p.selectedInfo}
      labels={p.labels}
      onFocusBlocker={p.onFocusBlocker}
    />
  </section>
);
interface BlockerCardProps {
  blocker: AgentBlockerPrompt;
  active: boolean;
  labels: AiChatAgentsScreenLabels;
  onSelect: () => void;
  onQuickResolve: (reply: string) => void;
}

const BlockerCardHeader = ({
  blocker,
  resolved,
  labels,
  onSelect,
}: {
  blocker: AgentBlockerPrompt;
  resolved: boolean;
  labels: AiChatAgentsScreenLabels;
  onSelect: () => void;
}) => (
  <div className="flex items-center justify-between gap-2">
    <button
      type="button"
      onClick={onSelect}
      className="box-border inline-flex min-w-0 cursor-pointer appearance-none items-center gap-1.5 border-0 bg-transparent p-0 text-left text-xs font-semibold text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {resolved ? (
        <CheckCircle2 aria-hidden="true" className="size-3.5 shrink-0 text-success" />
      ) : (
        <AlertTriangle aria-hidden="true" className="size-3.5 shrink-0 text-warning" />
      )}
      <span className="truncate">
        {blocker.agentName} · {blocker.nodeLabel}
      </span>
    </button>
    <span
      className={cn(
        "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium",
        resolved ? "bg-success/12 text-success" : "bg-card text-warning",
      )}
    >
      {resolved ? labels.blockerResolvedTag : labels.blockerPendingTag}
    </span>
  </div>
);

const BlockerResolutionFooter = ({
  resolvedReply,
  options,
  onQuickResolve,
}: {
  resolvedReply?: string;
  options?: readonly string[];
  onQuickResolve: (reply: string) => void;
}) => {
  if (resolvedReply) {
    return (
      <div className="rounded-lg bg-secondary px-2.5 py-1.5 text-[11px] text-foreground">
        {resolvedReply}
      </div>
    );
  }
  if (!options || options.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onQuickResolve(opt)}
          className={agentsQuickOptionClass}
        >
          {opt}
        </button>
      ))}
    </div>
  );
};

const AgentBlockerCard = ({
  blocker,
  active,
  labels,
  onSelect,
  onQuickResolve,
}: BlockerCardProps) => {
  const resolved = Boolean(blocker.resolvedReply);
  return (
    <div
      data-slot="agent-blocker-card"
      data-blocker-id={blocker.id}
      data-active-blocker={active ? "true" : "false"}
      data-resolved={resolved ? "true" : "false"}
      className={cn(
        "flex flex-col gap-2 rounded-xl border p-3 transition-colors duration-(--ui-duration-fast)",
        resolved ? "border-border bg-background" : "border-warning bg-warning/14",
        active && "ring-2 ring-ring",
      )}
    >
      <BlockerCardHeader
        blocker={blocker}
        resolved={resolved}
        labels={labels}
        onSelect={onSelect}
      />
      <p className="text-xs leading-relaxed text-foreground">{blocker.question}</p>
      <BlockerResolutionFooter
        resolvedReply={blocker.resolvedReply}
        options={blocker.options}
        onQuickResolve={onQuickResolve}
      />
    </div>
  );
};

const AgentsMessageBubbles = ({
  messages,
  labels,
}: {
  messages: readonly AgentChatEntry[];
  labels: AiChatAgentsScreenLabels;
}) => (
  <>
    {messages.map((msg) =>
      msg.role === "user" ? (
        <div key={msg.id} className="flex justify-end">
          <div className="max-w-[88%] rounded-2xl bg-secondary px-3 py-2 text-xs leading-relaxed text-foreground">
            <div className="mb-0.5 flex items-center justify-end gap-1.5 text-[10px] text-muted-foreground">
              <span>{labels.userRole}</span>
              {msg.timestamp && <span>{msg.timestamp}</span>}
            </div>
            <p>{msg.content}</p>
          </div>
        </div>
      ) : (
        <div
          key={msg.id}
          className="rounded-xl border border-border bg-background px-3 py-2 text-xs leading-relaxed text-foreground"
        >
          <div className="mb-0.5 flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span className="font-semibold text-foreground">{labels.coordinatorRole}</span>
            {msg.timestamp && <span>{msg.timestamp}</span>}
          </div>
          <p>{msg.content}</p>
        </div>
      ),
    )}
  </>
);

interface AgentsChatComposerProps {
  activeBlocker: AgentBlockerPrompt | null;
  labels: AiChatAgentsScreenLabels;
  onCancelTarget: () => void;
  onResolveBlocker: (blocker: AgentBlockerPrompt, reply: string) => void;
  onSendMessage: (content: string) => void;
}

const ActiveBlockerBanner = ({
  target,
  labels,
  onCancel,
}: {
  target: AgentBlockerPrompt;
  labels: AiChatAgentsScreenLabels;
  onCancel: () => void;
}) => (
  <div className="mb-2 flex items-center justify-between gap-2 rounded-lg bg-warning/14 px-2.5 py-1 text-[11px] text-warning">
    <span className="truncate font-medium">
      {labels.replyingTargetPrefix}: {target.agentName} · {target.nodeLabel}
    </span>
    <button
      type="button"
      aria-label={labels.cancelTargetAction}
      onClick={onCancel}
      className="box-border inline-flex size-5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-warning outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <X aria-hidden="true" className="size-3.5" />
    </button>
  </div>
);

const AgentsChatComposer = ({
  activeBlocker,
  labels,
  onCancelTarget,
  onResolveBlocker,
  onSendMessage,
}: AgentsChatComposerProps) => {
  const [draft, setDraft] = useState("");
  const pendingTarget = activeBlocker && !activeBlocker.resolvedReply ? activeBlocker : null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    if (pendingTarget) onResolveBlocker(pendingTarget, cleaned);
    else onSendMessage(cleaned);
    setDraft("");
  };

  return (
    <div data-slot="agents-chat-composer" className="border-t border-border bg-card p-3">
      {pendingTarget && (
        <ActiveBlockerBanner target={pendingTarget} labels={labels} onCancel={onCancelTarget} />
      )}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          aria-label={labels.composerLabel}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={
            pendingTarget ? labels.blockerComposerPlaceholder : labels.composerPlaceholder
          }
          className={agentsInputClass}
        />
        <button type="submit" disabled={!draft.trim()} className={agentsPrimaryButtonClass}>
          <SendHorizontal aria-hidden="true" className="size-3.5" />
          <span>{pendingTarget ? labels.resolveAction : labels.sendAction}</span>
        </button>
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
    className="flex min-h-0 flex-col border-b border-border bg-card @[860px]:border-r @[860px]:border-b-0"
  >
    <div className="flex items-center gap-2 border-b border-border px-3.5 py-2.5 text-xs font-semibold text-foreground">
      <MessageSquare aria-hidden="true" className="size-3.5 text-info" />
      <span>{p.labels.chatPaneHeading}</span>
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={agentsScrollAreaClass}
    >
      <div className="flex flex-col gap-3">
        <AgentsMessageBubbles messages={p.messages} labels={p.labels} />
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
  <div className="grid min-h-0 flex-1 grid-cols-1 @[860px]:grid-cols-[minmax(280px,0.38fr)_minmax(0,0.62fr)]">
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
      agents={s.visibleAgents}
      selectedNodeId={s.selectedNodeId}
      selectedInfo={s.selectedInfo}
      labels={s.labels}
      formatValue={formatValue}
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
        <AgentsBoardHeader
          title={s.model.title}
          subtitle={s.model.subtitle}
          runId={s.model.runId}
          summary={s.summary}
          statusFilter={s.statusFilter}
          labels={s.labels}
          formatValue={formatValue}
          onStatusFilterChange={s.setStatusFilter}
        />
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
        <AppShell frame={props.shell} data={props.shellData} showWorkspace={false} header={false}>
          {body}
        </AppShell>
      ) : (
        body
      )}
    </div>
  );
};
