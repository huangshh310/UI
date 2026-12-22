/**
 * AgentInboxScreen 纯函数队列状态演算、选项标准化、键盘快捷键映射与受控索引 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AgentInboxDecisionItem,
  AgentInboxDecisionKind,
  AgentInboxDecisionOption,
  AgentInboxDecisionSubmission,
  AgentInboxDecisionUrgency,
  AgentInboxScreenBaseProps,
  AgentInboxScreenData,
  AgentInboxScreenLabels,
} from "./agent-inbox-screen.types.js";

export const DEFAULT_AGENT_INBOX_SCREEN_LABELS: AgentInboxScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  queueNavLabel: "决策队列切换导航",
  workspaceRegionLabel: "当前待拍板决策卡片",
  progressSummary: (current, total) => `${current} / ${total}`,
  remainingSummary: (remaining, total) => `剩余 ${remaining} / ${total} 项待拍板`,
  previousItem: "上一题",
  nextItem: "下一题",
  skipItem: "跳过此题",
  submitDecision: "提交并进入下一题",
  resetQueue: "重新审阅队列",
  kindChoice: "选项单选",
  kindVariants: "方案变体对比",
  kindApproval: "动作审批",
  urgencyLow: "低优先",
  urgencyNormal: "常规",
  urgencyHigh: "高优先",
  urgencyCritical: "紧急阻断",
  recommendedTag: "推荐",
  approveAction: "批准执行",
  rejectAction: "拒绝该动作",
  approveDescription: "放行该智能体执行上述动作并继续编排流。",
  rejectDescription: "拦截此次执行并将控制权回退给编排器。",
  actionTargetLabel: "目标资源",
  rollbackNoteLabel: "回滚预案",
  payloadHeading: "执行载荷预览",
  noteLabel: "决策备注",
  notePlaceholder: "可选：补充约束条件、放行范围或拒绝原因……",
  selectionLegend: "请选择当前决策结果",
  shortcutsHint: "快捷键：1-4 选择选项 · Enter 提交并切换下一题",
  clearedTitle: "待拍板队列已全部清零",
  clearedDescription: "编排器已收到你的全部裁决，并恢复下游智能体继续推进。",
  clearedSummaryHeading: "本次裁决回执",
  submittedTag: "已裁决",
  skippedTag: "已跳过",
  notePrefix: "备注：",
  queueItemAriaLabel: (index, title) => `切换到第 ${index} 题：${title}`,
};

export const formatInboxCount = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : String(value);

export const isAgentInboxScreenEmpty = (data?: AgentInboxScreenData): boolean => {
  if (!data) return true;
  return data.items.length === 0;
};

export const getInboxKindLabel = (
  kind: AgentInboxDecisionKind,
  labels: AgentInboxScreenLabels,
): string => {
  const map: Record<AgentInboxDecisionKind, string> = {
    choice: labels.kindChoice,
    variants: labels.kindVariants,
    approval: labels.kindApproval,
  };
  return map[kind];
};

export const getInboxUrgencyLabel = (
  urgency: AgentInboxDecisionUrgency,
  labels: AgentInboxScreenLabels,
): string => {
  const map: Record<AgentInboxDecisionUrgency, string> = {
    low: labels.urgencyLow,
    normal: labels.urgencyNormal,
    high: labels.urgencyHigh,
    critical: labels.urgencyCritical,
  };
  return map[urgency];
};

export interface ResolvedInboxChoice {
  id: string;
  label: string;
  approved?: boolean;
}

export const resolveApprovalOptions = (
  item: AgentInboxDecisionItem,
  labels: AgentInboxScreenLabels,
): readonly AgentInboxDecisionOption[] => {
  if (item.options && item.options.length > 0) return item.options;
  return [
    {
      id: "approve",
      label: item.action?.approveLabel ?? labels.approveAction,
      description: labels.approveDescription,
      tone: "approve",
    },
    {
      id: "reject",
      label: item.action?.rejectLabel ?? labels.rejectAction,
      description: labels.rejectDescription,
      tone: "reject",
    },
  ];
};

export const resolveInboxChoices = (
  item: AgentInboxDecisionItem,
  labels: AgentInboxScreenLabels,
): readonly ResolvedInboxChoice[] => {
  if (item.kind === "variants") {
    return (item.variants ?? []).map((variant) => ({ id: variant.id, label: variant.title }));
  }
  if (item.kind === "approval") {
    return resolveApprovalOptions(item, labels).map((opt) => ({
      id: opt.id,
      label: opt.label,
      approved: opt.tone === "approve" || opt.id === "approve",
    }));
  }
  return (item.options ?? []).map((opt) => ({ id: opt.id, label: opt.label }));
};

export const resolveDefaultInboxSelection = (
  item: AgentInboxDecisionItem,
  labels: AgentInboxScreenLabels,
): string => {
  const choices = resolveInboxChoices(item, labels);
  if (item.defaultSelectionId && choices.some((c) => c.id === item.defaultSelectionId)) {
    return item.defaultSelectionId;
  }
  return choices[0]?.id ?? "";
};

export const clampInboxIndex = (index: number, total: number): number => {
  if (total <= 0) return 0;
  return Math.min(total - 1, Math.max(0, index));
};

export const findNextPendingIndex = (
  items: readonly AgentInboxDecisionItem[],
  currentIndex: number,
  submissions: Readonly<Record<string, AgentInboxDecisionSubmission>>,
): number => {
  const total = items.length;
  if (total === 0) return 0;
  for (let offset = 1; offset <= total; offset += 1) {
    const candidate = (currentIndex + offset) % total;
    const item = items[candidate];
    if (item && !Object.hasOwn(submissions, item.id)) return candidate;
  }
  return clampInboxIndex(currentIndex + 1, total);
};

export const resolveQueueDotState = (
  index: number,
  activeIndex: number,
  itemId: string,
  submissions: Readonly<Record<string, AgentInboxDecisionSubmission>>,
  skippedIds: readonly string[],
): "current" | "submitted" | "skipped" | "pending" => {
  if (index === activeIndex) return "current";
  if (Object.hasOwn(submissions, itemId)) return "submitted";
  if (skippedIds.includes(itemId)) return "skipped";
  return "pending";
};

export const resolveInboxInitials = (name: string): string => {
  const trimmed = name.trim();
  if (!trimmed) return "AI";
  return trimmed.slice(0, 2).toUpperCase();
};

export const useInboxControlledState = <T>(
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

export const stripAgentInboxScreenProps = (
  props: AgentInboxScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    activeIndex: _ai,
    defaultActiveIndex: _dai,
    onActiveIndexChange: _oaic,
    onSubmitDecision: _osd,
    onSkipItem: _osi,
    onResetQueue: _orq,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
