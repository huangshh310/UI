"use client";

/**
 * CommentThread：评论浮窗。消息由使用者经 data 提供（可经 adapter 转换），
 * 标题和回复框固定在两端，展开明细或追加回复时仅消息区滚动；
 * 回复、表情回应、解决与关闭只回调使用者，未提供回调时不渲染对应入口。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useRef } from "react";
import { resolveDataStatus, useAdaptedData, type DataStatus } from "../data-state/index.js";
import { CommentThreadComposer } from "./comment-thread.composer.js";
import { CommentThreadMotion } from "./comment-thread.feedback.js";
import { CommentThreadHeader } from "./comment-thread.header.js";
import { CommentThreadMessageList } from "./comment-thread.list.js";
import {
  DEFAULT_COMMENT_THREAD_LABELS,
  defaultFormatCommentDate,
  type CommentThreadView,
} from "./comment-thread.model.js";
import type {
  CommentThreadBaseProps,
  CommentThreadData,
  CommentThreadMessage,
  CommentThreadProps,
} from "./comment-thread.types.js";
import { commentThreadCardVariants } from "./comment-thread.variants.js";
import { useCommentThreadState, type CommentThreadState } from "./use-comment-thread.js";
import { useThreadAutoScroll } from "./use-thread-scroll.js";

const EMPTY: CommentThreadMessage[] = [];

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeArticleProps<TSource>(props: CommentThreadProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    assistant: _assistant,
    title: _title,
    onReply: _onReply,
    onReact: _onReact,
    resolved: _resolved,
    defaultResolved: _defaultResolved,
    onResolveChange: _onResolveChange,
    onClose: _onClose,
    formatDate: _formatDate,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface ThreadFrameProps {
  props: CommentThreadBaseProps;
  items: CommentThreadMessage[];
  status: DataStatus;
  state: CommentThreadState;
  view: CommentThreadView;
}

/** 消息区与回复框；标题栏由外层渲染 */
const CommentThreadFrame = ({ props, items, status, state, view }: ThreadFrameProps) => {
  const detailsBaseId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { onReply, onReact } = props;
  useThreadAutoScroll(listRef, items.length, state.pending);
  return (
    <>
      <CommentThreadMessageList
        items={items}
        status={status}
        stateProps={props}
        pending={state.pending}
        assistant={props.assistant}
        now={state.now}
        isEntering={state.isEntering}
        openDetails={state.openDetails}
        detailsBaseId={detailsBaseId}
        listRef={listRef}
        view={view}
        onToggleDetails={state.toggleDetails}
        onQuote={
          onReply &&
          ((message) => {
            state.startQuote(message);
            inputRef.current?.focus();
          })
        }
        onReact={
          onReact && ((message, reaction) => onReact(message.id, reaction.emoji, !reaction.mine))
        }
      />
      {onReply && (
        <CommentThreadComposer
          placeholder={view.labels.replyPlaceholder(props.assistant?.name)}
          labels={view.labels}
          busy={state.pending}
          quote={state.quote}
          error={state.replyError}
          inputRef={inputRef}
          onCancelQuote={state.cancelQuote}
          onSubmit={state.submit}
        />
      )}
    </>
  );
};

export function CommentThread<TSource = CommentThreadData>(props: CommentThreadProps<TSource>) {
  const items = useAdaptedData(props) ?? EMPTY;
  const status = resolveDataStatus(props.status, items.length === 0);
  const state = useCommentThreadState(items, props);
  const titleId = useId();
  const { labels, formatDate } = props;
  const view = useMemo<CommentThreadView>(
    () => ({
      labels: { ...DEFAULT_COMMENT_THREAD_LABELS, ...labels },
      formatDate: formatDate ?? defaultFormatCommentDate,
    }),
    [labels, formatDate],
  );

  return (
    <article
      {...nativeArticleProps(props)}
      data-slot="comment-thread"
      data-status={status}
      data-resolved={state.resolved || undefined}
      aria-labelledby={titleId}
      aria-busy={state.pending || status === "loading" || undefined}
      className={cn(commentThreadCardVariants({ resolved: state.resolved }), props.className)}
    >
      <CommentThreadMotion />
      <CommentThreadHeader
        titleId={titleId}
        title={props.title ?? view.labels.title}
        count={status === "success" || status === "empty" ? items.length : null}
        resolved={state.resolved}
        labels={view.labels}
        onToggleResolved={props.onResolveChange && state.toggleResolved}
        onClose={props.onClose}
      />
      <CommentThreadFrame props={props} items={items} status={status} state={state} view={view} />
    </article>
  );
}
