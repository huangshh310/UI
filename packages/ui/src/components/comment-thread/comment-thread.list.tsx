"use client";

/**
 * 消息滚动区：空状态、消息行、输入中状态，以及展开明细后把它带回可视区。
 */
import type { RefObject } from "react";
import { CommentThreadEmpty, CommentThreadThinking } from "./comment-thread.feedback.js";
import { CommentThreadMessageRow } from "./comment-thread.message.js";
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

interface MessageListItemProps {
  message: CommentThreadMessage;
  index: number;
  now: number;
  entering: ReadonlySet<string>;
  openDetails: ReadonlySet<string>;
  detailsBaseId: string;
  reactionFor: (
    message: CommentThreadMessage,
    reaction: CommentThreadReaction,
  ) => CommentThreadReaction;
  onToggleDetails: (id: string) => void;
  onQuote: (message: CommentThreadMessage) => void;
  onReact: (message: CommentThreadMessage, reaction: CommentThreadReaction) => void;
}

const MessageListItem = ({
  message,
  index,
  now,
  entering,
  openDetails,
  detailsBaseId,
  reactionFor,
  onToggleDetails,
  onQuote,
  onReact,
}: MessageListItemProps) => {
  const detailsId = `${detailsBaseId}-${index}-details`;
  const open = openDetails.has(message.id);
  return (
    <CommentThreadMessageRow
      message={message}
      now={now}
      entering={entering.has(message.id)}
      open={open}
      detailsId={detailsId}
      reactions={(message.reactions ?? []).map((reaction) => reactionFor(message, reaction))}
      onToggleDetails={() => {
        onToggleDetails(message.id);
        if (!open) revealDetails(detailsId);
      }}
      onQuote={onQuote}
      onReact={(reaction) => onReact(message, reaction)}
    />
  );
};

interface MessageListProps {
  items: CommentThreadMessage[];
  pending: boolean;
  assistant?: CommentThreadAuthor;
  now: number;
  entering: ReadonlySet<string>;
  openDetails: ReadonlySet<string>;
  detailsBaseId: string;
  listRef: RefObject<HTMLDivElement | null>;
  reactionFor: (
    message: CommentThreadMessage,
    reaction: CommentThreadReaction,
  ) => CommentThreadReaction;
  onToggleDetails: (id: string) => void;
  onQuote: (message: CommentThreadMessage) => void;
  onReact: (message: CommentThreadMessage, reaction: CommentThreadReaction) => void;
}

export const CommentThreadMessageList = (props: MessageListProps) => {
  const { listRef } = props;
  return (
    <div
      ref={listRef}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 长线程需要支持键盘聚焦和滚动
      tabIndex={0}
      role="log"
      aria-label="评论记录"
      aria-live="polite"
      className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 pt-4 pb-3 outline-none [scrollbar-width:thin] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      {props.items.length === 0 && !props.pending && <CommentThreadEmpty />}
      {props.items.map((message, index) => (
        <MessageListItem
          key={message.id}
          message={message}
          index={index}
          now={props.now}
          entering={props.entering}
          openDetails={props.openDetails}
          detailsBaseId={props.detailsBaseId}
          reactionFor={props.reactionFor}
          onToggleDetails={props.onToggleDetails}
          onQuote={props.onQuote}
          onReact={props.onReact}
        />
      ))}
      {props.pending && props.assistant && <CommentThreadThinking assistant={props.assistant} />}
    </div>
  );
};
