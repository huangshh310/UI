"use client";

/**
 * Suggestions / Suggestion：无外框灵感启动卡、发丝分隔追问列表与流式追问胶囊组。
 * 建议条目由使用者经 data 提供（可经 adapter 转换）；缺少数据时进入空态，不渲染内置样例。
 */
import { cn } from "@matt-ui/utils";
import type { ReactNode } from "react";
import { useMemo } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  SuggestionCategoryRow,
  SuggestionListRow,
  SuggestionPills,
  SuggestionStarterGrid,
  useCategoryFilter,
  useSuggestionCategory,
} from "./suggestion-parts.js";
import type {
  SuggestionItem,
  SuggestionsData,
  SuggestionsLabels,
  SuggestionsProps,
} from "./suggestion.types.js";
import {
  DEFAULT_SUGGESTIONS_LABELS,
  suggestionListContainerVariants,
} from "./suggestion.variants.js";

export { Suggestion } from "./suggestion-parts.js";

const EMPTY_ITEMS: SuggestionItem[] = [];

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: SuggestionsProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    variant: _variant,
    size: _size,
    surface: _surface,
    scrollable: _scrollable,
    columns: _columns,
    onSelect: _onSelect,
    showCategoryFilter: _showCategoryFilter,
    category: _category,
    defaultCategory: _defaultCategory,
    onCategoryChange: _onCategoryChange,
    labels: _labels,
    className: _className,
    children: _children,
    ...rest
  } = props;
  return rest;
}

interface CardsBodyProps<TSource> {
  props: SuggestionsProps<TSource>;
  items: SuggestionItem[];
  labels: SuggestionsLabels;
  renderState: (content: ReactNode) => ReactNode;
}

function SuggestionsCardsBody<TSource>({
  props,
  items,
  labels,
  renderState,
}: CardsBodyProps<TSource>) {
  const { active, select } = useSuggestionCategory(props);
  const { options, effective, visible } = useCategoryFilter(
    items,
    active,
    props.showCategoryFilter ?? true,
    labels.allCategory,
  );
  return (
    <>
      {options.length > 0 && (
        <SuggestionCategoryRow
          options={options}
          active={effective}
          label={labels.categoryGroup}
          onSelect={select}
        />
      )}
      {renderState(
        <SuggestionStarterGrid
          items={visible}
          surface={props.surface ?? "default"}
          size={props.size ?? "md"}
          columns={props.columns ?? 2}
          onSelect={props.onSelect}
        />,
      )}
    </>
  );
}

function rootClassName<TSource>(props: SuggestionsProps<TSource>, mode: string) {
  if (mode === "list") return suggestionListContainerVariants({ surface: props.surface });
  if (mode === "cards") return "flex w-full flex-col gap-3 font-sans";
  return cn(
    "flex w-full items-center gap-2 font-sans",
    props.scrollable ? "flex-nowrap overflow-x-auto pb-1" : "flex-wrap",
  );
}

function listOrPills<TSource>(props: SuggestionsProps<TSource>, items: SuggestionItem[]) {
  const size = props.size ?? "md";
  if (props.children != null) return props.children;
  if (props.variant === "list") {
    return items.map((item) => (
      <SuggestionListRow key={item.id} item={item} size={size} onSelect={props.onSelect} />
    ));
  }
  return (
    <SuggestionPills
      items={items}
      size={size}
      surface={props.surface ?? "default"}
      onSelect={props.onSelect}
    />
  );
}

export function Suggestions<TSource = SuggestionsData>(props: SuggestionsProps<TSource>) {
  const items = useAdaptedData(props) ?? EMPTY_ITEMS;
  const hasChildren = props.children != null;
  const mode = hasChildren ? "pills" : (props.variant ?? "pills");
  const labels = useMemo(
    () => ({ ...DEFAULT_SUGGESTIONS_LABELS, ...props.labels }),
    [props.labels],
  );
  const status = resolveDataStatus(props.status, !hasChildren && items.length === 0);
  const renderState = (content: ReactNode) => (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
    >
      {content}
    </DataState>
  );

  return (
    <div
      data-slot="suggestions"
      data-variant={mode}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(rootClassName(props, mode), props.className)}
      {...nativeDivProps(props)}
    >
      {mode === "cards" ? (
        <SuggestionsCardsBody
          props={props}
          items={items}
          labels={labels}
          renderState={renderState}
        />
      ) : (
        renderState(listOrPills(props, items))
      )}
    </div>
  );
}
