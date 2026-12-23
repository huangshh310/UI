// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentRunScreen：单次自主智能体运行全流程页（状态控制条、执行计划、可展开工具调用、人工审批卡与可编辑草稿交付区）。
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
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  ListChecks,
  Loader2,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  ShieldAlert,
  Square,
  Wrench,
  X,
} from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useId, useMemo, useState } from "react";

export const agentRunRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[740px] min-h-[560px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-0",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentRunStatusVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      status: {
        running: "bg-signal/10 text-signal",
        awaiting_approval: "bg-warning/14 text-warning",
        paused: "bg-secondary text-foreground",
        completed: "bg-success/12 text-success",
        failed: "bg-destructive/12 text-destructive",
        cancelled: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "running" },
  },
);

export const agentRunRiskVariants = cva(
  "box-border inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      risk: {
        low: "bg-success/12 text-success",
        medium: "bg-warning/14 text-warning",
        high: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { risk: "medium" },
  },
);

export const agentRunToolBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        pending: "bg-secondary text-muted-foreground",
        running: "bg-signal/10 text-signal",
        success: "bg-success/12 text-success",
        error: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const runHairlineCardClass =
  "overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.025)]";

export const runScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const runPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export const runSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export const runDangerButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-destructive shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export const runCodeBlockClass =
  "m-0 max-h-36 overflow-auto rounded-lg bg-secondary/55 p-2.5 font-mono text-[11px] leading-relaxed text-foreground";
/** 单次智能体运行的整体状态 */
export type AgentRunStatus =
  "running" | "awaiting_approval" | "paused" | "completed" | "failed" | "cancelled";

/** 执行计划步骤状态 */
export type AgentRunStepStatus =
  "pending" | "running" | "waiting_approval" | "completed" | "failed";

/** 工具调用执行状态 */
export type AgentRunToolStatus = "pending" | "running" | "success" | "error";

/** 人工审批状态 */
export type AgentRunApprovalStatus = "pending" | "approved" | "rejected";

/** 审批操作风险等级 */
export type AgentRunRiskLevel = "low" | "medium" | "high";

/** 右侧草稿区展示模式 */
export type AgentRunDraftMode = "review" | "edit";

/** 运行顶部摘要指标 */
export interface AgentRunMetrics {
  elapsedLabel?: string;
  tokenCount?: number;
  toolCallCount?: number;
}

/** 分步执行计划条目 */
export interface AgentRunPlanStep {
  id: string;
  title: string;
  status: AgentRunStepStatus;
  summary?: string;
  durationLabel?: string;
}

/** 可展开查看入参/出参的工具调用条目 */
export interface AgentRunToolCall {
  id: string;
  name: string;
  status: AgentRunToolStatus;
  summary?: string;
  durationLabel?: string;
  input?: unknown;
  output?: unknown;
  errorMessage?: string;
}

/** 待用户决策的人工审批卡条目 */
export interface AgentRunApproval {
  id: string;
  title: string;
  description: string;
  risk: AgentRunRiskLevel;
  status: AgentRunApprovalStatus;
  targetPreview?: string;
  referenceHref?: string;
  decisionNote?: string;
}

/** 右侧可审阅/编辑草稿交付物 */
export interface AgentRunDraft {
  id?: string;
  title: string;
  formatLabel?: string;
  versionLabel?: string;
  content: string;
  highlights?: readonly string[];
  accepted?: boolean;
}

/** AgentRunScreen 完整数据模型 */
export interface AgentRunData {
  runId?: string;
  title?: string;
  goal?: string;
  runStatus?: AgentRunStatus;
  metrics?: AgentRunMetrics;
  planSteps?: readonly AgentRunPlanStep[];
  toolCalls?: readonly AgentRunToolCall[];
  approvals?: readonly AgentRunApproval[];
  draft?: AgentRunDraft;
}

/** 组件内部全部可见文案与无障碍标签 */
export interface AgentRunLabels extends DataStateLabels {
  executionRegionLabel: string;
  draftPanelLabel: string;
  planHeading: string;
  toolCallsHeading: string;
  approvalHeading: string;
  draftHeading: string;
  pauseAction: string;
  resumeAction: string;
  cancelAction: string;
  rerunAction: string;
  inputLabel: string;
  outputLabel: string;
  errorLabel: string;
  expandToolLabel: string;
  collapseToolLabel: string;
  approvalCommentLabel: string;
  approvalCommentPlaceholder: string;
  approveAction: string;
  rejectAction: string;
  approvedStateLabel: string;
  rejectedStateLabel: string;
  pendingApprovalLabel: string;
  riskLow: string;
  riskMedium: string;
  riskHigh: string;
  openReferenceLink: string;
  blockedLinkNotice: string;
  reviewModeLabel: string;
  editModeLabel: string;
  draftEditorAriaLabel: string;
  draftModeGroupLabel: string;
  copyDraftAction: string;
  copiedDraftLabel: string;
  acceptDraftAction: string;
  acceptedDraftLabel: string;
  resetDraftAction: string;
  modifiedBadgeLabel: string;
  tokensLabel: (count: string) => string;
  stepsProgressLabel: (done: string, total: string) => string;
  statusRunning: string;
  statusAwaitingApproval: string;
  statusPaused: string;
  statusCompleted: string;
  statusFailed: string;
  statusCancelled: string;
  toolPending: string;
  toolRunning: string;
  toolSuccess: string;
  toolError: string;
}

