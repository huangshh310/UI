"use client";

/**
 * CommentThread 的子部件：像素星形/首字母头像、作者行、命令 chip 渲染、
 * 嵌套回复列表（滑入追加动画）与底部常驻回复输入框。
 */
import { cn } from "@matt-ui/utils";
import { SendHorizonal } from "lucide-react";
import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import type { CommentThreadAuthor, CommentThreadReply } from "./comment-thread.types.js";
import { COMMENT_THREAD_FOCUS_RING } from "./comment-thread.variants.js";

/** 像素风四芒星：3x3 网格叠出的 sparkle，供智能体头像使用 */
export const PixelSparkle = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 12 12"
    className={cn("size-3", className)}
    fill="currentColor"
  >
    <rect x="5" y="0" width="2" height="4" rx="0.5" />
    <rect x="5" y="8" width="2" height="4" rx="0.5" />
    <rect x="0" y="5" width="4" height="2" rx="0.5" />
    <rect x="8" y="5" width="4" height="2" rx="0.5" />
    <rect x="4.5" y="4.5" width="3" height="3" rx="0.5" />
  </svg>
);

export const AuthorAvatar = ({
  author,
  small,
}: {
  author: CommentThreadAuthor;
  small?: boolean;
}) => {
  if (author.avatar) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex shrink-0 overflow-hidden rounded-full",
          small ? "size-6" : "size-8",
        )}
      >
        {author.avatar}
      </span>
    );
  }
  if (author.kind === "agent") {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 text-white dark:from-sky-500 dark:to-indigo-600",
          small ? "size-6" : "size-8",
        )}
      >
        <PixelSparkle className={small ? "size-2.5" : "size-3.5"} />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border border-solid border-border/70 bg-secondary font-semibold text-foreground dark:border-white/10",
        small ? "size-6 text-[10px]" : "size-8 text-[11px]",
      )}
    >
      {author.name.trim().slice(0, 1).toUpperCase()}
    </span>
  );
};

export const AuthorLine = ({
  author,
  time,
  small,
}: {
  author: CommentThreadAuthor;
  time?: string;
  small?: boolean;
}) => (
  <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
    <span className={cn("font-semibold text-foreground", small ? "text-[11px]" : "text-xs")}>
      {author.name}
    </span>
    {author.role && (
      <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
        {author.role}
      </span>
    )}
    {time && <span className="text-[10px] text-muted-foreground tabular-nums">{time}</span>}
  </div>
);

const COMMAND_SPLIT = /(`[^`\n]+`)/g;

/** 把字符串正文中的反引号片段渲染为灰底等宽命令 chip；非字符串原样返回 */
export const renderBodyWithChips = (body: ReactNode): ReactNode => {
  if (typeof body !== "string") return body;
  if (!body.includes("`")) return body;
  const parts = body.split(COMMAND_SPLIT);
  return parts.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={index}
          className="mx-0.5 inline-flex translate-y-[-1px] items-center rounded-md border border-solid border-border/60 bg-muted px-1.5 py-0.5 font-mono text-[10.5px] font-medium leading-none text-foreground dark:border-white/10"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={index}>{part}</span>;
  });
};

/** 新追加回复的滑入动画（reduced-motion 下禁用） */
const REPLY_ENTER_CLASS =
  "motion-safe:animate-[comment-thread-reply-in_380ms_cubic-bezier(0.22,1,0.36,1)]";

export const CommentThreadKeyframeStyle = () => (
  <style>{`
@keyframes comment-thread-reply-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
`}</style>
);

const MAX_DEPTH = 2;

const ReplyItem = ({
  reply,
  depth,
  entering,
}: {
  reply: CommentThreadReply;
  depth: number;
  entering: boolean;
}) => (
  <li
    className={cn(
      "relative m-0 flex gap-2.5 p-0",
      depth > 0 &&
        "pl-3 before:absolute before:top-0 before:bottom-0 before:left-0 before:w-px before:bg-border/70 dark:before:bg-white/10",
      entering && REPLY_ENTER_CLASS,
    )}
    data-slot="comment-thread-reply"
  >
    <AuthorAvatar author={reply.author} small />
    <div className="min-w-0 flex-1">
      <AuthorLine author={reply.author} time={reply.time} small />
      <p className="m-0 mt-1 text-xs leading-relaxed text-foreground/90">
        {renderBodyWithChips(reply.body)}
      </p>
      {reply.replies && reply.replies.length > 0 && depth < MAX_DEPTH && (
        <ul className="m-0 mt-2.5 flex list-none flex-col gap-2.5 p-0">
          {reply.replies.map((nested) => (
            <ReplyItem key={nested.id} reply={nested} depth={depth + 1} entering={false} />
          ))}
        </ul>
      )}
    </div>
  </li>
);

/** 拍平嵌套回复供计数 */
export const countReplies = (replies: CommentThreadReply[]): number =>
  replies.reduce((total, reply) => total + 1 + countReplies(reply.replies ?? []), 0);

export const ReplyList = ({
  replies,
  enteringIds,
}: {
  replies: CommentThreadReply[];
  enteringIds: ReadonlySet<string>;
}) => (
  <ul className="m-0 flex list-none flex-col gap-3 p-0">
    {replies.map((reply) => (
      <ReplyItem key={reply.id} reply={reply} depth={0} entering={enteringIds.has(reply.id)} />
    ))}
  </ul>
);

export const ReplyComposer = ({
  placeholder,
  disabled,
  onSubmit,
}: {
  placeholder: string;
  disabled: boolean;
  onSubmit: (body: string) => void;
}) => {
  const [draft, setDraft] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const body = draft.trim();
    if (!body) return;
    onSubmit(body);
    setDraft("");
  };
  return (
    <form onSubmit={submit} className="flex items-center gap-2">
      <input
        type="text"
        aria-label="回复内容"
        placeholder={placeholder}
        value={draft}
        disabled={disabled}
        onChange={(event) => setDraft(event.target.value)}
        className={cn(
          "h-9 min-w-0 flex-1 rounded-full border border-solid border-input bg-card px-3.5 text-xs text-foreground placeholder:text-muted-foreground disabled:opacity-60 dark:border-white/12 dark:bg-white/[0.03]",
          COMMENT_THREAD_FOCUS_RING,
        )}
      />
      <button
        type="submit"
        aria-label="发送"
        disabled={disabled || draft.trim().length === 0}
        className={cn(
          "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-foreground text-background transition-colors hover:bg-foreground/88 disabled:cursor-not-allowed disabled:opacity-40",
          COMMENT_THREAD_FOCUS_RING,
        )}
      >
        <SendHorizonal aria-hidden="true" className="size-3.5" />
      </button>
    </form>
  );
};
