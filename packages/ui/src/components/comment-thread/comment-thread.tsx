"use client";

/**
 * CommentThread：卡片式评论线程——主评论、缩进嵌套回复、智能体执行报告与
 * 可折叠 Details 明细；底部常驻回复输入框，新回复滑入追加，可 Resolve 淡化整个线程。
 */
import { cn } from "@matt-ui/utils";
import { Check, X } from "lucide-react";
import type { ReactNode } from "react";
import {
  AuthorAvatar,
  AuthorLine,
  CommentThreadKeyframeStyle,
  ReplyComposer,
  ReplyList,
  renderBodyWithChips,
} from "./comment-thread.parts.js";
import type { CommentThreadItem, CommentThreadProps } from "./comment-thread.types.js";
import { DetailsPanel, StatusRow } from "./comment-thread.details.js";
import { useCommentThreadState } from "./use-comment-thread.js";
import { COMMENT_THREAD_FOCUS_RING, commentThreadVariants } from "./comment-thread.variants.js";

/** 头部操作区：Resolve 切换与关闭按钮按外部回调条件挂载 */
const ThreadActions = ({
  resolved,
  onResolveChange,
  onToggleResolved,
  onClose,
}: {
  resolved: boolean;
  onResolveChange?: (resolved: boolean) => void;
  onToggleResolved: () => void;
  onClose?: () => void;
}) => (
  <div className="flex shrink-0 items-center gap-1.5">
    {onResolveChange && (
      <button
        type="button"
        aria-pressed={resolved}
        onClick={onToggleResolved}
        className={cn(
          "inline-flex h-6 cursor-pointer items-center gap-1 rounded-full border border-solid px-2 text-[11px] font-medium transition-colors",
          resolved
            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
            : "border-border/70 bg-transparent text-muted-foreground hover:text-foreground dark:border-white/12",
          COMMENT_THREAD_FOCUS_RING,
        )}
      >
        <Check aria-hidden="true" className="size-3" />
        {resolved ? "已解决" : "解决"}
      </button>
    )}
    {onClose && (
      <button
        type="button"
        aria-label="关闭"
        onClick={onClose}
        className={cn(
          "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:text-foreground",
          COMMENT_THREAD_FOCUS_RING,
        )}
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
    )}
  </div>
);

const ThreadHeader = ({
  title,
  messageCount,
  resolved,
  onResolveChange,
  onToggleResolved,
  onClose,
}: {
  title: ReactNode;
  messageCount: number;
  resolved: boolean;
  onResolveChange?: (resolved: boolean) => void;
  onToggleResolved: () => void;
  onClose?: () => void;
}) => (
  <header className="flex items-center justify-between gap-3 border-b border-solid border-border/60 px-4 py-3 dark:border-white/8">
    <h2 className="m-0 flex min-w-0 items-center gap-2 text-[13px] font-medium tracking-tight text-foreground">
      <span className="truncate">{title}</span>
      <span className="shrink-0 text-[11px] font-normal text-muted-foreground tabular-nums">
        {messageCount} 条消息
      </span>
    </h2>
    <ThreadActions
      resolved={resolved}
      onResolveChange={onResolveChange}
      onToggleResolved={onToggleResolved}
      onClose={onClose}
    />
  </header>
);

/** 主评论卡片：作者行、正文 chips、状态行与可折叠 Details 明细 */
const MainComment = ({
  comment,
  detailsOpen,
  detailsId,
  onToggleDetails,
}: {
  comment: CommentThreadItem;
  detailsOpen: boolean;
  detailsId: string;
  onToggleDetails: () => void;
}) => (
  <div className="flex gap-3">
    <AuthorAvatar author={comment.author} />
    <div className="min-w-0 flex-1">
      <AuthorLine author={comment.author} time={comment.time} />
      <div className="mt-1.5 text-xs leading-relaxed text-foreground/90">
        {renderBodyWithChips(comment.body)}
      </div>
      {comment.status && (
        <StatusRow
          status={comment.status}
          statusLabel={comment.statusLabel}
          hasDetails={Boolean(comment.details && comment.details.length > 0)}
          open={detailsOpen}
          controlsId={detailsId}
          onToggle={onToggleDetails}
        />
      )}
      {comment.details && comment.details.length > 0 && (
        <DetailsPanel details={comment.details} open={detailsOpen} id={detailsId} />
      )}
    </div>
  </div>
);

export const CommentThread = ({
  comment,
  title = "评论",
  replyPlaceholder = "回复这条评论…",
  onReply,
  onResolveChange,
  defaultResolved = false,
  onClose,
  className,
  ...props
}: CommentThreadProps) => {
  const state = useCommentThreadState({ comment, defaultResolved, onReply, onResolveChange });
  const { resolved, messageCount, toggleResolved } = state;

  return (
    <article
      data-slot="comment-thread"
      aria-busy={comment.status === "thinking" || undefined}
      className={cn(commentThreadVariants({ resolved }), className)}
      {...props}
    >
      <CommentThreadKeyframeStyle />
      <ThreadHeader
        title={title}
        messageCount={messageCount}
        resolved={resolved}
        onResolveChange={onResolveChange}
        onToggleResolved={toggleResolved}
        onClose={onClose}
      />

      <ThreadBody comment={comment} state={state} placeholder={replyPlaceholder} />
    </article>
  );
};

/** 线程主体：主评论、回复列表与常驻输入框；Resolve 后整体淡化 */
const ThreadBody = ({
  comment,
  state,
  placeholder,
}: {
  comment: CommentThreadItem;
  state: ReturnType<typeof useCommentThreadState>;
  placeholder: string;
}) => {
  const { replies, enteringIds, detailsOpen, detailsId, resolved, setDetailsOpen, submit } = state;
  return (
    <div
      className={cn(
        "flex flex-col gap-4 p-4 transition-opacity duration-300 motion-reduce:transition-none",
        resolved && "opacity-55",
      )}
    >
      <MainComment
        comment={comment}
        detailsOpen={detailsOpen}
        detailsId={detailsId}
        onToggleDetails={() => setDetailsOpen((prev) => !prev)}
      />

      {replies.length > 0 && (
        <div className="border-t border-solid border-border/55 pt-3 dark:border-white/8">
          <ReplyList replies={replies} enteringIds={enteringIds} />
        </div>
      )}

      <ReplyComposer
        placeholder={placeholder}
        disabled={comment.status === "thinking"}
        onSubmit={submit}
      />
    </div>
  );
};
