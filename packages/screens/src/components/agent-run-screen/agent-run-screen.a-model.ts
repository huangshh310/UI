/**
 * AgentRunScreen 纯函数模型、默认文案、负载格式化与状态辅助工具。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentRunBaseProps,
  AgentRunData,
  AgentRunLabels,
  AgentRunPlanStep,
  AgentRunRiskLevel,
  AgentRunStatus,
  AgentRunToolStatus,
} from "./agent-run-screen.types.js";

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

export const isSafeRunHref = (href?: string): boolean => {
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

export const firstRunItemId = <T extends { id: string }>(items?: readonly T[]): string =>
  items?.[0]?.id ?? "";

export const isAgentRunDataEmpty = (data?: AgentRunData): boolean => {
  if (!data) return true;
  if (data.title || data.draft?.content) return false;
  const total =
    runListLen(data.planSteps) + runListLen(data.toolCalls) + runListLen(data.approvals);
  return total === 0;
};

export const formatRunNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const formatToolPayload = (payload: unknown): string => {
  if (payload === undefined) return "";
  if (typeof payload === "string") return payload;
  try {
    return JSON.stringify(payload, null, 2);
  } catch {
    return String(payload);
  }
};

export const countCompletedRunSteps = (steps: readonly AgentRunPlanStep[]): number =>
  steps.filter((step) => step.status === "completed").length;

export const resolveAgentRunStatusLabel = (
  status: AgentRunStatus,
  labels: AgentRunLabels,
): string => {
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

export const resolveRunToolStatusLabel = (
  status: AgentRunToolStatus,
  labels: AgentRunLabels,
): string => {
  const map: Record<AgentRunToolStatus, string> = {
    pending: labels.toolPending,
    running: labels.toolRunning,
    success: labels.toolSuccess,
    error: labels.toolError,
  };
  return map[status];
};

export const resolveRunRiskLabel = (risk: AgentRunRiskLevel, labels: AgentRunLabels): string => {
  const map: Record<AgentRunRiskLevel, string> = {
    low: labels.riskLow,
    medium: labels.riskMedium,
    high: labels.riskHigh,
  };
  return map[risk];
};

export const splitDraftParagraphs = (content: string): readonly string[] =>
  content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

export const useRunControlledState = <T>(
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

export const stripRunScreenProps = (
  props: AgentRunBaseProps & { data?: unknown; adapter?: unknown },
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
