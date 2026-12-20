"use client";

/**
 * 一条评论消息：头像、作者行与引用按钮、引用块、正文、状态明细和表情回应。
 */
import { cn } from "@matt-ui/utils";
import { CornerUpLeft } from "lucide-react";
import { CommentThreadAuthorLine, CommentThreadAvatar } from "./comment-thread.avatar.js";
import {
  CommentThreadBody,
  CommentThreadQuoteBlock,
  CommentThreadReactions,
} from "./comment-thread.body.js";
import { CommentThreadDetails, CommentThreadStatusRow } from "./comment-thread.details.js";
import { formatCommentTime, type CommentThreadView } from "./comment-thread.model.js";
import type { CommentThreadMessage, CommentThreadReaction } from "./comment-thread.types.js";
import { COMMENT_THREAD_FOCUS } from "./comment-thread.variants.js";

const ReplyButton = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClick}
    className={cn(
      "order-first -my-1 grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-opacity duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground pointer-fine:opacity-0 group-hover/message:opacity-100 focus-visible:opacity-100 motion-reduce:transition-none pointer-coarse:-my-3 pointer-coarse:size-11",
      COMMENT_THREAD_FOCUS,
    )}
  >
    <CornerUpLeft aria-hidden="true" className="size-3.5" />
  </button>
);

interface MessageContentProps {
  message: CommentThreadMessage;
  time?: string;
  dateTime?: string;
  open: boolean;
  detailsId: string;
  reactions: CommentThreadReaction[];
  view: CommentThreadView;
  onToggleDetails: () => void;
  onQuote?: () => void;
  onReact?: (reaction: CommentThreadReaction) => void;
}

const MessageContent = ({
  message,
  time,
  dateTime,
  open,
  detailsId,
  reactions,
  view,
  onToggleDetails,
  onQuote,
  onReact,
}: MessageContentProps) => {
  const hasDetails = Boolean(message.status && message.details?.length);
  return (
    <div className="min-w-0 flex-1">
      <CommentThreadAuthorLine author={message.author} time={time} dateTime={dateTime}>
        {onQuote && (
          <ReplyButton label={view.labels.quoteMessage(message.author.name)} onClick={onQuote} />
        )}
      </CommentThreadAuthorLine>
      {message.quote && <CommentThreadQuoteBlock quote={message.quote} labels={view.labels} />}
      {message.body != null && (
        <div className="mt-1 whitespace-pre-line text-foreground/90 [overflow-wrap:anywhere]">
          <CommentThreadBody body={message.body} />
        </div>
      )}
      {message.status && (
        <CommentThreadStatusRow
          status={message.status}
          statusLabel={message.statusLabel}
          hasDetails={hasDetails}
          open={open}
          controlsId={detailsId}
          labels={view.labels}
          onToggle={onToggleDetails}
        />
      )}
      {hasDetails && message.details && (
        <CommentThreadDetails details={message.details} open={open} id={detailsId} />
      )}
      {reactions.length > 0 && (
        <CommentThreadReactions reactions={reactions} labels={view.labels} onReact={onReact} />
      )}
    </div>
  );
};

export const CommentThreadMessageRow = ({
  message,
  now,
  entering,
  open,
  detailsId,
  view,
  onToggleDetails,
  onQuote,
  onReact,
}: {
  message: CommentThreadMessage;
  now: number;
  entering: boolean;
  open: boolean;
  detailsId: string;
  view: CommentThreadView;
  onToggleDetails: () => void;
  onQuote?: (message: CommentThreadMessage) => void;
  onReact?: (reaction: CommentThreadReaction) => void;
}) => {
  const timestamp = formatCommentTime(message, now, view);
  return (
    <article
      data-slot="comment-thread-message"
      className={cn(
        "group/message flex min-w-0 shrink-0 gap-2",
        entering &&
          "motion-safe:animate-[matt-comment-thread-enter_var(--ui-duration-slow)_var(--ui-ease-out)_both]",
      )}
    >
      <CommentThreadAvatar author={message.author} />
      <MessageContent
        message={message}
        time={timestamp?.label}
        dateTime={timestamp?.dateTime}
        open={open}
        detailsId={detailsId}
        reactions={message.reactions ?? []}
        view={view}
        onToggleDetails={onToggleDetails}
        onQuote={onQuote && (() => onQuote(message))}
        onReact={onReact}
      />
    </article>
  );
};