export interface AgentRunBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态，传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时传递给 AppShell 的外壳数据 */
  shellData?: AppShellData;
  /** 受控运行状态 */
  runStatus?: AgentRunStatus;
  /** 非受控初始运行状态 */
  defaultRunStatus?: AgentRunStatus;
  /** 运行状态变更回调 */
  onRunStatusChange?: (status: AgentRunStatus) => void;
  /** 点击暂停回调 */
  onPause?: () => void;
  /** 点击继续运行回调 */
  onResume?: () => void;
  /** 点击终止运行回调 */
  onCancel?: () => void;
  /** 点击重新运行回调 */
  onRerun?: () => void;
  /** 点击执行计划步骤回调 */
  onSelectStep?: (stepId: string) => void;
  /** 受控展开的工具调用 ID 列表 */
  expandedToolCallIds?: readonly string[];
  /** 非受控初始展开的工具调用 ID 列表 */
  defaultExpandedToolCallIds?: readonly string[];
  /** 展开或折叠工具调用回调 */
  onToggleToolCall?: (toolCallId: string, expanded: boolean) => void;
  /** 人工审批批准回调（附带可选审批意见） */
  onApprove?: (approvalId: string, comment: string) => void;
  /** 人工审批拒绝回调（附带可选审批意见） */
  onReject?: (approvalId: string, comment: string) => void;
  /** 受控右侧草稿展示模式 */
  draftMode?: AgentRunDraftMode;
  /** 非受控右侧草稿初始模式 */
  defaultDraftMode?: AgentRunDraftMode;
  /** 切换审阅/编辑模式回调 */
  onDraftModeChange?: (mode: AgentRunDraftMode) => void;
  /** 受控草稿正文内容 */
  draftContent?: string;
  /** 非受控初始草稿正文 */
  defaultDraftContent?: string;
  /** 编辑草稿正文回调 */
  onDraftChange?: (content: string) => void;
  /** 采纳草稿回调 */
  onAcceptDraft?: (content: string) => void;
  /** 复制草稿回调 */
  onCopyDraft?: (content: string) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentRunLabels>;
}

export type AgentRunScreenProps<TSource = AgentRunData> = AgentRunBaseProps &
  DataSourceProps<AgentRunData, TSource>;
export const DEFAULT_AGENT_RUN_LABELS: AgentRunLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  executionRegionLabel: "智能体运行流程与审批",
  draftPanelLabel: "草稿审阅与交付区",
  planHeading: "执行计划",
  toolCallsHeading: "工具调用记录",
  approvalHeading: "人工审批确认",
  draftHeading: "交付草稿",
  pauseAction: "暂停",
  resumeAction: "继续",
  cancelAction: "终止",
  rerunAction: "重新运行",
  inputLabel: "入参",
  outputLabel: "出参",
  errorLabel: "错误详情",
  expandToolLabel: "展开入参与出参",
  collapseToolLabel: "收起入参与出参",
  approvalCommentLabel: "审批意见",
  approvalCommentPlaceholder: "可选：填写审批说明或修订要求…",
  approveAction: "批准执行",
  rejectAction: "拒绝",
  approvedStateLabel: "已批准",
  rejectedStateLabel: "已拒绝",
  pendingApprovalLabel: "待决策",
  riskLow: "低风险",
  riskMedium: "中风险",
  riskHigh: "高风险",
  openReferenceLink: "查看影响范围文档",
  blockedLinkNotice: "链接协议受限，已阻止跳转",
  reviewModeLabel: "审阅",
  editModeLabel: "编辑",
  draftEditorAriaLabel: "草稿内容编辑器",
  draftModeGroupLabel: "草稿视图模式",
  copyDraftAction: "复制草稿",
  copiedDraftLabel: "已复制",
  acceptDraftAction: "采纳草稿",
  acceptedDraftLabel: "已采纳",
  resetDraftAction: "还原原稿",
  modifiedBadgeLabel: "已修订",
  tokensLabel: (count) => `${count} tokens`,
  stepsProgressLabel: (done, total) => `${done}/${total} 步`,
  statusRunning: "运行中",
  statusAwaitingApproval: "待人工审批",
  statusPaused: "已暂停",
  statusCompleted: "已完成",
  statusFailed: "运行失败",
  statusCancelled: "已终止",
  toolPending: "排队中",
  toolRunning: "调用中",
  toolSuccess: "成功",
  toolError: "失败",
};

const isSafeRunHref = (href?: string): boolean => {
  if (!href) return false;
  const trimmed = href.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const runListLen = (items?: readonly unknown[]): number => items?.length ?? 0;

const firstRunItemId = <T extends { id: string }>(items?: readonly T[]): string =>
  items?.[0]?.id ?? "";

const isAgentRunDataEmpty = (data?: AgentRunData): boolean => {
  if (!data) return true;
  if (data.title || data.draft?.content) return false;
  const total =
    runListLen(data.planSteps) + runListLen(data.toolCalls) + runListLen(data.approvals);
  return total === 0;
};

const formatRunNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const formatToolPayload = (payload: unknown): string => {
  if (payload === undefined) return "";
  if (typeof payload === "string") return payload;
  try {
    return JSON.stringify(payload, null, 2);
  } catch {
    return String(payload);
  }
};

const countCompletedRunSteps = (steps: readonly AgentRunPlanStep[]): number =>
  steps.filter((step) => step.status === "completed").length;

const resolveAgentRunStatusLabel = (status: AgentRunStatus, labels: AgentRunLabels): string => {
  const map: Record<AgentRunStatus, string> = {
    running: labels.statusRunning,
    awaiting_approval: labels.statusAwaitingApproval,
    paused: labels.statusPaused,
    completed: labels.statusCompleted,
    failed: labels.statusFailed,
    cancelled: labels.statusCancelled,
  };
  return map[status];
};

const resolveRunToolStatusLabel = (status: AgentRunToolStatus, labels: AgentRunLabels): string => {
  const map: Record<AgentRunToolStatus, string> = {
    pending: labels.toolPending,
    running: labels.toolRunning,
    success: labels.toolSuccess,
    error: labels.toolError,
  };
  return map[status];
};

const resolveRunRiskLabel = (risk: AgentRunRiskLevel, labels: AgentRunLabels): string => {
  const map: Record<AgentRunRiskLevel, string> = {
    low: labels.riskLow,
    medium: labels.riskMedium,
    high: labels.riskHigh,
  };
  return map[risk];
};

const splitDraftParagraphs = (content: string): readonly string[] =>
  content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

const useRunControlledState = <T,>(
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

const stripRunScreenProps = (props: AgentRunBaseProps & { data?: unknown; adapter?: unknown }) => {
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
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    runStatus: _rs,
    defaultRunStatus: _drs,
    onRunStatusChange: _orsc,
    onPause: _op,
    onResume: _ores,
    onCancel: _oc,
    onRerun: _orr,
    onSelectStep: _oss,
    expandedToolCallIds: _etci,
    defaultExpandedToolCallIds: _detci,
    onToggleToolCall: _ottc,
    onApprove: _oa,
    onReject: _orej,
    draftMode: _dm,
    defaultDraftMode: _ddm,
    onDraftModeChange: _odmc,
    draftContent: _dc,
    defaultDraftContent: _ddc,
    onDraftChange: _odc,
    onAcceptDraft: _oad,
    onCopyDraft: _ocd,
    ...domProps
  } = props;
  return domProps;
};
interface RunStatusBarProps {
  title: string;
  runId?: string;
  goal?: string;
  runStatus: AgentRunStatus;
  metrics?: AgentRunMetrics;
  completedSteps: number;
  totalSteps: number;
  labels: AgentRunLabels;
  formatValue?: (value: number) => string;
  onPause: () => void;
  onResume: () => void;
  onCancel: () => void;
  onRerun: () => void;
}

const RunControlActions = ({
  runStatus,
  labels,
  onPause,
  onResume,
  onCancel,
  onRerun,
}: Pick<
  RunStatusBarProps,
  "runStatus" | "labels" | "onPause" | "onResume" | "onCancel" | "onRerun"
>) => {
  const isActive = runStatus === "running" || runStatus === "awaiting_approval";
  const isPaused = runStatus === "paused";
  const isTerminal =
    runStatus === "completed" || runStatus === "failed" || runStatus === "cancelled";

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      {isActive && (
        <button type="button" onClick={onPause} className={runSecondaryButtonClass}>
          <Pause className="size-3" aria-hidden="true" />
          <span>{labels.pauseAction}</span>
        </button>
      )}
      {isPaused && (
        <button type="button" onClick={onResume} className={runPrimaryButtonClass}>
          <Play className="size-3" aria-hidden="true" />
          <span>{labels.resumeAction}</span>
        </button>
      )}
      {(isActive || isPaused) && (
        <button type="button" onClick={onCancel} className={runDangerButtonClass}>
          <Square className="size-3" aria-hidden="true" />
          <span>{labels.cancelAction}</span>
        </button>
      )}
      {isTerminal && (
        <button type="button" onClick={onRerun} className={runSecondaryButtonClass}>
          <RotateCcw className="size-3" aria-hidden="true" />
          <span>{labels.rerunAction}</span>
        </button>
      )}
    </div>
  );
};

