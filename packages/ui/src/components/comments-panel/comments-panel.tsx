"use client";

/**
 * CommentsPanel：400px 评论浮窗。评论由使用者经 data 提供（可经 adapter 转换），
 * 组件负责筛选页签、排序菜单、/edit 运行与撤销、逐条解决与固定底部输入区；
 * 新增、运行、撤销与解决只回调使用者，未提供回调时不渲染对应入口。
 */
import { cn } from "@matt-ui/utils";
import { MessagesSquare } from "lucide-react";
import { useId, useMemo, useRef } from "react";
import type { RefObject } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import { CommentsPanelComposer } from "./comments-panel.composer.js";
import { CommentsPanelHeader } from "./comments-panel.header.js";
import { CommentsPanelItem } from "./comments-panel.item.js";
import {
  DEFAULT_COMMENTS_PANEL_LABELS,
  defaultFormatCommentsDate,
  type CommentsPanelView,
} from "./comments-panel.model.js";
import { CommentsPanelToolbar } from "./comments-panel.toolbar.js";
import type {
  CommentsPanelBaseProps,
  CommentsPanelComment,
  CommentsPanelData,
  CommentsPanelProps,
} from "./comments-panel.types.js";
import { commentsPanelVariants } from "./comments-panel.variants.js";
import { useCommentsPanel, type CommentsPanelState } from "./use-comments-panel.js";
import { useCommentsPanelScroll } from "./use-comments-panel-scroll.js";

const EMPTY: CommentsPanelComment[] = [];

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeArticleProps<TSource>(props: CommentsPanelProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    currentUser: _currentUser,
    title: _title,
    placeholder: _placeholder,
    filter: _filter,
    defaultFilter: _defaultFilter,
    onFilterChange: _onFilterChange,
    sort: _sort,
    defaultSort: _defaultSort,
    onSortChange: _onSortChange,
    onAdd: _onAdd,
    onRunEdit: _onRunEdit,
    onUndoEdit: _onUndoEdit,
    onResolveChange: _onResolveChange,
    onClose: _onClose,
    formatDate: _formatDate,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const CommentsPanelEmpty = ({ label }: { label: string }) => (
  <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
    <span className="grid size-9 place-items-center rounded-full bg-secondary text-muted-foreground">
      <MessagesSquare aria-hidden="true" className="size-4" />
    </span>
    <p className="m-0 text-[13px] text-muted-foreground">{label}</p>
  </div>
);

const CommentRows = ({ state, view }: { state: CommentsPanelState; view: CommentsPanelView }) =>
  state.visible.length === 0 ? (
    <CommentsPanelEmpty label={view.labels.noMatches} />
  ) : (
    <ul aria-live="polite" className="m-0 list-none divide-y divide-border p-0">
      {state.visible.map((comment) => (
        <CommentsPanelItem
          key={comment.id}
          comment={comment}
          now={state.now}
          view={view}
          running={state.runningId === comment.id}
          failed={state.failed.has(comment.id)}
          onResolve={state.toggleResolve}
          onRun={state.runEdit}
          onUndo={state.undoEdit}
        />
      ))}
    </ul>
  );

interface ListProps {
  props: CommentsPanelBaseProps;
  status: DataStatus;
  state: CommentsPanelState;
  view: CommentsPanelView;
  listRef: RefObject<HTMLDivElement | null>;
  panelId: string;
}

const CommentsPanelList = ({ props, status, state, view, listRef, panelId }: ListProps) => (
  <div
    id={panelId}
    ref={listRef}
    role="tabpanel"
    aria-labelledby={`${panelId}-tab-${state.filter}`}
    tabIndex={0}
    data-slot="comments-panel-list"
    className="min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
  >
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState ?? <CommentsPanelEmpty label={view.labels.empty} />}
      errorState={props.errorState}
      labels={view.labels}
      className="h-full"
    >
      <CommentRows state={state} view={view} />
    </DataState>
  </div>
);

const useView = ({ labels, formatDate }: CommentsPanelBaseProps) =>
  useMemo<CommentsPanelView>(
    () => ({
      labels: { ...DEFAULT_COMMENTS_PANEL_LABELS, ...labels },
      formatDate: formatDate ?? defaultFormatCommentsDate,
    }),
    [labels, formatDate],
  );

export function CommentsPanel<TSource = CommentsPanelData>(props: CommentsPanelProps<TSource>) {
  const items = useAdaptedData(props) ?? EMPTY;
  const status = resolveDataStatus(props.status, items.length === 0);
  const view = useView(props);
  const state = useCommentsPanel(items, props, view);
  const titleId = useId();
  const panelId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  useCommentsPanelScroll(listRef, items);

  return (
    <article
      {...nativeArticleProps(props)}
      data-slot="comments-panel"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(commentsPanelVariants(), props.className)}
    >
      <CommentsPanelHeader
        titleId={titleId}
        title={props.title ?? view.labels.title}
        closeLabel={view.labels.close}
        onClose={props.onClose}
      />
      <CommentsPanelToolbar
        filter={state.filter}
        onFilterChange={state.setFilter}
        sort={state.sort}
        onSortChange={state.setSort}
        editCount={state.editCount}
        panelId={panelId}
        tabIdPrefix={panelId}
        labels={view.labels}
      />
      <CommentsPanelList {...{ props, status, state, view, listRef, panelId }} />
      {props.onAdd && (
        <CommentsPanelComposer
          currentUser={props.currentUser}
          placeholder={props.placeholder ?? view.labels.placeholder}
          labels={view.labels}
          onSubmit={props.onAdd}
        />
      )}
      <output className="sr-only">{state.announcement}</output>
    </article>
  );
}
