// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentThreadScreen：单线程编排对话页。
 * 顶部连接状态条支持断线重连态并提示“断线期间智能体后台持续运行”，
 * 主体叙事流穿插紧凑任务进度卡、待确认决策卡与折叠为一行的并行工具调用摘要条，
 * 底部持续提供可发送追问的输入框。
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
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Layers,
  ListChecks,
  Loader2,
  RefreshCw,
  Send,
  ShieldAlert,
  Unplug,
  Wifi,
  WifiOff,
  Wrench,
} from "lucide-react";
import {
  type ComponentProps,
  type FormEvent,
  type ReactNode,
  useCallback,
  useId,
  useMemo,
  useState,
} from "react";

export const agentThreadRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      embedded: {
        false: "h-[740px] min-h-[600px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-[600px]",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const agentThreadConnectionBarVariants = cva(
  "flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-xs transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      connectionStatus: {
        connected: "border-border bg-background text-foreground",
        disconnected: "border-warning bg-warning/14 text-warning",
        reconnecting: "border-info/30 bg-info/12 text-info",
      },
    },
    defaultVariants: { connectionStatus: "connected" },
  },
);

export const agentThreadStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        running: "bg-info/12 text-info",
        completed: "bg-success/12 text-success",
        waiting: "bg-muted text-muted-foreground",
        paused: "bg-warning/14 text-warning",
        failed: "bg-destructive/12 text-destructive",
        pending: "bg-warning/14 text-warning",
        resolved: "bg-success/12 text-success",
      },
    },
    defaultVariants: { status: "running" },
  },
);

export const agentThreadBubbleVariants = cva(
  "box-border flex max-w-[85%] flex-col gap-1 rounded-2xl border px-3.5 py-2.5 text-xs leading-relaxed",
  {
    variants: {
      role: {
        user: "ml-auto border-border bg-secondary/75 ring-1 ring-ring/45 text-foreground",
        agent: "mr-auto border-border bg-card text-foreground",
      },
    },
    defaultVariants: { role: "agent" },
  },
);

export const agentThreadDecisionOptionVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-start justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "border-border bg-card text-foreground hover:bg-accent/40",
        true: "border-border bg-secondary/75 ring-1 ring-ring/45 text-foreground ring-1 ring-ring",
      },
      tone: {
        primary: "",
        neutral: "",
        destructive: "border-destructive",
      },
    },
    defaultVariants: { selected: false, tone: "neutral" },
  },
);