const RunStatusBar = (p: RunStatusBarProps) => (
  <header
    data-slot="agent-run-header"
    className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border/60 bg-card px-5"
  >
    <div className="flex min-w-0 items-center gap-2">
      <span className="shrink-0 text-[12px] text-muted-foreground">运行记录</span>
      <span className="shrink-0 text-[12px] text-muted-foreground/60" aria-hidden="true">
        /
      </span>
      <span className="truncate text-[12.5px] font-medium text-foreground">{p.title}</span>
      <span className={agentRunStatusVariants({ status: p.runStatus })}>
        {resolveAgentRunStatusLabel(p.runStatus, p.labels)}
      </span>
    </div>
    <RunControlActions
      runStatus={p.runStatus}
      labels={p.labels}
      onPause={p.onPause}
      onResume={p.onResume}
      onCancel={p.onCancel}
      onRerun={p.onRerun}
    />
  </header>
);

const progressBarTone = (status: AgentRunStatus): string => {
  if (status === "awaiting_approval") return "bg-warning";
  if (status === "completed") return "bg-success";
  if (status === "failed") return "bg-destructive";
  return "bg-signal";
};

interface RunHeroSummaryProps {
  title: string;
  runId?: string;
  goal?: string;
  runStatus: AgentRunStatus;
  metrics?: AgentRunMetrics;
  completedSteps: number;
  totalSteps: number;
  toolCallCount: number;
  formatValue?: (value: number) => string;
}

