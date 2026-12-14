"use client";

/**
 * 评论浮窗的标题和回复框固定在两端，展开明细或追加回复时仅消息区滚动。
 */
import { cn } from "@matt-ui/utils";
import { useId, useRef } from "react";
import type { ReactNode, RefObject } from "react";
import { CommentThreadComposer } from "./comment-thread.composer.js";
import { CommentThreadMotion } from "./comment-thread.feedback.js";
import { CommentThreadHeader } from "./comment-thread.header.js";
import { CommentThreadMessageList } from "./comment-thread.list.js";
import type { CommentThreadAuthor, CommentThreadProps } from "./comment-thread.types.js";
import { commentThreadCardVariants } from "./comment-thread.variants.js";
import type { CommentThreadState } from "./use-comment-thread.js";
import { useCommentThreadState } from "./use-comment-thread.js";
import { useThreadAutoScroll } from "./use-thread-scroll.js";

const DEFAULT_CURRENT_USER: CommentThreadAuthor = { name: "你", kind: "user" };

const readProps = ({
  messages,
  initialMessages,
  currentUser = DEFAULT_CURRENT_USER,
  assistant,
  title = "评论",
  replyPlaceholder,
  onReply,
  onReact,
  onResolveChange,
  defaultResolved = false,
  onClose,
  className,
  ...sectionProps
}: CommentThreadProps) => ({
  messages,
  initialMessages,
  currentUser,
  assistant,
  title,
  replyPlaceholder,
  onReply,
  onReact,
  onResolveChange,
  defaultResolved,
  onClose,
  className,
  sectionProps,
});

interface ThreadBodyProps {
  state: CommentThreadState;
  assistant?: CommentThreadAuthor;
  title: ReactNode;
  titleId: string;
  detailsBaseId: string;
  listRef: RefObject<HTMLDivElement | null>;
  inputRef: RefObject<HTMLInputElement | null>;
  placeholder: string;
  onResolveChange?: (resolved: boolean) => void;
  onClose?: () => void;
}

const CommentThreadFrame = ({
  state,
  assistant,
  title,
  titleId,
  detailsBaseId,
  listRef,
  inputRef,
  placeholder,
  onResolveChange,
  onClose,
}: ThreadBodyProps) => (
  <>
    <CommentThreadHeader
      titleId={titleId}
      title={title}
      count={state.items.length}
      resolved={state.resolved}
      onResolveChange={onResolveChange}
      onToggleResolved={state.toggleResolved}
      onClose={onClose}
    />
    <CommentThreadMessageList
      items={state.items}
      pending={state.pending}
      assistant={assistant}
      now={state.now}
      entering={state.entering}
      openDetails={state.openDetails}
      detailsBaseId={detailsBaseId}
      listRef={listRef}
      reactionFor={state.reactionFor}
      onToggleDetails={state.toggleDetails}
      onQuote={(message) => {
        state.startQuote(message);
        inputRef.current?.focus();
      }}
      onReact={state.react}
    />
    <CommentThreadComposer
      placeholder={placeholder}
      busy={state.pending}
      quote={state.quote}
      error={state.replyError}
      inputRef={inputRef}
      onCancelQuote={state.cancelQuote}
      onSubmit={state.submit}
    />
  </>
);

export const CommentThread = (props: CommentThreadProps) => {
  const config = readProps(props);
  const state = useCommentThreadState(config);
  const titleId = useId();
  const detailsBaseId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const placeholder =
    config.replyPlaceholder ??
    (config.assistant ? `回复，或提问 @${config.assistant.name}…` : "回复这条评论…");

  useThreadAutoScroll(listRef, state.items.length, state.pending);

  return (
    <article
      {...config.sectionProps}
      data-slot="comment-thread"
      data-resolved={state.resolved || undefined}
      aria-labelledby={titleId}
      aria-busy={state.pending || undefined}
      className={cn(commentThreadCardVariants({ resolved: state.resolved }), config.className)}
    >
      <CommentThreadMotion />
      <CommentThreadFrame
        state={state}
        assistant={config.assistant}
        title={config.title}
        titleId={titleId}
        detailsBaseId={detailsBaseId}
        listRef={listRef}
        inputRef={inputRef}
        placeholder={placeholder}
        onResolveChange={config.onResolveChange}
        onClose={config.onClose}
      />
    </article>
  );
};