export const threadPrimaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const threadSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-[11px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const threadComposerInputClass =
  "box-border h-9 min-w-0 flex-1 rounded-xl border border-border shadow-xs bg-background px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const threadScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
/** 单线程连接状态 */
export type AgentThreadConnectionStatus = "connected" | "disconnected" | "reconnecting";

/** 步骤与工具调用状态 */
export type AgentThreadStepStatus = "completed" | "running" | "waiting" | "failed";

/** 对话消息条目 */
export interface AgentThreadMessageEntry {
  id: string;
  kind: "message";
  role: "user" | "agent";
  author: string;
  timestamp: string;
  content: string;
  model?: string;
}

/** 进度卡内的步骤项 */
export interface AgentThreadProgressStep {
  id: string;
  label: string;
  status: AgentThreadStepStatus;
}

/** 紧凑任务进度卡条目 */
export interface AgentThreadProgressEntry {
  id: string;
  kind: "progress";
  title: string;
  status: "running" | "completed" | "paused" | "failed";
  completedSteps: number;
  totalSteps: number;
  eta?: string;
  steps: readonly AgentThreadProgressStep[];
}

/** 待确认决策卡选项 */
export interface AgentThreadDecisionOption {
  id: string;
  label: string;
  description?: string;
  tone?: "primary" | "neutral" | "destructive";
}

/** 待确认决策卡条目 */
export interface AgentThreadDecisionEntry {
  id: string;
  kind: "decision";
  title: string;
  description: string;
  status: "pending" | "resolved";
  selectedOptionId?: string;
  options: readonly AgentThreadDecisionOption[];
}

/** 并行工具调用批次中的单次调用 */
export interface AgentThreadToolCall {
  id: string;
  toolName: string;
  status: "completed" | "running" | "failed";
  durationMs: number;
  inputSummary: string;
  outputSummary: string;
}

/** 折叠为一行的并行工具调用摘要条 */
export interface AgentThreadToolBatchEntry {
  id: string;
  kind: "tool-batch";
  summary: string;
  timestamp: string;
  totalDurationMs: number;
  calls: readonly AgentThreadToolCall[];
}

/** 对话流中的联合条目类型 */
export type AgentThreadEntry =
  | AgentThreadMessageEntry
  | AgentThreadProgressEntry
  | AgentThreadDecisionEntry
  | AgentThreadToolBatchEntry;

/** AgentThreadScreen 数据模型 */
export interface AgentThreadData {
  threadId?: string;
  title: string;
  subtitle?: string;
  agentName: string;
  connectionStatus?: AgentThreadConnectionStatus;
  entries: readonly AgentThreadEntry[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentThreadLabels extends DataStateLabels {
  streamRegionLabel: string;
  composerRegionLabel: string;
  connectionConnected: string;
  connectionDisconnected: string;
  connectionReconnecting: string;
  backgroundRunningNotice: string;
  reconnectAction: string;
  simulateDisconnectAction: string;
  progressStepsSummary: (completed: string, total: string) => string;
  progressStatusRunning: string;
  progressStatusCompleted: string;
  progressStatusPaused: string;
  progressStatusFailed: string;
  decisionPending: string;
  decisionResolved: string;
  decisionSelectedBadge: string;
  toolBatchSummary: (count: string) => string;
  toolStatusCompleted: string;
  toolStatusRunning: string;
  toolStatusFailed: string;
  toolInputLabel: string;
  toolOutputLabel: string;
  durationLabel: (ms: string) => string;
  composerInputLabel: string;
  composerPlaceholder: string;
  composerOfflineHint: string;
  sendAction: string;
  currentUserAuthor: string;
  justNowTimestamp: string;
}

export interface AgentThreadScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控连接状态 */
  connectionStatus?: AgentThreadConnectionStatus;
  /** 非受控初始连接状态 */
  defaultConnectionStatus?: AgentThreadConnectionStatus;
  /** 点击断线重连按钮时触发 */
  onReconnect?: () => void;
  /** 内部模拟断线或状态变更时触发 */
  onConnectionStatusChange?: (nextStatus: AgentThreadConnectionStatus) => void;
  /** 点击待确认决策卡中的选项时触发 */
  onResolveDecision?: (decisionId: string, optionId: string) => void;
  /** 提交底部追问输入框时触发 */
  onSendMessage?: (message: string) => void;
  /** 受控底部追问输入草稿 */
  draft?: string;
  /** 底部追问输入草稿变更回调 */
  onDraftChange?: (value: string) => void;
  /** 自定义数值与耗时格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentThreadLabels>;
}

export type AgentThreadScreenProps<TSource = AgentThreadData> = AgentThreadScreenBaseProps &
  DataSourceProps<AgentThreadData, TSource>;
export const DEFAULT_AGENT_THREAD_LABELS: AgentThreadLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  streamRegionLabel: "智能体单线程编排对话流",
  composerRegionLabel: "发送追问输入框",
  connectionConnected: "实时连接正常",
  connectionDisconnected: "连接已中断",
  connectionReconnecting: "正在重新建立连接…",
  backgroundRunningNotice: "断线期间智能体后台持续运行",
  reconnectAction: "重新连接",
  simulateDisconnectAction: "模拟断线",
  progressStepsSummary: (completed, total) => `${completed}/${total} 步骤`,
  progressStatusRunning: "执行中",
  progressStatusCompleted: "已完成",
  progressStatusPaused: "已暂停",
  progressStatusFailed: "执行受阻",
  decisionPending: "待确认决策",
  decisionResolved: "已确认决策",
  decisionSelectedBadge: "已选择",
  toolBatchSummary: (count) => `并行调用 ${count} 个工具`,
  toolStatusCompleted: "成功",
  toolStatusRunning: "调用中",
  toolStatusFailed: "失败",
  toolInputLabel: "输入参数",
  toolOutputLabel: "返回结果",
  durationLabel: (ms) => `${ms} ms`,
  composerInputLabel: "向当前线程发送追问",
  composerPlaceholder: "输入追问指令、补充约束或人工干预说明…",
  composerOfflineHint: "当前处于断线态，发送后将在恢复连接时自动投递至后台线程",
  sendAction: "发送追问",
  currentUserAuthor: "我",
  justNowTimestamp: "刚刚",
};

const formatThreadNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const isAgentThreadDataEmpty = (data?: AgentThreadData): boolean => {
  if (!data) return true;
  return data.entries.length === 0;
};

const getThreadConnectionLabel = (
  status: AgentThreadConnectionStatus,
  labels: AgentThreadLabels,
): string => {
  if (status === "disconnected") return labels.connectionDisconnected;
  if (status === "reconnecting") return labels.connectionReconnecting;
  return labels.connectionConnected;
};

const getThreadProgressStatusLabel = (
  status: AgentThreadProgressEntry["status"],
  labels: AgentThreadLabels,
): string => {
  const map: Record<AgentThreadProgressEntry["status"], string> = {
    running: labels.progressStatusRunning,
    completed: labels.progressStatusCompleted,
    paused: labels.progressStatusPaused,
    failed: labels.progressStatusFailed,
  };
  return map[status];
};

const getThreadToolStatusLabel = (
  status: AgentThreadToolCall["status"],
  labels: AgentThreadLabels,
): string => {
  const map: Record<AgentThreadToolCall["status"], string> = {
    completed: labels.toolStatusCompleted,
    running: labels.toolStatusRunning,
    failed: labels.toolStatusFailed,
  };
  return map[status];
};

const computeThreadProgressPercent = (completed: number, total: number): number => {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((completed / total) * 100)));
};

const resolveBatchStatus = (
  calls: readonly AgentThreadToolCall[],
): AgentThreadToolCall["status"] => {
  if (calls.some((call) => call.status === "failed")) return "failed";
  if (calls.some((call) => call.status === "running")) return "running";
  return "completed";
};

const useThreadControlledState = <T,>(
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

const stripAgentThreadProps = (
  props: AgentThreadScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    connectionStatus: _cs,
    defaultConnectionStatus: _dcs,
    onReconnect: _orc,
    onConnectionStatusChange: _ocsc,
    onResolveDecision: _ord,
    onSendMessage: _osm,
    draft: _dr,
    onDraftChange: _odc,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface ThreadConnectionBarProps {
  threadId?: string;
  title: string;
  subtitle?: string;
  agentName: string;
  connectionStatus: AgentThreadConnectionStatus;
  labels: AgentThreadLabels;
  onReconnect: () => void;
  onSimulateDisconnect: () => void;
}

const ThreadConnectionIcon = ({ status }: { status: AgentThreadConnectionStatus }) => {
  if (status === "disconnected")
    return <WifiOff className="size-3.5 shrink-0" aria-hidden="true" />;
  if (status === "reconnecting") {
    return (
      <Loader2
        className="size-3.5 shrink-0 animate-spin motion-reduce:animate-none"
        aria-hidden="true"
      />
    );
  }
  return <Wifi className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
};

const ThreadTitleBar = (
  props: Pick<
    ThreadConnectionBarProps,
    "threadId" | "title" | "subtitle" | "agentName" | "labels" | "onSimulateDisconnect"
  > & { isOffline: boolean },
) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
        <Bot className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 truncate text-sm font-semibold text-foreground">{props.title}</h2>
          {props.threadId && (
            <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              {props.threadId}
            </span>
          )}
        </div>
        <p className="m-0 truncate text-xs text-muted-foreground">
          {props.agentName}
          {props.subtitle ? ` · ${props.subtitle}` : ""}
        </p>
      </div>
    </div>
    {!props.isOffline && (
      <button
        type="button"
        data-slot="agent-thread-simulate-disconnect"
        onClick={props.onSimulateDisconnect}
        className={threadSecondaryButtonClass}
      >
        <Unplug className="size-3" aria-hidden="true" />
        {props.labels.simulateDisconnectAction}
      </button>
    )}
  </div>
);

const ThreadConnectionNoticeBar = ({
  connectionStatus,
  labels,
  onReconnect,
}: Pick<ThreadConnectionBarProps, "connectionStatus" | "labels" | "onReconnect">) => {
  const isOffline = connectionStatus !== "connected";
  return (
    <output
      aria-live="polite"
      data-slot="agent-thread-connection-bar"
      data-connection-status={connectionStatus}
      className={agentThreadConnectionBarVariants({ connectionStatus })}
    >
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <ThreadConnectionIcon status={connectionStatus} />
        <span className="font-semibold">{getThreadConnectionLabel(connectionStatus, labels)}</span>
        {isOffline && <span className="text-foreground">· {labels.backgroundRunningNotice}</span>}
      </div>
      {isOffline && (
        <button
          type="button"
          data-slot="agent-thread-reconnect"
          onClick={onReconnect}
          className={threadPrimaryButtonClass}
        >
          <RefreshCw className="size-3.5" aria-hidden="true" />
          {labels.reconnectAction}
        </button>
      )}
    </output>
  );
};

const ThreadHeaderSection = (props: ThreadConnectionBarProps) => (
  <header data-slot="agent-thread-header" className="shrink-0 bg-card">
    <ThreadTitleBar
      threadId={props.threadId}
      title={props.title}
      subtitle={props.subtitle}
      agentName={props.agentName}
      labels={props.labels}
      isOffline={props.connectionStatus !== "connected"}
      onSimulateDisconnect={props.onSimulateDisconnect}
    />
    <ThreadConnectionNoticeBar
      connectionStatus={props.connectionStatus}
      labels={props.labels}
      onReconnect={props.onReconnect}
    />
  </header>
);
const ThreadStepIcon = ({ status }: { status: AgentThreadStepStatus }) => {
  if (status === "completed") {
    return <CheckCircle2 className="size-3 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "running") {
    return (
      <Loader2
        className="size-3 shrink-0 animate-spin text-info motion-reduce:animate-none"
        aria-hidden="true"
      />
    );
  }
  if (status === "failed") {
    return <AlertTriangle className="size-3 shrink-0 text-destructive" aria-hidden="true" />;
  }
  return <Clock className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />;
};

const ThreadProgressStepsList = ({ steps }: { steps: readonly AgentThreadProgressStep[] }) => (
  <ul className="mt-2.5 mb-0 flex list-none flex-wrap gap-1.5 p-0">
    {steps.map((step) => (
      <li
        key={step.id}
        className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-0.5 text-[11px] text-foreground"
      >
        <ThreadStepIcon status={step.status} />
        <span>{step.label}</span>
      </li>
    ))}
  </ul>
);

const ThreadProgressCard = ({
  entry,
  labels,
  formatValue,
}: {
  entry: AgentThreadProgressEntry;
  labels: AgentThreadLabels;
  formatValue?: (value: number) => string;
}) => {
  const percent = computeThreadProgressPercent(entry.completedSteps, entry.totalSteps);
  return (
    <article
      data-slot="agent-thread-progress-card"
      className="rounded-xl border border-border bg-card p-3 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <ListChecks className="size-3.5 shrink-0 text-info" aria-hidden="true" />
          <h2 className="m-0 truncate text-xs font-semibold text-foreground">{entry.title}</h2>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="font-mono text-[11px] text-muted-foreground">
            {labels.progressStepsSummary(
              formatThreadNumber(entry.completedSteps, formatValue),
              formatThreadNumber(entry.totalSteps, formatValue),
            )}
          </span>
          <span className={agentThreadStatusBadgeVariants({ status: entry.status })}>
            {getThreadProgressStatusLabel(entry.status, labels)}
          </span>
        </div>
      </div>
      <progress aria-label={entry.title} value={percent} max={100} className="sr-only" />
      <div aria-hidden="true" className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          style={{ width: `${percent}%` }}
          className="h-full rounded-full bg-primary transition-all duration-(--ui-duration-fast) motion-reduce:transition-none"
        />
      </div>
      <ThreadProgressStepsList steps={entry.steps} />
      {entry.eta && <p className="mt-2 mb-0 text-[11px] text-muted-foreground">{entry.eta}</p>}
    </article>
  );
};

const ThreadDecisionOptionButton = ({
  option,
  selected,
  selectedBadge,
  onSelect,
}: {
  option: AgentThreadDecisionOption;
  selected: boolean;
  selectedBadge: string;
  onSelect: () => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="agent-thread-decision-option"
    data-option-id={option.id}
    onClick={onSelect}
    className={agentThreadDecisionOptionVariants({ selected, tone: option.tone ?? "neutral" })}
  >
    <span className="min-w-0">
      <span className="block font-medium text-foreground">{option.label}</span>
      {option.description && (
        <span className="mt-0.5 block text-[11px] text-muted-foreground">{option.description}</span>
      )}
    </span>
    {selected && (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-medium text-primary-foreground">
        <Check className="size-3" aria-hidden="true" />
        {selectedBadge}
      </span>
    )}
  </button>
);

const ThreadDecisionCard = ({
  entry,
  resolvedOptionId,
  labels,
  onResolveDecision,
}: {
  entry: AgentThreadDecisionEntry;
  resolvedOptionId?: string;
  labels: AgentThreadLabels;
  onResolveDecision: (decisionId: string, optionId: string) => void;
}) => {
  const chosenId = resolvedOptionId ?? entry.selectedOptionId;
  const resolved = Boolean(chosenId) || entry.status === "resolved";
  return (
    <fieldset
      data-slot="agent-thread-decision-card"
      data-status={resolved ? "resolved" : "pending"}
      className="m-0 rounded-xl border border-warning bg-card p-3 shadow-xs"
    >
      <legend className="sr-only">{entry.title}</legend>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <ShieldAlert className="size-3.5 shrink-0 text-warning" aria-hidden="true" />
          <span className="truncate text-xs font-semibold text-foreground">{entry.title}</span>
        </div>
        <span
          className={agentThreadStatusBadgeVariants({ status: resolved ? "resolved" : "pending" })}
        >
          {resolved ? labels.decisionResolved : labels.decisionPending}
        </span>
      </div>
      <p className="mt-1.5 mb-2.5 text-xs text-muted-foreground">{entry.description}</p>
      <div className="flex flex-col gap-1.5">
        {entry.options.map((option) => (
          <ThreadDecisionOptionButton
            key={option.id}
            option={option}
            selected={chosenId === option.id}
            selectedBadge={labels.decisionSelectedBadge}
            onSelect={() => onResolveDecision(entry.id, option.id)}
          />
        ))}
      </div>
    </fieldset>
  );
};
const ThreadToolCallDetailBox = ({
  call,
  labels,
}: {
  call: AgentThreadToolCall;
  labels: AgentThreadLabels;
}) => (
  <div
    data-slot="agent-thread-tool-call-detail"
    className="grid grid-cols-1 gap-2 border-t border-border px-3 py-2 text-[11px] @[640px]:grid-cols-2"
  >
    <div>
      <span className="block font-semibold text-muted-foreground">{labels.toolInputLabel}</span>
      <pre className="m-0 mt-1 overflow-x-auto rounded-md bg-card p-2 font-mono text-[11px] whitespace-pre-wrap text-foreground">
        {call.inputSummary}
      </pre>
    </div>
    <div>
      <span className="block font-semibold text-muted-foreground">{labels.toolOutputLabel}</span>
      <pre className="m-0 mt-1 overflow-x-auto rounded-md bg-card p-2 font-mono text-[11px] whitespace-pre-wrap text-foreground">
        {call.outputSummary}
      </pre>
    </div>
  </div>
);

const ThreadToolCallItem = ({
  call,
  expanded,
  labels,
  formatValue,
  onToggle,
}: {
  call: AgentThreadToolCall;
  expanded: boolean;
  labels: AgentThreadLabels;
  formatValue?: (value: number) => string;
  onToggle: () => void;
}) => (
  <li className="rounded-lg border border-border bg-background">
    <button
      type="button"
      aria-expanded={expanded}
      data-slot="agent-thread-tool-call"
      data-call-id={call.id}
      onClick={onToggle}
      className="box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-transparent px-2.5 py-2 text-left text-xs outline-none hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
    >
      <span className="flex min-w-0 items-center gap-1.5">
        {expanded ? (
          <ChevronDown className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
        ) : (
          <ChevronRight className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
        <Wrench className="size-3 shrink-0 text-info" aria-hidden="true" />
        <span className="truncate font-mono font-medium text-foreground">{call.toolName}</span>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        <span className="font-mono text-[10px] text-muted-foreground">
          {labels.durationLabel(formatThreadNumber(call.durationMs, formatValue))}
        </span>
        <span className={agentThreadStatusBadgeVariants({ status: call.status })}>
          {getThreadToolStatusLabel(call.status, labels)}
        </span>
      </span>
    </button>
    {expanded && <ThreadToolCallDetailBox call={call} labels={labels} />}
  </li>
);

const ThreadToolBatchToggle = ({
  entry,
  expanded,
  batchStatus,
  labels,
  formatValue,
  onToggle,
}: {
  entry: AgentThreadToolBatchEntry;
  expanded: boolean;
  batchStatus: AgentThreadToolCall["status"];
  labels: AgentThreadLabels;
  formatValue?: (value: number) => string;
  onToggle: () => void;
}) => {
  const toolPreview = entry.calls.map((call) => call.toolName).join(" · ");
  return (
    <button
      type="button"
      aria-expanded={expanded}
      data-slot="agent-thread-tool-batch-toggle"
      onClick={onToggle}
      className="box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-xl border-0 bg-transparent px-3 py-2 text-left text-xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none"
    >
      <span className="flex min-w-0 items-center gap-2">
        {expanded ? (
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        ) : (
          <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
        <Layers className="size-3.5 shrink-0 text-info" aria-hidden="true" />
        <span className="shrink-0 font-semibold text-foreground">
          {labels.toolBatchSummary(formatThreadNumber(entry.calls.length, formatValue))}
        </span>
        <span className="truncate text-[11px] text-muted-foreground">
          {entry.summary || toolPreview}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        <span className="font-mono text-[11px] text-muted-foreground">
          {labels.durationLabel(formatThreadNumber(entry.totalDurationMs, formatValue))}
        </span>
        <span className={agentThreadStatusBadgeVariants({ status: batchStatus })}>
          {getThreadToolStatusLabel(batchStatus, labels)}
        </span>
      </span>
    </button>
  );
};

const ThreadToolBatchBar = ({
  entry,
  labels,
  formatValue,
}: {
  entry: AgentThreadToolBatchEntry;
  labels: AgentThreadLabels;
  formatValue?: (value: number) => string;
}) => {
  const [expanded, setExpanded] = useState(false);
  const [expandedCallId, setExpandedCallId] = useState<string>("");
  const batchStatus = resolveBatchStatus(entry.calls);
  return (
    <div
      data-slot="agent-thread-tool-batch"
      data-expanded={expanded ? "true" : "false"}
      className="rounded-xl border border-border bg-card shadow-xs"
    >
      <ThreadToolBatchToggle
        entry={entry}
        expanded={expanded}
        batchStatus={batchStatus}
        labels={labels}
        formatValue={formatValue}
        onToggle={() => setExpanded((prev) => !prev)}
      />
      {expanded && (
        <ul className="m-0 flex list-none flex-col gap-1.5 border-t border-border p-2.5">
          {entry.calls.map((call) => (
            <ThreadToolCallItem
              key={call.id}
              call={call}
              expanded={expandedCallId === call.id}
              labels={labels}
              formatValue={formatValue}
              onToggle={() => setExpandedCallId((prev) => (prev === call.id ? "" : call.id))}
            />
          ))}
        </ul>
      )}
    </div>
  );
};
const ThreadMessageBubble = ({ entry }: { entry: AgentThreadMessageEntry }) => (
  <article
    data-slot="agent-thread-message"
    data-role={entry.role}
    className={agentThreadBubbleVariants({ role: entry.role })}
  >
    <div className="flex items-center justify-between gap-3 text-[11px] text-muted-foreground">
      <span className="font-semibold text-foreground">{entry.author}</span>
      <span className="flex items-center gap-1.5 font-mono">
        {entry.model && <span>{entry.model}</span>}
        <span>{entry.timestamp}</span>
      </span>
    </div>
    <p className="m-0 whitespace-pre-wrap text-foreground">{entry.content}</p>
  </article>
);

interface ThreadStreamPaneProps {
  regionLabel: string;
  entries: readonly AgentThreadEntry[];
  resolvedDecisions: Readonly<Record<string, string>>;
  labels: AgentThreadLabels;
  formatValue?: (value: number) => string;
  onResolveDecision: (decisionId: string, optionId: string) => void;
}

const ThreadEntryRenderer = ({
  entry,
  resolvedDecisions,
  labels,
  formatValue,
  onResolveDecision,
}: {
  entry: AgentThreadEntry;
  resolvedDecisions: Readonly<Record<string, string>>;
  labels: AgentThreadLabels;
  formatValue?: (value: number) => string;
  onResolveDecision: (decisionId: string, optionId: string) => void;
}) => {
  if (entry.kind === "message") return <ThreadMessageBubble entry={entry} />;
  if (entry.kind === "progress") {
    return <ThreadProgressCard entry={entry} labels={labels} formatValue={formatValue} />;
  }
  if (entry.kind === "decision") {
    const resolvedOptionId = Object.hasOwn(resolvedDecisions, entry.id)
      ? resolvedDecisions[entry.id]
      : undefined;
    return (
      <ThreadDecisionCard
        entry={entry}
        resolvedOptionId={resolvedOptionId}
        labels={labels}
        onResolveDecision={onResolveDecision}
      />
    );
  }
  return <ThreadToolBatchBar entry={entry} labels={labels} formatValue={formatValue} />;
};

const ThreadStreamPane = ({
  regionLabel,
  entries,
  resolvedDecisions,
  labels,
  formatValue,
  onResolveDecision,
}: ThreadStreamPaneProps) => (
  <section
    aria-label={regionLabel}
    data-slot="agent-thread-stream"
    className="flex min-h-0 flex-1 flex-col bg-background"
  >
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={threadScrollAreaClass}
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 p-4">
        {entries.map((entry) => (
          <ThreadEntryRenderer
            key={entry.id}
            entry={entry}
            resolvedDecisions={resolvedDecisions}
            labels={labels}
            formatValue={formatValue}
            onResolveDecision={onResolveDecision}
          />
        ))}
      </div>
    </div>
  </section>
);

interface ThreadComposerBarProps {
  inputId: string;
  regionLabel: string;
  draft: string;
  connectionStatus: AgentThreadConnectionStatus;
  labels: AgentThreadLabels;
  onDraftChange: (next: string) => void;
  onSubmitMessage: () => void;
}

const ThreadComposerBar = ({
  inputId,
  regionLabel,
  draft,
  connectionStatus,
  labels,
  onDraftChange,
  onSubmitMessage,
}: ThreadComposerBarProps) => {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) return;
    onSubmitMessage();
  };

  return (
    <section
      aria-label={regionLabel}
      data-slot="agent-thread-composer"
      className="shrink-0 border-t border-border bg-card px-4 py-3"
    >
      <form onSubmit={handleSubmit} className="mx-auto flex w-full max-w-3xl flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <label htmlFor={inputId} className="sr-only">
            {labels.composerInputLabel}
          </label>
          <input
            id={inputId}
            type="text"
            value={draft}
            onChange={(event) => onDraftChange(event.target.value)}
            placeholder={labels.composerPlaceholder}
            className={threadComposerInputClass}
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            data-slot="agent-thread-send"
            className={threadPrimaryButtonClass}
          >
            <Send className="size-3.5" aria-hidden="true" />
            {labels.sendAction}
          </button>
        </div>
        {connectionStatus !== "connected" && (
          <p className="m-0 text-[11px] text-muted-foreground">{labels.composerOfflineHint}</p>
        )}
      </form>
    </section>
  );
};
const EMPTY_THREAD_DATA: AgentThreadData = {
  title: "",
  agentName: "",
  entries: [],
};

const useAgentThreadState = <TSource,>(props: AgentThreadScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentThreadData, TSource>(props);
  const model = adapted ?? EMPTY_THREAD_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_THREAD_LABELS, ...props.labels }),
    [props.labels],
  );
  const [connectionStatus, setConnectionStatus] = useThreadControlledState(
    props.connectionStatus,
    props.defaultConnectionStatus ?? model.connectionStatus ?? "connected",
    props.onConnectionStatusChange,
  );
  const [draft, setDraft] = useThreadControlledState(props.draft, "", props.onDraftChange);
  const [appendedEntries, setAppendedEntries] = useState<readonly AgentThreadEntry[]>([]);
  const [resolvedDecisions, setResolvedDecisions] = useState<Readonly<Record<string, string>>>({});
  const entries = useMemo(
    () => [...model.entries, ...appendedEntries],
    [model.entries, appendedEntries],
  );

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentThreadDataEmpty(adapted)),
    connectionStatus,
    setConnectionStatus,
    entries,
    resolvedDecisions,
    draft,
    setDraft,
    setAppendedEntries,
    setResolvedDecisions,
  };
};

const createThreadHandlers = <TSource,>(
  props: AgentThreadScreenProps<TSource>,
  state: ReturnType<typeof useAgentThreadState>,
) => ({
  onReconnect: () => {
    state.setConnectionStatus("connected");
    props.onReconnect?.();
  },
  onSimulateDisconnect: () => state.setConnectionStatus("disconnected"),
  onResolveDecision: (decisionId: string, optionId: string) => {
    state.setResolvedDecisions((prev) => ({ ...prev, [decisionId]: optionId }));
    props.onResolveDecision?.(decisionId, optionId);
  },
  onSubmitMessage: () => {
    const trimmed = state.draft.trim();
    if (!trimmed) return;
    state.setAppendedEntries((prev) => [
      ...prev,
      {
        id: `user-followup-${prev.length + 1}`,
        kind: "message",
        role: "user",
        author: state.labels.currentUserAuthor,
        timestamp: state.labels.justNowTimestamp,
        content: trimmed,
      },
    ]);
    state.setDraft("");
    props.onSendMessage?.(trimmed);
  },
});

const ThreadWorkspaceContent = ({
  uid,
  state,
  handlers,
  formatValue,
}: {
  uid: string;
  state: ReturnType<typeof useAgentThreadState>;
  handlers: ReturnType<typeof createThreadHandlers>;
  formatValue?: (value: number) => string;
}) => (
  <>
    <ThreadHeaderSection
      threadId={state.model.threadId}
      title={state.model.title}
      subtitle={state.model.subtitle}
      agentName={state.model.agentName}
      connectionStatus={state.connectionStatus}
      labels={state.labels}
      onReconnect={handlers.onReconnect}
      onSimulateDisconnect={handlers.onSimulateDisconnect}
    />
    <ThreadStreamPane
      regionLabel={`${state.labels.streamRegionLabel} (${uid})`}
      entries={state.entries}
      resolvedDecisions={state.resolvedDecisions}
      labels={state.labels}
      formatValue={formatValue}
      onResolveDecision={handlers.onResolveDecision}
    />
    <ThreadComposerBar
      inputId={`agent-thread-composer-${uid}`}
      regionLabel={`${state.labels.composerRegionLabel} (${uid})`}
      draft={state.draft}
      connectionStatus={state.connectionStatus}
      labels={state.labels}
      onDraftChange={state.setDraft}
      onSubmitMessage={handlers.onSubmitMessage}
    />
  </>
);

const wrapThreadShell = <TSource,>(props: AgentThreadScreenProps<TSource>, content: ReactNode) =>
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

export const AgentThreadScreen = <TSource = AgentThreadData,>(
  props: AgentThreadScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentThreadState(props);
  const handlers = createThreadHandlers(props, state);
  const isEmbedded = Boolean(props.shell);
  const content = (
    <div
      {...stripAgentThreadProps(props)}
      data-slot="agent-thread-screen"
      data-connection-status={state.connectionStatus}
      className={cn(
        agentThreadRootVariants({ embedded: isEmbedded }),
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
        className="min-h-full flex-1"
      >
        <ThreadWorkspaceContent
          uid={uid}
          state={state}
          handlers={handlers}
          formatValue={props.formatValue}
        />
      </DataState>
    </div>
  );

  return wrapThreadShell(props, content);
};
