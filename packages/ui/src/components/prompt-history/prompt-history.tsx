"use client";

/**
 * PromptHistory：类 Git 轨道的提示词版本历史面板。
 * 版本树数据由使用者提供（data，可经 adapter 转换），组件负责轨道布局、分支编辑与切换入口、
 * 筛选搜索（受控 / 非受控）、同父版本对比与加载 / 空 / 错误状态；编辑、切换、收藏与重试只触发回调。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { PromptDiffPanel, PromptHistoryToolbar } from "./prompt-history.extras.js";
import {
  buildPromptGraphLayout,
  filterPromptTurns,
  formatDefaultPromptCost,
  type LaidOutTurn,
} from "./prompt-history.graph.js";
import { PromptHistoryHeaderMark } from "./prompt-history.icons.js";
import { PromptHistoryList } from "./prompt-history.list.js";
import {
  DEFAULT_PROMPT_HISTORY_LABELS,
  findCompareBase,
  sumTurnsCost,
} from "./prompt-history.model.js";
import type {
  PromptHistoryBaseProps,
  PromptHistoryData,
  PromptHistoryFilter,
  PromptHistoryLabels,
  PromptHistoryProps,
  PromptTurn,
} from "./prompt-history.types.js";
import { promptHistoryStyles } from "./prompt-history.variants.js";

const NO_TURNS: readonly PromptTurn[] = [];

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: PromptHistoryProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    onEdit: _onEdit,
    onOpen: _onOpen,
    draft: _draft,
    agent: _agent,
    chat: _chat,
    fileIcon: _fileIcon,
    formatCost: _formatCost,
    title: _title,
    surface: _surface,
    searchable: _searchable,
    filterable: _filterable,
    comparable: _comparable,
    filter: _filter,
    defaultFilter: _defaultFilter,
    onFilterChange: _onFilterChange,
    query: _query,
    defaultQuery: _defaultQuery,
    onQueryChange: _onQueryChange,
    pinnedIds: _pinnedIds,
    onTogglePin: _onTogglePin,
    onRetryPrompt: _onRetryPrompt,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

/** 受控值优先，否则使用内部状态；变化时总是通知使用者 */
function useControllable<T>(value: T | undefined, initial: T, onChange?: (next: T) => void) {
  const [inner, setInner] = useState(initial);
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [value ?? inner, set] as const;
}

interface HeaderSummary {
  turnCount: number;
  versionCount: number;
  totalCost: number | null;
}

function PromptHistoryHeader(props: {
  headingId: string;
  title: string;
  chat?: string;
  /** 仅成功态提供 */
  summary?: HeaderSummary;
  formatCost: (amount: number) => string;
  labels: PromptHistoryLabels;
}) {
  const { headingId, title, chat, summary, formatCost, labels } = props;
  return (
    <header data-slot="prompt-history-head">
      <PromptHistoryHeaderMark />
      <span id={headingId} data-slot="prompt-history-title" dir="auto" title={title}>
        {title}
      </span>
      {chat && (
        <span data-slot="prompt-history-chat" dir="auto" title={chat}>
          {chat}
        </span>
      )}
      {summary && (
        <span data-slot="prompt-history-sum" aria-live="polite">
          {labels.turnCount(summary.turnCount)}
          {summary.versionCount > 1 && (
            <span data-slot="prompt-history-versions">
              {" · "}
              {labels.versionCount(summary.versionCount)}
            </span>
          )}
          {summary.totalCost !== null && ` · ${formatCost(summary.totalCost)}`}
        </span>
      )}
    </header>
  );
}

function usePromptLayouts(
  turns: readonly PromptTurn[],
  head: string | undefined,
  filter: PromptHistoryFilter,
  query: string,
  pinnedSet: Set<string>,
  rowHeight: number,
) {
  const fullLayout = useMemo(
    () => buildPromptGraphLayout(turns, head, rowHeight),
    [turns, head, rowHeight],
  );
  const layout = useMemo(
    () =>
      buildPromptGraphLayout(
        filterPromptTurns(turns, head, filter, query, pinnedSet),
        head,
        rowHeight,
      ),
    [turns, head, filter, query, pinnedSet, rowHeight],
  );
  return { fullLayout, layout };
}

