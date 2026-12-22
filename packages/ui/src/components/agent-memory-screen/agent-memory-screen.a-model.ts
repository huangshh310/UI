import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AgentActiveMemoryItem,
  AgentMemoryKind,
  AgentMemoryScope,
  AgentMemoryScopeFilter,
  AgentMemoryScreenBaseProps,
  AgentMemoryScreenData,
  AgentMemoryScreenLabels,
  AgentPendingMemoryItem,
} from "./agent-memory-screen.types.js";

export const AGENT_MEMORY_SCOPES: readonly AgentMemoryScope[] = [
  "workspace",
  "personal",
  "project",
  "domain",
];

export const AGENT_MEMORY_KINDS: readonly AgentMemoryKind[] = ["preference", "fact", "rule"];

export const DEFAULT_AGENT_MEMORY_LABELS: AgentMemoryScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "智能体记忆管理",
  defaultSubtitle: "审阅智能体新归纳的记忆建议，按适用范围管理长期生效的上下文知识与偏好。",
  pendingHeading: "待你确认的新记忆",
  pendingSubtitle: "以下偏好与事实由智能体从近期对话中自动提取，确认后将写入对应范围。",
  pendingCountBadge: (count) => `待确认 ${count} 条`,
  activeCountBadge: (count) => `已生效 ${count} 条`,
  approveMemory: "确认保留",
  dismissMemory: "丢弃",
  approveMemoryAriaLabel: (content) => `确认保留记忆：${content}`,
  dismissMemoryAriaLabel: (content) => `丢弃待确认记忆：${content}`,
  sourceConversationPrefix: "来源对话：",
  confidenceLabel: (percent) => `置信度 ${percent}%`,
  searchLabel: "搜索已生效记忆",
  searchPlaceholder: "按记忆内容、来源出处搜索…",
  scopeFilterLegend: "按适用范围筛选记忆",
  scopeAll: "全部范围",
  scopeWorkspace: "工作区规范",
  scopePersonal: "个人风格",
  scopeProject: "项目上下文",
  scopeDomain: "领域知识",
  kindPreference: "偏好",
  kindFact: "事实",
  kindRule: "规范",
  addMemoryAction: "新增记忆",
  deleteMemoryAction: "删除",
  deleteMemoryAriaLabel: (content) => `删除记忆：${content}`,
  sourceLabel: "来源：",
  lastUsedLabel: "最近使用：",
  usageCountLabel: (count) => `调用 ${count} 次`,
  groupCountLabel: (count) => `${count} 条`,
  noMatchingMemories: "当前筛选条件下暂无已生效记忆。",
  dialogTitle: "新增生效记忆",
  dialogSubtitle: "手动补充长期约束、个人偏好或项目背景，智能体将在后续任务中自动遵循。",
  dialogScopeLabel: "适用范围",
  dialogKindLabel: "记忆类型",
  dialogContentLabel: "记忆内容",
  dialogContentPlaceholder: "例如：涉及数据库结构变更时，优先生成可回滚的迁移脚本。",
  dialogSourceLabel: "来源备注（可选）",
  dialogSourcePlaceholder: "例如：研发规范手册 v2.4",
  dialogDefaultSource: "手动录入",
  dialogCancel: "取消",
  dialogSubmit: "保存记忆",
  manualCreatedJustNow: "刚刚",
};

export const isAgentMemoryDataEmpty = (data?: AgentMemoryScreenData): boolean => {
  if (!data) return true;
  return data.pendingMemories.length === 0 && data.memories.length === 0;
};

export const formatAgentMemoryCount = (
  value: number,
  formatter?: (val: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(Math.round(value)));

export const getAgentMemoryScopeLabel = (
  scope: AgentMemoryScope,
  labels: AgentMemoryScreenLabels,
): string => {
  const map: Record<AgentMemoryScope, string> = {
    workspace: labels.scopeWorkspace,
    personal: labels.scopePersonal,
    project: labels.scopeProject,
    domain: labels.scopeDomain,
  };
  return map[scope];
};

export const getAgentMemoryKindLabel = (
  kind: AgentMemoryKind,
  labels: AgentMemoryScreenLabels,
): string => {
  const map: Record<AgentMemoryKind, string> = {
    preference: labels.kindPreference,
    fact: labels.kindFact,
    rule: labels.kindRule,
  };
  return map[kind];
};

export interface AgentMemoryScopeGroup {
  scope: AgentMemoryScope;
  items: readonly AgentActiveMemoryItem[];
}

export const filterAndGroupAgentMemories = (
  memories: readonly AgentActiveMemoryItem[],
  activeScope: AgentMemoryScopeFilter,
  query: string,
): readonly AgentMemoryScopeGroup[] => {
  const normalized = query.trim().toLowerCase();
  const matched = memories.filter((item) => {
    if (activeScope !== "all" && item.scope !== activeScope) return false;
    if (!normalized) return true;
    const haystack = `${item.content} ${item.source} ${item.lastUsedAt}`.toLowerCase();
    return haystack.includes(normalized);
  });

  const scopes = activeScope === "all" ? AGENT_MEMORY_SCOPES : [activeScope];
  return scopes
    .map((scope) => ({
      scope,
      items: matched.filter((item) => item.scope === scope),
    }))
    .filter((group) => group.items.length > 0);
};

export const promotePendingMemory = (
  pending: AgentPendingMemoryItem,
  labels: AgentMemoryScreenLabels,
): AgentActiveMemoryItem => ({
  id: `approved-${pending.id}`,
  content: pending.content,
  scope: pending.scope,
  kind: pending.kind,
  source: `${labels.sourceConversationPrefix}${pending.sourceConversation}`,
  lastUsedAt: labels.manualCreatedJustNow,
  usageCount: 1,
});

export const useAgentMemoryControlledState = <T>(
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

export const stripAgentMemoryProps = (
  props: AgentMemoryScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    searchQuery: _sq,
    defaultSearchQuery: _dsq,
    activeScope: _as,
    defaultActiveScope: _das,
    onSearchChange: _osc,
    onScopeChange: _oscc,
    onApproveMemory: _oam,
    onDismissMemory: _odm,
    onAddMemory: _oadd,
    onDeleteMemory: _odel,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
