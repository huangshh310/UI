"use client";

/**
 * 评论正文、引用块与表情回应：反引号片段渲染为命令 chip，
 * @提及使用 info 色（浅色品牌紫、深色高对比淡紫）。
 */
import { cn } from "@matt-ui/utils";
import type { ReactNode } from "react";
import type { CommentThreadLabels } from "./comment-thread.types.js";
import type { CommentThreadQuote, CommentThreadReaction } from "./comment-thread.types.js";
import { COMMENT_THREAD_FOCUS } from "./comment-thread.variants.js";

const BODY_TOKEN = /(`[^`\n]+`|(?<![\p{L}\p{N}_])@[\p{L}\p{N}_-]+)/gu;

export const CommentThreadBody = ({ body }: { body: ReactNode }) => {
  if (typeof body !== "string" || (!body.includes("`") && !body.includes("@"))) return <>{body}</>;
  return (
    <>
      {body.split(BODY_TOKEN).map((part, index) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
          return (
            <code
              key={index}
              className="rounded-sm bg-secondary px-1.5 py-0.5 font-sans text-xs font-medium text-muted-foreground"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith("@") && part.length > 1) {
          return (
            <span key={index} data-slot="comment-thread-mention" className="font-medium text-info">
              {part}
            </span>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
};

export const CommentThreadQuoteBlock = ({
  quote,
  labels,
}: {
  quote: CommentThreadQuote;
  labels: CommentThreadLabels;
}) => (
  <div className="mt-1.5 flex gap-2 [overflow-wrap:anywhere]">
    <span aria-hidden="true" className="w-0.5 shrink-0 rounded-full bg-input" />
    <div className="min-w-0">
      <span className="block text-[11.5px] font-medium text-foreground">
        {labels.replyingTo(quote.author)}
      </span>
      {quote.excerpt && (
        <p className="m-0 line-clamp-2 text-[12px] leading-snug text-muted-foreground">
          {quote.excerpt}
        </p>
      )}
    </div>
  </div>
);

const PILL =
  "inline-flex h-7 items-center gap-1 rounded-full border border-solid px-2.5 text-[11.5px] tabular-nums";

const pillTone = (mine: boolean | undefined) =>
  mine
    ? "border-info/40 bg-info/10 text-info"
    : "border-border bg-transparent text-muted-foreground";

/** 提供 onReact 时渲染为可切换按钮，否则只读展示 */
export const CommentThreadReactions = ({
  reactions,
  labels,
  onReact,
}: {
  reactions: CommentThreadReaction[];
  labels: CommentThreadLabels;
  onReact?: (reaction: CommentThreadReaction) => void;
}) => (
  <div className="mt-2 flex flex-wrap items-center gap-1">
    {reactions.map((reaction) => {
      const label = labels.reaction(reaction.emoji, reaction.count, Boolean(reaction.mine));
      if (!onReact) {
        return (
          <span key={reaction.emoji} className={cn(PILL, pillTone(reaction.mine))}>
            <span aria-hidden="true">{reaction.emoji}</span>
            <span aria-hidden="true">{reaction.count}</span>
            <span className="sr-only">{label}</span>
          </span>
        );
      }
      return (
        <button
          key={reaction.emoji}
          type="button"
          aria-label={label}
          aria-pressed={Boolean(reaction.mine)}
          onClick={() => onReact(reaction)}
          className={cn(
            PILL,
            pillTone(reaction.mine),
            "cursor-pointer transition-colors duration-(--ui-duration-fast)",
            !reaction.mine && "hover:bg-secondary hover:text-foreground",
            COMMENT_THREAD_FOCUS,
          )}
        >
          <span aria-hidden="true">{reaction.emoji}</span>
          <span>{reaction.count}</span>
        </button>
      );
    })}
  </div>
);