function usePromptHistoryView(data: PromptHistoryData | undefined, props: PromptHistoryBaseProps) {
  const {
    surface = "clean",
    defaultFilter = "all",
    defaultQuery = "",
    pinnedIds = [],
    formatCost = formatDefaultPromptCost,
  } = props;
  const turns = data?.turns ?? NO_TURNS;
  const [filter, setFilter] = useControllable<PromptHistoryFilter>(
    props.filter,
    defaultFilter,
    props.onFilterChange,
  );
  const [query, setQuery] = useControllable(props.query, defaultQuery, props.onQueryChange);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [compareRow, setCompareRow] = useState<LaidOutTurn | null>(null);
  const pinnedSet = useMemo(() => new Set(pinnedIds), [pinnedIds]);
  const rowHeight = surface === "classic" ? 32 : 30;
  const { fullLayout, layout } = usePromptLayouts(
    turns,
    data?.head,
    filter,
    query,
    pinnedSet,
    rowHeight,
  );
  const compareBase = findCompareBase(turns, compareRow);
  return {
    turns,
    surface,
    formatCost,
    filter,
    setFilter,
    query,
    setQuery,
    pinnedSet,
    editingId,
    setEditingId,
    focusId,
    setFocusId,
    compareRow,
    setCompareRow,
    compareBase,
    fullLayout,
    layout,
  };
}

type PromptHistoryView = ReturnType<typeof usePromptHistoryView>;

interface SectionProps {
  headingId: string;
  props: PromptHistoryBaseProps;
  view: PromptHistoryView;
  labels: PromptHistoryLabels;
}

function PromptHistoryDiffSection({ props, view, labels }: Omit<SectionProps, "headingId">) {
  const { compareRow, compareBase, formatCost, setCompareRow } = view;
  if (!props.comparable || !compareRow || !compareBase) return null;
  const { onOpen } = props;
  return (
    <PromptDiffPanel
      baseTurn={compareBase}
      targetTurn={compareRow.turn}
      version={compareRow.version}
      formatCost={formatCost}
      onClose={() => setCompareRow(null)}
      onOpenTarget={onOpen ? () => onOpen(compareRow.branchLeaf) : undefined}
      labels={labels}
    />
  );
}

function PromptHistoryToolbarSection({ props, view, labels }: Omit<SectionProps, "headingId">) {
  return (
    <PromptHistoryToolbar
      searchable={Boolean(props.searchable)}
      filterable={Boolean(props.filterable)}
      showPinnedFilter={Boolean(props.onTogglePin) || (props.pinnedIds?.length ?? 0) > 0}
      filter={view.filter}
      query={view.query}
      onFilterChange={view.setFilter}
      onQueryChange={view.setQuery}
      labels={labels}
    />
  );
}

function PromptHistoryListSection({ headingId, props, view, labels }: SectionProps) {
  return (
    <>
      <PromptHistoryList
        headingId={headingId}
        layout={view.layout}
        rootProps={props}
        labels={labels}
        editingId={view.editingId}
        focusId={view.focusId}
        pinnedSet={view.pinnedSet}
        formatCost={view.formatCost}
        setEditingId={view.setEditingId}
        setFocusId={view.setFocusId}
        onCompare={(row) =>
          view.setCompareRow((prev) => (prev?.turn.id === row.turn.id ? null : row))
        }
      />
      <PromptHistoryDiffSection props={props} view={view} labels={labels} />
    </>
  );
}

export function PromptHistory<TSource = PromptHistoryData>(props: PromptHistoryProps<TSource>) {
  const headingId = useId();
  const view = usePromptHistoryView(useAdaptedData(props), props);
  const status = resolveDataStatus(props.status, view.turns.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_PROMPT_HISTORY_LABELS, ...props.labels }),
    [props.labels],
  );
  const section = { headingId, props, view, labels };
  const summary =
    status === "success"
      ? {
          turnCount: view.turns.length,
          versionCount: view.fullLayout.versionCount,
          totalCost: sumTurnsCost(view.turns),
        }
      : undefined;

  return (
    <div
      data-slot="prompt-history"
      data-surface={view.surface}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn("font-sans [&_*]:box-border", props.className)}
      {...nativeDivProps(props)}
    >
      <style>{promptHistoryStyles}</style>
      <PromptHistoryHeader
        headingId={headingId}
        title={props.title ?? labels.title}
        chat={props.chat}
        summary={summary}
        formatCost={view.formatCost}
        labels={labels}
      />
      <PromptHistoryToolbarSection {...section} />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        <PromptHistoryListSection {...section} />
      </DataState>
    </div>
  );
}
