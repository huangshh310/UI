"use client";

/**
 * AgentTree：编排代理与子代理的层级树。
 * 数据由使用者提供（data，可经 adapter 转换），支持加载 / 空 / 错误状态、分支折叠、日志展开与实时耗时递增。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { useLiveNow } from "../live-clock/index.js";
import { AgentTreeHeader, AgentTreeNodeBranch } from "./agent-tree.parts.js";
import type { AgentTreeData, AgentTreeNode, AgentTreeProps } from "./agent-tree.types.js";
import {
  DEFAULT_AGENT_TREE_LABELS,
  defaultFormatCost,
  formatDuration,
} from "./agent-tree.utils.js";
import { AGENT_TREE_FOCUS_RING } from "./agent-tree.variants.js";

function nativeSectionProps<TSource>(props: AgentTreeProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    crumb: _crumb,
    collapsed: _collapsed,
    defaultCollapsed: _defaultCollapsed,
    onCollapsedChange: _onCollapsedChange,
    expandedLogs: _expandedLogs,
    defaultExpandedLogs: _defaultExpandedLogs,
    onExpandedLogsChange: _onExpandedLogsChange,
    onSelect: _onSelect,
    now: _now,
    formatValue: _formatValue,
    formatDuration: _formatDuration,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const hasRunning = (node: AgentTreeNode): boolean =>
  node.status === "running" || (node.children ?? []).some(hasRunning);

function useIdToggleList(
  value: string[] | undefined,
  defaultValue: string[] | undefined,
  onChange?: (ids: string[]) => void,
) {
  const [inner, setInner] = useState<string[]>(defaultValue ?? []);
  const ids = value ?? inner;
  const toggle = (id: string) => {
    const next = ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [ids, toggle] as const;
}

function useAgentTreeState<TSource>(props: AgentTreeProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data);
  const settled = status === "success" ? data : undefined;
  const labels = useMemo(() => ({ ...DEFAULT_AGENT_TREE_LABELS, ...props.labels }), [props.labels]);
  const [collapsedIds, toggleCollapse] = useIdToggleList(
    props.collapsed,
    props.defaultCollapsed,
    props.onCollapsedChange,
  );
  const [expandedLogs, toggleLog] = useIdToggleList(
    props.expandedLogs,
    props.defaultExpandedLogs,
    props.onExpandedLogsChange,
  );
  const liveNow = useLiveNow(props.now === undefined && Boolean(settled && hasRunning(settled)));
  return {
    status,
    settled,
    labels,
    collapsedIds,
    toggleCollapse,
    expandedLogs,
    toggleLog,
    now: props.now ?? liveNow,
    formatCost: props.formatValue ?? defaultFormatCost,
    formatTime: props.formatDuration ?? formatDuration,
  };
}

function AgentTreeViewport({
  state,
  onSelect,
}: {
  state: ReturnType<typeof useAgentTreeState>;
  onSelect?: AgentTreeProps["onSelect"];
}) {
  if (!state.settled) return null;
  return (
    <div
      data-slot="agent-tree-viewport"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- WCAG scrollable-region-focusable 要求横向滚动容器支持键盘聚焦
      tabIndex={0}
      className={cn("overflow-x-auto pb-1 [scrollbar-width:thin]", AGENT_TREE_FOCUS_RING)}
    >
      <AgentTreeNodeBranch
        node={state.settled}
        collapsedIds={state.collapsedIds}
        onToggle={state.toggleCollapse}
        onSelect={onSelect}
        now={state.now}
        formatValue={state.formatCost}
        formatDuration={state.formatTime}
        labels={state.labels}
        expandedLogs={state.expandedLogs}
        onToggleLog={state.toggleLog}
      />
    </div>
  );
}

export function AgentTree<TSource = AgentTreeData>(props: AgentTreeProps<TSource>) {
  const s = useAgentTreeState(props);
  const titleId = useId();

  return (
    <article
      data-slot="agent-tree"
      data-status={s.status}
      aria-labelledby={titleId}
      aria-busy={s.status === "loading" || undefined}
      className={cn(
        "flex w-full flex-col gap-3 rounded-2xl border border-solid border-border/70 bg-secondary/40 p-4 font-sans text-foreground dark:border-white/8 dark:bg-white/[0.03]",
        props.className,
      )}
      {...nativeSectionProps(props)}
    >
      <AgentTreeHeader
        titleId={titleId}
        root={s.settled}
        title={props.title ?? s.labels.title}
        crumb={props.crumb ?? s.labels.crumb}
        formatValue={s.formatCost}
        labels={s.labels}
      />
      <DataState
        status={s.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
      >
        <AgentTreeViewport state={s} onSelect={props.onSelect} />
      </DataState>
    </article>
  );
}