const RunHeroKpiStrip = ({
  completedSteps,
  totalSteps,
  toolCallCount,
  metrics,
  formatValue,
}: Pick<
  RunHeroSummaryProps,
  "completedSteps" | "totalSteps" | "toolCallCount" | "metrics" | "formatValue"
>) => {
  const tokenText =
    metrics?.tokenCount !== undefined ? formatRunNumber(metrics.tokenCount, formatValue) : "--";
  const items = [
    {
      label: "步骤进度",
      value: `${formatRunNumber(completedSteps, formatValue)} / ${formatRunNumber(totalSteps, formatValue)}`,
    },
    {
      label: "工具调用",
      value: formatRunNumber(metrics?.toolCallCount ?? toolCallCount, formatValue),
    },
    { label: "运行时长", value: metrics?.elapsedLabel ?? "--" },
    { label: "Token 消耗", value: tokenText },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 pt-1 @[480px]:grid-cols-4">
      {items.map((item) => (
        <div key={item.label}>
          <p className="m-0 text-[11px] text-muted-foreground">{item.label}</p>
          <p className="m-0 mt-0.5 text-[13px] font-semibold text-foreground tabular-nums">
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
};

const RunHeroSummary = (p: RunHeroSummaryProps) => {
  const pct = p.totalSteps > 0 ? Math.round((p.completedSteps / p.totalSteps) * 100) : 0;
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        {(p.runId || p.goal) && (
          <p className="m-0 flex flex-wrap items-center gap-1.5 text-[11.5px] text-muted-foreground">
            {p.runId && <span className="font-mono text-[11px]">{p.runId}</span>}
            {p.runId && p.goal && <span aria-hidden="true">·</span>}
            {p.goal && <span className="truncate">{p.goal}</span>}
          </p>
        )}
        <h2 className="m-0 text-[18px] font-semibold tracking-tight text-foreground">{p.title}</h2>
      </div>
      <div className="h-[3px] w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-(--ui-duration-normal)",
            progressBarTone(p.runStatus),
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
      <RunHeroKpiStrip
        completedSteps={p.completedSteps}
        totalSteps={p.totalSteps}
        toolCallCount={p.toolCallCount}
        metrics={p.metrics}
        formatValue={p.formatValue}
      />
    </div>
  );
};

const RunScreenHeader = <TSource,>({
  props,
  model,
  labels,
  runStatus,
  setRunStatus,
}: {
  props: AgentRunScreenProps<TSource>;
  model: AgentRunData;
  labels: AgentRunLabels;
  runStatus: AgentRunStatus;
  setRunStatus: (next: AgentRunStatus) => void;
}) => {
  const planSteps = model.planSteps ?? [];
  return (
    <RunStatusBar
      title={model.title ?? labels.planHeading}
      runId={model.runId}
      goal={model.goal}
      runStatus={runStatus}
      metrics={model.metrics}
      completedSteps={countCompletedRunSteps(planSteps)}
      totalSteps={planSteps.length}
      labels={labels}
      formatValue={props.formatValue}
      onPause={() => {
        setRunStatus("paused");
        props.onPause?.();
      }}
      onResume={() => {
        setRunStatus("running");
        props.onResume?.();
      }}
      onCancel={() => {
        setRunStatus("cancelled");
        props.onCancel?.();
      }}
      onRerun={() => {
        setRunStatus("running");
        props.onRerun?.();
      }}
    />
  );
};
const RunStepMarker = ({ status, index }: { status: AgentRunStepStatus; index: number }) => {
  if (status === "completed") {
    return (
      <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-signal text-white">
        <Check className="size-2.5 stroke-[2.5]" aria-hidden="true" />
      </span>
    );
  }
  if (status === "running") {
    return <Loader2 className="size-4 shrink-0 animate-spin text-signal" aria-hidden="true" />;
  }
  if (status === "waiting_approval") {
    return (
      <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-warning/16 text-warning">
        <Clock className="size-2.5" aria-hidden="true" />
      </span>
    );
  }
  if (status === "failed") {
    return <CircleAlert className="size-4 shrink-0 text-destructive" aria-hidden="true" />;
  }
  return (
    <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-[10px] text-muted-foreground">
      {index + 1}
    </span>
  );
};

interface RunPlanSectionProps {
  steps: readonly AgentRunPlanStep[];
  selectedStepId: string;
  elapsedLabel?: string;
  labels: AgentRunLabels;
  onSelectStep: (stepId: string) => void;
}

const RunPlanStepRow = ({
  step,
  index,
  active,
  onSelect,
}: {
  step: AgentRunPlanStep;
  index: number;
  active: boolean;
  onSelect: (stepId: string) => void;
}) => (
  <li>
    <button
      type="button"
      aria-pressed={active}
      onClick={() => onSelect(step.id)}
      className={cn(
        "box-border flex w-full cursor-pointer appearance-none items-start gap-2.5 border-0 px-4 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        active ? "bg-secondary/55" : "bg-transparent hover:bg-secondary/35",
      )}
    >
      <span className="mt-0.5">
        <RunStepMarker status={step.status} index={index} />
      </span>
      <span className="min-w-0 flex-1 space-y-0.5">
        <span className="flex items-center justify-between gap-2">
          <span
            className={cn(
              "truncate text-[12.5px] font-medium",
              step.status === "pending" ? "text-muted-foreground" : "text-foreground",
            )}
          >
            {step.title}
          </span>
          {step.durationLabel && (
            <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
              {step.durationLabel}
            </span>
          )}
        </span>
        {step.summary && (
          <span className="block text-[11.5px] leading-snug text-muted-foreground">
            {step.summary}
          </span>
        )}
      </span>
    </button>
  </li>
);

const RunPlanSection = (p: RunPlanSectionProps) => {
  if (p.steps.length === 0) return null;
  return (
    <section data-slot="agent-run-plan" className={runHairlineCardClass}>
      <div className="flex items-center justify-between gap-2 border-b border-border/60 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <ListChecks className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <h3 className="m-0 text-[12px] font-semibold text-foreground">{p.labels.planHeading}</h3>
        </div>
        <span className="text-[11px] text-muted-foreground tabular-nums">{p.steps.length} 步</span>
      </div>
      <ol className="m-0 list-none divide-y divide-border/50 p-0">
        {p.steps.map((step, index) => (
          <RunPlanStepRow
            key={step.id}
            step={step}
            index={index}
            active={step.id === p.selectedStepId}
            onSelect={p.onSelectStep}
          />
        ))}
      </ol>
      {p.elapsedLabel && (
        <div className="flex items-center justify-between border-t border-border/60 bg-secondary/30 px-4 py-2 text-[11px] text-muted-foreground">
          <span>{p.labels.planHeading}</span>
          <span className="font-mono tabular-nums">{p.elapsedLabel}</span>
        </div>
      )}
    </section>
  );
};

const RunToolCallDetail = ({
  call,
  labels,
}: {
  call: AgentRunToolCall;
  labels: AgentRunLabels;
}) => {
  const inputText = formatToolPayload(call.input);
  const outputText = formatToolPayload(call.output);

  return (
    <div className="space-y-2 border-t border-border/60 bg-secondary/25 px-4 py-2.5">
      {inputText && (
        <div className="space-y-1">
          <p className="m-0 text-[11px] font-medium text-muted-foreground">{labels.inputLabel}</p>
          <pre className={runCodeBlockClass}>{inputText}</pre>
        </div>
      )}
      {outputText && (
        <div className="space-y-1">
          <p className="m-0 text-[11px] font-medium text-muted-foreground">{labels.outputLabel}</p>
          <pre className={runCodeBlockClass}>{outputText}</pre>
        </div>
      )}
      {call.errorMessage && (
        <div className="space-y-1">
          <p className="m-0 text-[11px] font-medium text-destructive">{labels.errorLabel}</p>
          <p className="m-0 rounded-lg bg-destructive/10 px-2.5 py-1.5 text-xs text-destructive">
            {call.errorMessage}
          </p>
        </div>
      )}
    </div>
  );
};

const RunToolCallItem = ({
  call,
  expanded,
  labels,
  onToggle,
}: {
  call: AgentRunToolCall;
  expanded: boolean;
  labels: AgentRunLabels;
  onToggle: (id: string, next: boolean) => void;
}) => (
  <li>
    <button
      type="button"
      aria-expanded={expanded}
      aria-label={`${call.name} ${expanded ? labels.collapseToolLabel : labels.expandToolLabel}`}
      onClick={() => onToggle(call.id, !expanded)}
      className="box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 border-0 bg-transparent px-4 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/35 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <span className="flex min-w-0 items-center gap-2">
        {expanded ? (
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        ) : (
          <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
        <span className="truncate rounded bg-secondary/80 px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground">
          {call.name}
        </span>
        {call.summary && (
          <span className="hidden truncate text-[12px] text-muted-foreground @[520px]:inline">
            {call.summary}
          </span>
        )}
      </span>
      <span className="flex shrink-0 items-center gap-2">
        {call.durationLabel && (
          <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
            {call.durationLabel}
          </span>
        )}
        <span className={agentRunToolBadgeVariants({ status: call.status })}>
          {resolveRunToolStatusLabel(call.status, labels)}
        </span>
      </span>
    </button>
    {expanded && <RunToolCallDetail call={call} labels={labels} />}
  </li>
);

interface RunToolCallsSectionProps {
  toolCalls: readonly AgentRunToolCall[];
  expandedIds: readonly string[];
  labels: AgentRunLabels;
  formatValue?: (value: number) => string;
  onToggleToolCall: (toolCallId: string, expanded: boolean) => void;
}

const RunToolCallsSection = ({
  toolCalls,
  expandedIds,
  labels,
  formatValue,
  onToggleToolCall,
}: RunToolCallsSectionProps) => {
  if (toolCalls.length === 0) return null;
  return (
    <section data-slot="agent-run-tools" className={runHairlineCardClass}>
      <div className="flex items-center justify-between gap-2 border-b border-border/60 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <Wrench className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <h3 className="m-0 text-[12px] font-semibold text-foreground">
            {labels.toolCallsHeading}
          </h3>
        </div>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {formatRunNumber(toolCalls.length, formatValue)} 次调用
        </span>
      </div>
      <ul className="m-0 list-none divide-y divide-border/50 p-0">
        {toolCalls.map((call) => (
          <RunToolCallItem
            key={call.id}
            call={call}
            expanded={expandedIds.includes(call.id)}
            labels={labels}
            onToggle={onToggleToolCall}
          />
        ))}
      </ul>
    </section>
  );
};
interface RunApprovalOverride {
  status: AgentRunApprovalStatus;
  comment: string;
}

const ApprovalDecisionBadge = ({
  status,
  labels,
}: {
  status: AgentRunApprovalStatus;
  labels: AgentRunLabels;
}) => {
  if (status === "approved") {
    return (
      <span className="rounded-full bg-success/12 px-2 py-0.5 text-[10.5px] font-medium text-success">
        {labels.approvedStateLabel}
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span className="rounded-full bg-destructive/12 px-2 py-0.5 text-[10.5px] font-medium text-destructive">
        {labels.rejectedStateLabel}
      </span>
    );
  }
  return (
    <span className="rounded-full bg-warning/14 px-2 py-0.5 text-[10.5px] font-medium text-warning">
      {labels.pendingApprovalLabel}
    </span>
  );
};

const RunApprovalReference = ({ href, labels }: { href?: string; labels: AgentRunLabels }) => {
  if (!href) return null;
  if (isSafeRunHref(href)) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-[11px] font-medium text-signal underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span>{labels.openReferenceLink}</span>
        <ExternalLink className="size-3" aria-hidden="true" />
      </a>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] text-warning">
      <ShieldAlert className="size-3" aria-hidden="true" />
      <span>{labels.blockedLinkNotice}</span>
    </span>
  );
};

const RunApprovalFooter = ({
  isPending,
  comment,
  finalNote,
  labels,
  onCommentChange,
  onApprove,
  onReject,
}: {
  isPending: boolean;
  comment: string;
  finalNote?: string;
  labels: AgentRunLabels;
  onCommentChange: (value: string) => void;
  onApprove: () => void;
  onReject: () => void;
}) => {
  if (!isPending) {
    if (!finalNote) return null;
    return (
      <p className="m-0 rounded-lg bg-secondary/60 px-2.5 py-1.5 text-[11.5px] text-muted-foreground">
        {labels.approvalCommentLabel}：{finalNote}
      </p>
    );
  }
  return (
    <div className="space-y-2 pt-1">
      <input
        type="text"
        value={comment}
        onChange={(event) => onCommentChange(event.target.value)}
        placeholder={labels.approvalCommentPlaceholder}
        aria-label={labels.approvalCommentLabel}
        className="box-border h-8 w-full rounded-lg border-0 bg-card px-2.5 text-[11.5px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus:shadow-[0_0_0_1px_var(--ui-ring)]"
      />
      <div className="flex items-center justify-end gap-1.5">
        <button type="button" onClick={onReject} className={runSecondaryButtonClass}>
          <X className="size-3" aria-hidden="true" />
          <span>{labels.rejectAction}</span>
        </button>
        <button type="button" onClick={onApprove} className={runPrimaryButtonClass}>
          <Check className="size-3" aria-hidden="true" />
          <span>{labels.approveAction}</span>
        </button>
      </div>
    </div>
  );
};

const RunApprovalHeader = ({
  approval,
  effectiveStatus,
  labels,
}: {
  approval: AgentRunApproval;
  effectiveStatus: AgentRunApprovalStatus;
  labels: AgentRunLabels;
}) => (
  <div className="flex items-center justify-between gap-2">
    <span className={agentRunRiskVariants({ risk: approval.risk })}>
      {resolveRunRiskLabel(approval.risk, labels)}
    </span>
    <ApprovalDecisionBadge status={effectiveStatus} labels={labels} />
  </div>
);

interface RunApprovalCardProps {
  approval: AgentRunApproval;
  override?: RunApprovalOverride;
  labels: AgentRunLabels;
  onApprove: (id: string, comment: string) => void;
  onReject: (id: string, comment: string) => void;
}

const RunApprovalCard = (p: RunApprovalCardProps) => {
  const [comment, setComment] = useState(p.approval.decisionNote ?? "");
  const effectiveStatus = p.override?.status ?? p.approval.status;
  const finalNote = p.override?.comment ?? p.approval.decisionNote;
  const isPending = effectiveStatus === "pending";

  return (
    <article
      data-slot="agent-run-approval-card"
      data-status={effectiveStatus}
      className={cn(
        "space-y-2.5 rounded-xl bg-card p-3",
        isPending
          ? "shadow-[0_0_0_1px_var(--ui-warning),0_1px_3px_rgba(0,0,0,0.03)]"
          : "shadow-[0_0_0_0.5px_var(--ui-border)]",
      )}
    >
      <RunApprovalHeader
        approval={p.approval}
        effectiveStatus={effectiveStatus}
        labels={p.labels}
      />
      <div className="space-y-1">
        <h4 className="m-0 text-[12.5px] font-semibold leading-snug text-foreground">
          {p.approval.title}
        </h4>
        <p className="m-0 text-[11.5px] leading-relaxed text-muted-foreground">
          {p.approval.description}
        </p>
      </div>
      {p.approval.targetPreview && (
        <pre className="m-0 overflow-x-auto rounded-lg bg-secondary/50 px-2.5 py-2 font-mono text-[10.5px] leading-relaxed text-foreground">
          {p.approval.targetPreview}
        </pre>
      )}
      <RunApprovalReference href={p.approval.referenceHref} labels={p.labels} />
      <RunApprovalFooter
        isPending={isPending}
        comment={comment}
        finalNote={finalNote}
        labels={p.labels}
        onCommentChange={setComment}
        onApprove={() => p.onApprove(p.approval.id, comment.trim())}
        onReject={() => p.onReject(p.approval.id, comment.trim())}
      />
    </article>
  );
};

interface RunApprovalSectionProps {
  approvals: readonly AgentRunApproval[];
  overrides: Readonly<Record<string, RunApprovalOverride>>;
  labels: AgentRunLabels;
  onApprove: (id: string, comment: string) => void;
  onReject: (id: string, comment: string) => void;
}

const RunApprovalSection = ({
  approvals,
  overrides,
  labels,
  onApprove,
  onReject,
}: RunApprovalSectionProps) => {
  if (approvals.length === 0) return null;
  return (
    <section data-slot="agent-run-approvals" className="space-y-2">
      <h3 className="m-0 text-[11.5px] font-medium text-muted-foreground">
        {labels.approvalHeading}
      </h3>
      <div className="space-y-2.5">
        {approvals.map((approval) => (
          <RunApprovalCard
            key={approval.id}
            approval={approval}
            override={Object.hasOwn(overrides, approval.id) ? overrides[approval.id] : undefined}
            labels={labels}
            onApprove={onApprove}
            onReject={onReject}
          />
        ))}
      </div>
    </section>
  );
};
const copyRunTextSafely = (text: string) => {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    void navigator.clipboard.writeText(text).catch(() => {});
  }
};

const useRunToolExpansion = <TSource,>(
  props: AgentRunScreenProps<TSource>,
  model: AgentRunData,
) => {
  const initialExpanded = useMemo(
    () => props.defaultExpandedToolCallIds ?? (model.toolCalls?.[0] ? [model.toolCalls[0].id] : []),
    [props.defaultExpandedToolCallIds, model.toolCalls],
  );
  const [internalExpanded, setInternalExpanded] = useState<readonly string[]>(initialExpanded);
  const expandedIds = props.expandedToolCallIds ?? internalExpanded;

  const toggleToolCall = (toolCallId: string, expanded: boolean) => {
    if (props.expandedToolCallIds === undefined) {
      setInternalExpanded((prev) =>
        expanded ? [...prev, toolCallId] : prev.filter((id) => id !== toolCallId),
      );
    }
    props.onToggleToolCall?.(toolCallId, expanded);
  };
  return { expandedIds, toggleToolCall };
};

const useRunDraftState = <TSource,>(props: AgentRunScreenProps<TSource>, model: AgentRunData) => {
  const [draftMode, setDraftMode] = useRunControlledState(
    props.draftMode,
    props.defaultDraftMode ?? "review",
    props.onDraftModeChange,
  );
  const [draftContent, setDraftContent] = useRunControlledState(
    props.draftContent,
    props.defaultDraftContent ?? model.draft?.content ?? "",
    props.onDraftChange,
  );
  const [accepted, setAccepted] = useState(Boolean(model.draft?.accepted));
  const [copied, setCopied] = useState(false);
  return {
    draftMode,
    setDraftMode,
    draftContent,
    setDraftContent,
    accepted,
    setAccepted,
    copied,
    setCopied,
  };
};

const DraftModeToggle = ({
  mode,
  labels,
  onChange,
}: {
  mode: AgentRunDraftMode;
  labels: AgentRunLabels;
  onChange: (next: AgentRunDraftMode) => void;
}) => (
  <fieldset className="m-0 inline-flex items-center gap-0.5 rounded-lg border-0 bg-secondary/80 p-0.5">
    <legend className="sr-only">{labels.draftModeGroupLabel}</legend>
    <button
      type="button"
      aria-pressed={mode === "review"}
      onClick={() => onChange("review")}
      className={cn(
        "box-border inline-flex h-6 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 px-2 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        mode === "review"
          ? "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
          : "bg-transparent text-muted-foreground hover:text-foreground",
      )}
    >
      <Eye className="size-3" aria-hidden="true" />
      <span>{labels.reviewModeLabel}</span>
    </button>
    <button
      type="button"
      aria-pressed={mode === "edit"}
      onClick={() => onChange("edit")}
      className={cn(
        "box-border inline-flex h-6 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 px-2 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        mode === "edit"
          ? "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
          : "bg-transparent text-muted-foreground hover:text-foreground",
      )}
    >
      <Pencil className="size-3" aria-hidden="true" />
      <span>{labels.editModeLabel}</span>
    </button>
  </fieldset>
);

const DraftReviewContent = ({
  content,
  highlights,
}: {
  content: string;
  highlights?: readonly string[];
}) => {
  const blocks = splitDraftParagraphs(content);
  return (
    <div className="space-y-2.5">
      {highlights && highlights.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {highlights.map((item) => (
            <span
              key={item}
              className="rounded-md bg-secondary/75 px-2 py-0.5 text-[10.5px] font-medium text-foreground"
            >
              {item}
            </span>
          ))}
        </div>
      )}
      <div className="space-y-2 text-[12px] leading-relaxed text-foreground">
        {blocks.map((block, index) => (
          <p key={`${index}-${block.slice(0, 16)}`} className="m-0 whitespace-pre-line">
            {block}
          </p>
        ))}
      </div>
    </div>
  );
};

interface RunDraftPaneProps {
  draft: AgentRunDraft;
  content: string;
  mode: AgentRunDraftMode;
  modified: boolean;
  accepted: boolean;
  copied: boolean;
  panelAriaLabel: string;
  labels: AgentRunLabels;
  onModeChange: (mode: AgentRunDraftMode) => void;
  onContentChange: (next: string) => void;
  onReset: () => void;
  onCopy: () => void;
  onAccept: () => void;
}

const RunDraftHeader = (p: {
  draft: AgentRunDraft;
  mode: AgentRunDraftMode;
  modified: boolean;
  accepted: boolean;
  labels: AgentRunLabels;
  onModeChange: (mode: AgentRunDraftMode) => void;
}) => (
  <div className="flex items-center justify-between gap-2 border-b border-border/60 px-3 py-2.5">
    <div className="min-w-0 space-y-0.5">
      <div className="flex items-center gap-1.5">
        <FileText className="size-3.5 shrink-0 text-signal" aria-hidden="true" />
        <h3 className="m-0 truncate text-[12px] font-semibold text-foreground">{p.draft.title}</h3>
      </div>
      <div className="flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
        {p.draft.formatLabel && <span className="font-mono">{p.draft.formatLabel}</span>}
        {p.draft.versionLabel && <span className="font-mono">· {p.draft.versionLabel}</span>}
        {p.modified && (
          <span className="rounded-full bg-warning/14 px-1.5 py-0.5 font-medium text-warning">
            {p.labels.modifiedBadgeLabel}
          </span>
        )}
        {p.accepted && (
          <span className="rounded-full bg-success/12 px-1.5 py-0.5 font-medium text-success">
            {p.labels.acceptedDraftLabel}
          </span>
        )}
      </div>
    </div>
    <DraftModeToggle mode={p.mode} labels={p.labels} onChange={p.onModeChange} />
  </div>
);

const RunDraftFooter = (p: {
  modified: boolean;
  copied: boolean;
  accepted: boolean;
  labels: AgentRunLabels;
  onReset: () => void;
  onCopy: () => void;
  onAccept: () => void;
}) => (
  <div className="flex items-center justify-between gap-2 border-t border-border/60 bg-secondary/25 px-3 py-2">
    <div>
      {p.modified && (
        <button type="button" onClick={p.onReset} className={runSecondaryButtonClass}>
          <RotateCcw className="size-3" aria-hidden="true" />
          <span>{p.labels.resetDraftAction}</span>
        </button>
      )}
    </div>
    <div className="flex items-center gap-1.5">
      <button type="button" onClick={p.onCopy} className={runSecondaryButtonClass}>
        {p.copied ? (
          <Check className="size-3 text-success" aria-hidden="true" />
        ) : (
          <Copy className="size-3" aria-hidden="true" />
        )}
        <span>{p.copied ? p.labels.copiedDraftLabel : p.labels.copyDraftAction}</span>
      </button>
      <button type="button" onClick={p.onAccept} className={runPrimaryButtonClass}>
        <Check className="size-3" aria-hidden="true" />
        <span>{p.accepted ? p.labels.acceptedDraftLabel : p.labels.acceptDraftAction}</span>
      </button>
    </div>
  </div>
);

const RunDraftPane = (p: RunDraftPaneProps) => (
  <section aria-label={p.panelAriaLabel} data-slot="agent-run-draft" className="space-y-2">
    <h3 className="m-0 text-[11.5px] font-medium text-muted-foreground">草稿交付</h3>
    <div className={runHairlineCardClass}>
      <RunDraftHeader
        draft={p.draft}
        mode={p.mode}
        modified={p.modified}
        accepted={p.accepted}
        labels={p.labels}
        onModeChange={p.onModeChange}
      />
      <div className="p-3">
        {p.mode === "review" ? (
          <DraftReviewContent content={p.content} highlights={p.draft.highlights} />
        ) : (
          <textarea
            value={p.content}
            onChange={(event) => p.onContentChange(event.target.value)}
            aria-label={p.labels.draftEditorAriaLabel}
            className="box-border min-h-[200px] w-full resize-y rounded-lg border-0 bg-secondary/35 p-2.5 font-mono text-[11.5px] leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none focus:shadow-[0_0_0_1px_var(--ui-ring)]"
          />
        )}
      </div>
      <RunDraftFooter
        modified={p.modified}
        copied={p.copied}
        accepted={p.accepted}
        labels={p.labels}
        onReset={p.onReset}
        onCopy={p.onCopy}
        onAccept={p.onAccept}
      />
    </div>
  </section>
);
const useRunScreenBindings = <TSource,>(props: AgentRunScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentRunData, TSource>(props);
  const model = useMemo<AgentRunData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo(() => ({ ...DEFAULT_AGENT_RUN_LABELS, ...props.labels }), [props.labels]);
  const resolvedStatus = resolveDataStatus(props.status, isAgentRunDataEmpty(adapted));
  const [runStatus, setRunStatus] = useRunControlledState<AgentRunStatus>(
    props.runStatus,
    props.defaultRunStatus ?? model.runStatus ?? "running",
    props.onRunStatusChange,
  );
  const [selectedStepId, setSelectedStepId] = useState(firstRunItemId(model.planSteps));
  const [approvalOverrides, setApprovalOverrides] = useState<Record<string, RunApprovalOverride>>(
    {},
  );
  const draft = useRunDraftState(props, model);
  const tools = useRunToolExpansion(props, model);
  return {
    model,
    labels,
    resolvedStatus,
    runStatus,
    setRunStatus,
    selectedStepId,
    setSelectedStepId,
    approvalOverrides,
    setApprovalOverrides,
    ...draft,
    ...tools,
  };
};

type RunBindings = ReturnType<typeof useRunScreenBindings>;

const useRunDraftHandlers = <TSource,>(props: AgentRunScreenProps<TSource>, b: RunBindings) => {
  const originalDraft = b.model.draft?.content ?? "";
  return {
    modified: b.draftContent !== originalDraft,
    onContentChange: (next: string) => {
      b.setDraftContent(next);
      b.setCopied(false);
    },
    onReset: () => {
      b.setDraftContent(originalDraft);
      b.setAccepted(false);
    },
    onCopy: () => {
      copyRunTextSafely(b.draftContent);
      b.setCopied(true);
      props.onCopyDraft?.(b.draftContent);
    },
    onAccept: () => {
      b.setAccepted(true);
      props.onAcceptDraft?.(b.draftContent);
    },
  };
};

const RunRightDetailsContent = <TSource,>({
  props,
  b,
  uid,
}: {
  props: AgentRunScreenProps<TSource>;
  b: RunBindings;
  uid: string;
}) => {
  const draftHandlers = useRunDraftHandlers(props, b);
  const handleDecision = (approvalId: string, status: "approved" | "rejected", comment: string) => {
    b.setApprovalOverrides((prev) => ({ ...prev, [approvalId]: { status, comment } }));
    if (status === "approved") props.onApprove?.(approvalId, comment);
    else props.onReject?.(approvalId, comment);
  };
  return (
    <div className="space-y-4">
      <RunApprovalSection
        approvals={b.model.approvals ?? []}
        overrides={b.approvalOverrides}
        labels={b.labels}
        onApprove={(id, note) => handleDecision(id, "approved", note)}
        onReject={(id, note) => handleDecision(id, "rejected", note)}
      />
      {b.model.draft && (
        <RunDraftPane
          draft={b.model.draft}
          content={b.draftContent}
          mode={b.draftMode}
          modified={draftHandlers.modified}
          accepted={b.accepted}
          copied={b.copied}
          panelAriaLabel={`${b.labels.draftPanelLabel} (${uid})`}
          labels={b.labels}
          onModeChange={b.setDraftMode}
          onContentChange={draftHandlers.onContentChange}
          onReset={draftHandlers.onReset}
          onCopy={draftHandlers.onCopy}
          onAccept={draftHandlers.onAccept}
        />
      )}
    </div>
  );
};

const RunExecutionColumn = <TSource,>({
  props,
  b,
  uid,
}: {
  props: AgentRunScreenProps<TSource>;
  b: RunBindings;
  uid: string;
}) => {
  const planSteps = b.model.planSteps ?? [];
  return (
    <section
      aria-label={`${b.labels.executionRegionLabel} (${uid})`}
      data-slot="agent-run-execution"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(runScrollAreaClass, "px-6 py-5")}
    >
      <div className="mx-auto max-w-[660px] space-y-5">
        <RunHeroSummary
          title={b.model.title ?? b.labels.planHeading}
          runId={b.model.runId}
          goal={b.model.goal}
          runStatus={b.runStatus}
          metrics={b.model.metrics}
          completedSteps={countCompletedRunSteps(planSteps)}
          totalSteps={planSteps.length}
          toolCallCount={b.model.toolCalls?.length ?? 0}
          formatValue={props.formatValue}
        />
        <RunPlanSection
          steps={planSteps}
          selectedStepId={b.selectedStepId}
          elapsedLabel={b.model.metrics?.elapsedLabel}
          labels={b.labels}
          onSelectStep={(id) => {
            b.setSelectedStepId(id);
            props.onSelectStep?.(id);
          }}
        />
        <RunToolCallsSection
          toolCalls={b.model.toolCalls ?? []}
          expandedIds={b.expandedIds}
          labels={b.labels}
          formatValue={props.formatValue}
          onToggleToolCall={b.toggleToolCall}
        />
      </div>
    </section>
  );
};

