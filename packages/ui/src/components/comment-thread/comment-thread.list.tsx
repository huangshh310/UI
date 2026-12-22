"use client";

/**
 * 消息滚动区：数据状态、消息行、输入中状态，以及展开明细后把它带回可视区。
 */
import type { ReactNode, RefObject } from "react";
import { DataState, type DataStatus, type DataStatusProps } from "../data-state/index.js";
import { CommentThreadEmpty, CommentThreadThinking } from "./comment-thread.feedback.js";
import { CommentThreadMessageRow } from "./comment-thread.message.js";
import type { CommentThreadView } from "./comment-thread.model.js";
import type {
  CommentThreadAuthor,
  CommentThreadMessage,
  CommentThreadReaction,
} from "./comment-thread.types.js";

const revealDetails = (id: string) =>
  requestAnimationFrame(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    document
      .getElementById(id)
      ?.scrollIntoView?.({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  });

export interface MessageListProps {
  items: CommentThreadMessage[];
  status: DataStatus;
  stateProps: DataStatusProps;
  pending: boolean;
  assistant?: CommentThreadAuthor;
  now: number;
  isEntering: (id: string) => boolean;
  openDetails: ReadonlySet<string>;
  detailsBaseId: string;
  listRef: RefObject<HTMLDivElement | null>;
  view: CommentThreadView;
  onToggleDetails: (id: string) => void;
  onQuote?: (message: CommentThreadMessage) => void;
  onReact?: (message: CommentThreadMessage, reaction: CommentThreadReaction) => void;
}

const MessageRows = ({
  items,
  now,
  isEntering,
  openDetails,
  detailsBaseId,
  view,
  onToggleDetails,
  onQuote,
  onReact,
}: MessageListProps) =>
  items.map((message, index) => {
    const detailsId = `${detailsBaseId}-${index}-details`;
    const open = openDetails.has(message.id);
    return (
      <CommentThreadMessageRow
        key={message.id}
        message={message}
        now={now}
        entering={isEntering(message.id)}
        open={open}
        detailsId={detailsId}
        view={view}
        onToggleDetails={() => {
          onToggleDetails(message.id);
          if (!open) revealDetails(detailsId);
        }}
        onQuote={onQuote}
        onReact={onReact && ((reaction) => onReact(message, reaction))}
      />
    );
  });

const ListState = ({ status, stateProps, pending, view }: MessageListProps): ReactNode => {
  // 空线程里等待智能体回复时只展示输入中状态
  if (status === "empty" && pending) return null;
  return (
    <DataState
      status={status}
      error={stateProps.error}
      onRetry={stateProps.onRetry}
      loadingState={stateProps.loadingState}
      emptyState={stateProps.emptyState ?? <CommentThreadEmpty label={view.labels.empty} />}
      errorState={stateProps.errorState}
      labels={view.labels}
      className="my-auto"
    />
  );
};

export const CommentThreadMessageList = ({ listRef, ...props }: MessageListProps) => (
  <div
    ref={listRef}
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 长线程需要支持键盘聚焦和滚动
    tabIndex={0}
    role="log"
    aria-label={props.view.labels.log}
    aria-live="polite"
    data-slot="comment-thread-list"
    className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 pt-4 pb-3 outline-none [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
  >
    {props.status === "success" ? (
      <MessageRows listRef={listRef} {...props} />
    ) : (
      <ListState listRef={listRef} {...props} />
    )}

    {props.pending && props.assistant && (
      <CommentThreadThinking assistant={props.assistant} labels={props.view.labels} />
    )}
  </div>
);
