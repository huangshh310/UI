"use client";

/**
 * AiSubagents：并行子代理监控列表。
 * 数据由使用者经 data 提供（可经 adapter 从自有调度接口转换），
 * 支持受控/非受控展开、单条与批量停止回调以及加载 / 空 / 错误状态。
 */
import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import { SubagentsHeader } from "./ai-subagents.header.js";
import {
  DEFAULT_AI_SUBAGENTS_LABELS,
  defaultFormatSubagentNumber,
  summarizeSubagents,
} from "./ai-subagents.model.js";
import { SubagentRow } from "./ai-subagents.parts.js";
import type {
  AiSubagentItem,
  AiSubagentsBaseProps,
  AiSubagentsData,
  AiSubagentsLabels,
  AiSubagentsProps,
} from "./ai-subagents.types.js";
import { aiSubagentsContainerVariants } from "./ai-subagents.variants.js";

const EMPTY_LIST: AiSubagentsData = [];

function nativeDivProps<TSource>(props: AiSubagentsProps<TSource>) {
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
    elapsed: _elapsed,
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    expandedIds: _expandedIds,
    defaultExpandedIds: _defaultExpandedIds,
    onExpandedIdsChange: _onExpandedIdsChange,
    variant: _variant,
    formatValue: _formatValue,
    labels: _labels,
    onStopAgent: _onStopAgent,
    onStopAll: _onStopAll,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useControlled<T>(value: T | undefined, defaultValue: T, onChange?: (next: T) => void) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [current, set] as const;
}

function useSubagentsExpansion(props: AiSubagentsBaseProps) {
  const [open, setOpen] = useControlled(props.open, props.defaultOpen ?? true, props.onOpenChange);
  const [expandedIds, setExpandedIds] = useControlled<readonly string[]>(
    props.expandedIds,
    props.defaultExpandedIds ?? [],
    (next) => props.onExpandedIdsChange?.([...next]),
  );
  const expandedSet = useMemo(() => new Set(expandedIds), [expandedIds]);
  const toggleRow = (id: string) => {
    const next = expandedSet.has(id)
      ? expandedIds.filter((item) => item !== id)
      : [...expandedIds, id];
    setExpandedIds(next);
  };
  return { open, setOpen, expandedSet, toggleRow };
}

function SubagentsList(p: {
  list: AiSubagentsData;
  cardMode: boolean;
  expandedSet: ReadonlySet<string>;
  labels: AiSubagentsLabels;
  formatValue: (value: number) => string;
  onToggleRow: (id: string) => void;
  onStopAgent?: (agentId: string, agent: AiSubagentItem) => void;
}) {
  return (
    <div
      data-slot="ai-subagents-list"
      className={cn("flex flex-col gap-0.5", p.cardMode ? "p-2" : "pt-1.5")}
    >
      {p.list.map((agent) => (
        <SubagentRow
          key={agent.id}
          agent={agent}
          expanded={p.expandedSet.has(agent.id)}
          labels={p.labels}
          formatValue={p.formatValue}
          onToggle={() => p.onToggleRow(agent.id)}
          onStop={p.onStopAgent ? () => p.onStopAgent?.(agent.id, agent) : undefined}
        />
      ))}
    </div>
  );
}

function SubagentsBody({
  props,
  list,
  status,
  open,
  cardMode,
  expandedSet,
  labels,
  formatValue,
  onToggleRow,
}: {
  props: AiSubagentsBaseProps;
  list: AiSubagentsData;
  status: DataStatus;
  open: boolean;
  cardMode: boolean;
  expandedSet: ReadonlySet<string>;
  labels: AiSubagentsLabels;
  formatValue: (value: number) => string;
  onToggleRow: (id: string) => void;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
    >
      {open ? (
        <SubagentsList
          list={list}
          cardMode={cardMode}
          expandedSet={expandedSet}
          labels={labels}
          formatValue={formatValue}
          onToggleRow={onToggleRow}
          onStopAgent={props.onStopAgent}
        />
      ) : null}
    </DataState>
  );
}

export function AiSubagents<TSource = AiSubagentsData>(props: AiSubagentsProps<TSource>) {
  const list = useAdaptedData(props) ?? EMPTY_LIST;
  const status: DataStatus = resolveDataStatus(props.status, list.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_SUBAGENTS_LABELS, ...props.labels }),
    [props.labels],
  );
  const formatValue = props.formatValue ?? defaultFormatSubagentNumber;
  const variant = props.variant ?? "card";
  const cardMode = variant === "card";
  const { open, setOpen, expandedSet, toggleRow } = useSubagentsExpansion(props);
  const summary = useMemo(() => summarizeSubagents(list), [list]);

  return (
    <div
      data-slot="ai-subagents"
      data-variant={variant}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(aiSubagentsContainerVariants({ variant }), props.className)}
      {...nativeDivProps(props)}
    >
      <SubagentsHeader
        title={props.title}
        status={status}
        {...summary}
        elapsed={props.elapsed}
        open={open}
        cardMode={cardMode}
        labels={labels}
        formatValue={formatValue}
        onToggleOpen={() => setOpen(!open)}
        onStopAll={props.onStopAll}
      />
      <SubagentsBody
        props={props}
        list={list}
        status={status}
        open={open}
        cardMode={cardMode}
        expandedSet={expandedSet}
        labels={labels}
        formatValue={formatValue}
        onToggleRow={toggleRow}
      />
    </div>
  );
}
