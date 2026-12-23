import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentActivityApprovalFilter,
  AgentActivityApprovalMode,
  AgentActivityScreenEntry,
  AgentActivityScreenBaseProps,
  AgentActivityScreenData,
  AgentActivityScreenLabels,
} from "./agent-activity-screen.types.js";

export const AGENT_ACTIVITY_APPROVAL_MODES: readonly AgentActivityApprovalMode[] = [
  "auto",
  "approved",
  "policy",
];

export const DEFAULT_AGENT_ACTIVITY_LABELS: AgentActivityScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "智能体行为审计流",
  defaultSubtitle:
    "按日期回溯智能体在各接入系统中的自然语言执行记录，核查授权来源并撤销可回滚操作。",
  totalCountBadge: (count) => `记录 ${count} 条`,
  undoableCountBadge: (count) => `可撤销 ${count} 条`,
  undoneCountBadge: (count) => `已撤销 ${count} 条`,
  searchLabel: "搜索行为记录",
  searchPlaceholder: "按行为描述、应用名、批准人或目标对象搜索…",
  approvalFilterLegend: "按授权方式筛选",
  approvalAll: "全部授权",
  approvalAuto: "自动执行",
  approvalApproved: "人工批准",
  approvalPolicy: "策略放行",
  appFilterLegend: "按接入应用筛选",
  appAll: "全部应用",
  approverPrefix: "授权方：",
  agentPrefix: "执行体：",
  undoAction: "撤销",
  undoActivityAriaLabel: (summary) => `撤销操作：${summary}`,
  undoneStatusLabel: "已撤销",
  undoneJustNowLabel: "刚刚撤销",
  nonUndoableLabel: "已过回滚窗口",
  groupCountLabel: (count) => `${count} 步`,
  noMatchingEntries: "当前筛选条件下暂无智能体行为审计记录。",
};

export interface AgentActivityAppFacet {
  appId: string;
  appName: string;
  monogram: string;
  count: number;
}

export interface AgentActivityDateGroup {
  dateGroup: string;
  dateOrder: number;
  entries: readonly AgentActivityScreenEntry[];
}

export const isAgentActivityDataEmpty = (data?: AgentActivityScreenData): boolean => {
  if (!data) return true;
  return data.entries.length === 0;
};

export const formatAgentActivityCount = (
  value: number,
  formatter?: (val: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(Math.round(value)));

export const getAgentActivityApprovalLabel = (
  mode: AgentActivityApprovalMode,
  labels: AgentActivityScreenLabels,
): string => {
  const map: Record<AgentActivityApprovalMode, string> = {
    auto: labels.approvalAuto,
    approved: labels.approvalApproved,
    policy: labels.approvalPolicy,
  };
  return map[mode];
};

export const isAgentActivityScreenEntryUndone = (
  entry: AgentActivityScreenEntry,
  controlledUndoneIds?: readonly string[],
  localUndoneIds?: readonly string[],
): boolean => {
  if (entry.undone) return true;
  if (controlledUndoneIds) return controlledUndoneIds.includes(entry.id);
  return localUndoneIds ? localUndoneIds.includes(entry.id) : false;
};

export const buildAgentActivityAppFacets = (
  entries: readonly AgentActivityScreenEntry[],
): readonly AgentActivityAppFacet[] => {
  const facetMap: Record<string, AgentActivityAppFacet> = Object.create(null);
  const order: string[] = [];
  for (const entry of entries) {
    if (!Object.hasOwn(facetMap, entry.appId)) {
      order.push(entry.appId);
      facetMap[entry.appId] = {
        appId: entry.appId,
        appName: entry.appName,
        monogram: entry.appMonogram ?? entry.appName.slice(0, 1).toUpperCase(),
        count: 0,
      };
    }
    const current = facetMap[entry.appId];
    if (current) current.count += 1;
  }
  return order
    .map((id) => facetMap[id])
    .filter((item): item is AgentActivityAppFacet => Boolean(item));
};

const matchesActivityFilters = (
  entry: AgentActivityScreenEntry,
  selectedAppId: string,
  selectedApprovalMode: AgentActivityApprovalFilter,
  normalizedQuery: string,
): boolean => {
  if (selectedAppId !== "all" && entry.appId !== selectedAppId) return false;
  if (selectedApprovalMode !== "all" && entry.approvalMode !== selectedApprovalMode) return false;
  if (!normalizedQuery) return true;
  const haystack = [
    entry.summary,
    entry.detail ?? "",
    entry.appName,
    entry.approverName,
    entry.targetLabel ?? "",
    entry.agentName ?? "",
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(normalizedQuery);
};

export const filterAndGroupAgentActivities = (
  entries: readonly AgentActivityScreenEntry[],
  selectedAppId: string,
  selectedApprovalMode: AgentActivityApprovalFilter,
  query: string,
): readonly AgentActivityDateGroup[] => {
  const normalized = query.trim().toLowerCase();
  const matched = entries.filter((entry) =>
    matchesActivityFilters(entry, selectedAppId, selectedApprovalMode, normalized),
  );
  const groupMap: Record<string, AgentActivityDateGroup & { items: AgentActivityScreenEntry[] }> =
    Object.create(null);
  const order: string[] = [];
  for (const [index, entry] of matched.entries()) {
    if (!Object.hasOwn(groupMap, entry.dateGroup)) {
      order.push(entry.dateGroup);
      groupMap[entry.dateGroup] = {
        dateGroup: entry.dateGroup,
        dateOrder: entry.dateOrder ?? index,
        entries: [],
        items: [],
      };
    }
    groupMap[entry.dateGroup]?.items.push(entry);
  }
  const groups = order
    .map((key) => groupMap[key])
    .filter((item): item is AgentActivityDateGroup & { items: AgentActivityScreenEntry[] } =>
      Boolean(item),
    )
    .map((group) => ({
      dateGroup: group.dateGroup,
      dateOrder: group.dateOrder,
      entries: group.items,
    }));
  const sorted = [...groups];
  sorted.sort((left, right) => left.dateOrder - right.dateOrder);
  return sorted;
};

export const useAgentActivityControlledState = <T>(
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

export const stripAgentActivityProps = (
  props: AgentActivityScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    selectedAppId: _sa,
    defaultSelectedAppId: _dsa,
    selectedApprovalMode: _sm,
    defaultSelectedApprovalMode: _dsm,
    undoneIds: _ui,
    onSearchChange: _osc,
    onAppFilterChange: _oac,
    onApprovalModeChange: _omc,
    onUndoActivity: _oua,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
