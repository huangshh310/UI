"use client";

/**
 * 评论正文、引用块、表情回应与相对时间：反引号片段渲染为命令 chip，
 * @提及使用 info 色（浅色品牌紫、深色高对比淡紫）。
 */
import { cn } from "@matt-ui/utils";
import type { ReactNode } from "react";
import type {
  CommentThreadMessage,
  CommentThreadQuote,
  CommentThreadReaction,
} from "./comment-thread.types.js";
import { COMMENT_THREAD_FOCUS } from "./comment-thread.variants.js";

const BODY_TOKEN = /(`[^`\n]+`|(?<![\p{L}\p{N}_])@[\p{L}\p{N}_-]+)/gu;
const DAY_FORMAT = new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric" });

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

export const CommentThreadQuoteBlock = ({ quote }: { quote: CommentThreadQuote }) => (
  <div className="mt-1.5 flex gap-2 [overflow-wrap:anywhere]">
    <span aria-hidden="true" className="w-0.5 shrink-0 rounded-full bg-input" />
    <div className="min-w-0">
      <span className="block text-[11.5px] font-medium text-foreground">回复 {quote.author}</span>
      {quote.excerpt && (
        <p className="m-0 line-clamp-2 text-[12px] leading-snug text-muted-foreground">
          {quote.excerpt}
        </p>
      )}
    </div>
  </div>
);

export const CommentThreadReactions = ({
  reactions,
  onReact,
}: {
  reactions: CommentThreadReaction[];
  onReact: (reaction: CommentThreadReaction) => void;
}) => (
  <div className="mt-2 flex flex-wrap items-center gap-1">
    {reactions.map((reaction) => (
      <button
        key={reaction.emoji}
        type="button"
        aria-label={`${reaction.emoji} ${reaction.count} 个回应${reaction.mine ? "，已选择" : ""}`}
        aria-pressed={Boolean(reaction.mine)}
        onClick={() => onReact(reaction)}
        className={cn(
          "inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-solid px-2.5 text-[11.5px] tabular-nums transition-colors duration-(--ui-duration-fast)",
          reaction.mine
            ? "border-info/40 bg-info/10 text-info"
            : "border-border bg-transparent text-muted-foreground hover:bg-secondary hover:text-foreground",
          COMMENT_THREAD_FOCUS,
        )}
      >
        <span aria-hidden="true">{reaction.emoji}</span>
        <span>{reaction.count}</span>
      </button>
    ))}
  </div>
);

const relativeLabel = (seconds: number) => {
  if (seconds < 45) return "刚刚";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} 分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.floor(hours / 24);
  return days < 30 ? `${days} 天前` : null;
};

export const formatCommentTime = (message: CommentThreadMessage, now: number) => {
  if (message.time) {
    const stamp = message.createdAt ? new Date(message.createdAt) : null;
    return {
      label: message.time,
      dateTime: stamp && !Number.isNaN(stamp.getTime()) ? stamp.toISOString() : undefined,
    };
  }
  if (message.createdAt === undefined) return null;
  const time = new Date(message.createdAt).getTime();
  if (Number.isNaN(time)) return null;
  const label = relativeLabel(Math.max(0, Math.round((now - time) / 1000)));
  return {
    label: label ?? DAY_FORMAT.format(time),
    dateTime: new Date(time).toISOString(),
  };
};