const RunWorkspaceBody = <TSource,>({
  props,
  b,
  uid,
  inShell,
  rightPanelNode,
}: {
  props: AgentRunScreenProps<TSource>;
  b: RunBindings;
  uid: string;
  inShell: boolean;
  rightPanelNode: ReactNode;
}) => (
  <div className="flex min-h-0 flex-1 flex-col overflow-hidden @[920px]:flex-row">
    <RunExecutionColumn props={props} b={b} uid={uid} />
    {!inShell && rightPanelNode && (
      <aside
        aria-label={`${b.labels.draftPanelLabel} (${uid})`}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={cn(
          runScrollAreaClass,
          "w-full shrink-0 border-t border-border/70 bg-card p-4 @[920px]:w-[360px] @[920px]:border-t-0 @[920px]:border-l",
        )}
      >
        {rightPanelNode}
      </aside>
    )}
  </div>
);

const RunScreenInner = <TSource,>({
  props,
  b,
  uid,
  inShell,
  domProps,
  rightPanelNode,
}: {
  props: AgentRunScreenProps<TSource>;
  b: RunBindings;
  uid: string;
  inShell: boolean;
  domProps: ReturnType<typeof stripRunScreenProps>;
  rightPanelNode: ReactNode;
}) => (
  <div
    {...(inShell ? {} : domProps)}
    data-slot="agent-run-screen"
    data-in-shell={inShell ? "true" : "false"}
    className={cn(agentRunRootVariants({ inShell }), !inShell && props.className)}
    style={inShell ? undefined : props.style}
  >
    <DataState
      status={b.resolvedStatus}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={b.labels}
      className="flex h-full min-h-0 w-full min-w-0 flex-col"
    >
      <RunScreenHeader
        props={props}
        model={b.model}
        labels={b.labels}
        runStatus={b.runStatus}
        setRunStatus={b.setRunStatus}
      />
      <RunWorkspaceBody
        props={props}
        b={b}
        uid={uid}
        inShell={inShell}
        rightPanelNode={rightPanelNode}
      />
    </DataState>
  </div>
);

const hasRunRightPanel = (b: RunBindings): boolean =>
  b.resolvedStatus === "success" && Boolean((b.model.approvals?.length ?? 0) > 0 || b.model.draft);

export const AgentRunScreen = <TSource = AgentRunData,>(props: AgentRunScreenProps<TSource>) => {
  const uid = useId();
  const b = useRunScreenBindings(props);
  const inShell = Boolean(props.shell);
  const domProps = stripRunScreenProps(props);
  const rightPanelNode = hasRunRightPanel(b) ? (
    <RunRightDetailsContent props={props} b={b} uid={uid} />
  ) : null;
  const inner = (
    <RunScreenInner
      props={props}
      b={b}
      uid={uid}
      inShell={inShell}
      domProps={domProps}
      rightPanelNode={rightPanelNode}
    />
  );

  if (!props.shell) return inner;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      defaultWorkspaceOpen={Boolean(rightPanelNode)}
      defaultWorkspaceWidth={352}
      workspaceContent={rightPanelNode ?? undefined}
      className={props.className}
      style={props.style}
    >
      {inner}
    </AppShell>
  );
};
