"use client";

import {
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
  type DataStatusProps,
} from "@matt-ui/ui/data-state";
import { createContext, useContext, useMemo, useState } from "react";
import { formatActivityDuration, resolveActivityLabels } from "./ai-agent-activity.model.js";
import type {
  AiAgentActivityBaseProps,
  AiAgentActivityItemData,
  AiAgentActivityLabels,
  AiAgentActivityProps,
  AiAgentActivityVariant,
} from "./ai-agent-activity.types.js";

export interface ActivityContextValue {
  activities: readonly AiAgentActivityItemData[];
  dataStatus: DataStatus;
  statusProps: Omit<DataStatusProps, "status">;
  isRunning: boolean;
  variant: AiAgentActivityVariant;
  compact: boolean;
  showTypeBadge: boolean;
  collapsible: boolean;
  collapsed: boolean;
  toggleCollapsed: () => void;
  expandedIds: Set<string>;
  toggleExpand: (item: AiAgentActivityItemData) => void;
  expandAll: () => void;
  collapseAll: () => void;
  onRefresh?: () => void;
  formatValue: (value: number) => string;
  labels: AiAgentActivityLabels;
}

export const ActivityCtx = createContext<ActivityContextValue | null>(null);

export const useAiAgentActivity = () => {
  const ctx = useContext(ActivityCtx);
  if (!ctx) throw new Error("AiAgentActivity 子部件必须置于 <AiAgentActivity> 内部使用");
  return ctx;
};

function useCollapsedState(props: AiAgentActivityBaseProps) {
  const collapsible = props.collapsible ?? false;
  const [innerCollapsed, setInnerCollapsed] = useState(
    collapsible ? (props.defaultCollapsed ?? false) : false,
  );
  const collapsed = collapsible ? (props.collapsed ?? innerCollapsed) : false;
  const toggleCollapsed = () => {
    const next = !collapsed;
    if (props.collapsed === undefined) setInnerCollapsed(next);
    props.onCollapsedChange?.(next);
  };
  return { collapsible, collapsed, toggleCollapsed };
}

function useExpandedState(
  props: AiAgentActivityBaseProps,
  activities: readonly AiAgentActivityItemData[],
) {
  const [innerIds, setInnerIds] = useState<string[]>(() => [...(props.defaultExpandedIds ?? [])]);
  const ids = props.expandedIds ?? innerIds;
  const expandedSet = useMemo(() => new Set(ids), [ids]);

  const updateIds = (next: string[]) => {
    if (props.expandedIds === undefined) setInnerIds(next);
    props.onExpandedIdsChange?.(next);
  };

  const toggleExpand = (item: AiAgentActivityItemData) => {
    const next = new Set(expandedSet);
    if (next.has(item.id)) next.delete(item.id);
    else next.add(item.id);
    updateIds([...next]);
    props.onItemSelect?.(item);
  };

  return {
    expandedIds: expandedSet,
    toggleExpand,
    expandAll: () => updateIds(activities.map((a) => a.id)),
    collapseAll: () => updateIds([]),
  };
}

export function nativeActivityDivProps<TSource>(props: AiAgentActivityProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    isRunning: _isRunning,
    variant: _variant,
    compact: _compact,
    showTypeBadge: _showTypeBadge,
    collapsible: _collapsible,
    collapsed: _collapsed,
    defaultCollapsed: _defaultCollapsed,
    onCollapsedChange: _onCollapsedChange,
    title: _title,
    agentName: _agentName,
    expandedIds: _expandedIds,
    defaultExpandedIds: _defaultExpandedIds,
    onExpandedIdsChange: _onExpandedIdsChange,
    onItemSelect: _onItemSelect,
    onRefresh: _onRefresh,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    children: _children,
    ...rest
  } = props;
  return rest;
}

export function useActivityController<TSource>(
  props: AiAgentActivityProps<TSource>,
): ActivityContextValue {
  const activities = useAdaptedData(props) ?? [];
  const dataStatus = resolveDataStatus(props.status, activities.length === 0);
  const labels = useMemo(() => resolveActivityLabels(props.labels), [props.labels]);
  const collapse = useCollapsedState(props);
  const expand = useExpandedState(props, activities);

  return {
    activities,
    dataStatus,
    statusProps: {
      error: props.error,
      onRetry: props.onRetry,
      loadingState: props.loadingState,
      emptyState: props.emptyState,
      errorState: props.errorState,
    },
    isRunning: props.isRunning ?? false,
    variant: props.variant ?? "card",
    compact: props.compact ?? false,
    showTypeBadge: props.showTypeBadge ?? false,
    ...collapse,
    ...expand,
    onRefresh: props.onRefresh,
    formatValue: props.formatValue ?? formatActivityDuration,
    labels,
  };
}
