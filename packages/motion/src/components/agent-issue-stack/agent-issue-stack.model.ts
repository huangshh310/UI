import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { AgentIssuePriority, AgentIssueStackLabels } from "./agent-issue-stack.types.js";

export const DEFAULT_AGENT_ISSUE_STACK_LABELS: AgentIssueStackLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无问题记录",
  regionLabel: "智能体问题",
  carouselRoleDescription: "轮播",
  slideRoleDescription: "幻灯片",
  slideLabel: (position, total, title) => `第 ${position} 项，共 ${total} 项：${title}`,
  previousIssue: "上一个问题",
  nextIssue: "下一个问题",
  priorityLabel: "优先级：",
  priorityTitle: (level) => `优先级：${level}`,
  priorityUrgent: "紧急",
  priorityHigh: "高",
  priorityMedium: "中",
  priorityLow: "低",
  impactUsersTitle: (count) => `影响 ${count} 位用户`,
  impactUsersPrefix: "影响用户：",
  diffTitle: (add, del) => `新增 ${add} 行，删除 ${del} 行`,
  diffPrefix: "代码变更：",
  ownerWorking: (name) => `${name} 处理中`,
};

export function formatIssueValue(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${Number((value / 1_000_000).toFixed(1))}M`;
  if (abs >= 1_000) return `${Number((value / 1_000).toFixed(1))}K`;
  return String(value);
}

export function issuePriorityLabel(
  priority: AgentIssuePriority,
  labels: AgentIssueStackLabels,
): string {
  switch (priority) {
    case "urgent":
      return labels.priorityUrgent;
    case "high":
      return labels.priorityHigh;
    case "medium":
      return labels.priorityMedium;
    case "low":
      return labels.priorityLow;
  }
}
