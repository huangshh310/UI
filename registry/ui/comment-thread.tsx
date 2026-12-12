// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * CommentThread：卡片式评论线程——主评论、缩进嵌套回复、智能体执行报告与
 * 可折叠 Details 明细；底部常驻回复输入框，新回复滑入追加，可 Resolve 淡化整个线程。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Check, CheckCircle2, ChevronDown, CircleX, Loader2, SendHorizonal, X } from "lucide-react";
import { type ComponentProps, type FormEvent, type ReactNode, useId, useState } from "react";

export const commentThreadVariants = cva(
  "w-full overflow-hidden rounded-2xl border border-solid border-border/75 bg-card font-sans text-foreground shadow-sm transition-colors duration-300 motion-reduce:transition-none dark:border-white/10",
  {
    variants: {
      resolved: {
        true: "border-emerald-500/45 dark:border-emerald-400/35",
        false: "",
      },
    },
    defaultVariants: {
      resolved: false,
    },
  },
);

export const COMMENT_THREAD_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
/** 评论作者 */
export interface CommentThreadAuthor {
  /** 显示名称 */
  name: string;
  /** 角色或来源，例如「Reviewer Agent」 */
  role?: string;
  /** 作者类型：agent 使用像素星形头像与渐变底，user 使用浅色底首字母 */
  kind?: "user" | "agent";
  /** 自定义头像；缺省时按 kind 渲染 */
  avatar?: ReactNode;
}

/** 处理详情中的一行（label/value 对）；details 也接受纯字符串行 */
export interface CommentThreadDetail {
  /** 行标签 */
  label: string;
  /** 行内容 */
  value: ReactNode;
}

/** 一条回复（可继续嵌套，渲染最多缩进两层） */
export interface CommentThreadReply {
  /** 稳定标识 */
  id: string;
  /** 回复作者 */
  author: CommentThreadAuthor;
  /** 回复正文；字符串中的反引号片段（如 `/edit`）渲染为命令 chip */
  body: ReactNode;
  /** 时间文案 */
  time?: string;
  /** 嵌套回复 */
  replies?: CommentThreadReply[];
}

/** 主评论 */
export interface CommentThreadItem {
  /** 稳定标识 */
  id: string;
  /** 作者 */
  author: CommentThreadAuthor;
  /** 正文；字符串中的反引号片段（如 `/edit`）渲染为命令 chip */
  body: ReactNode;
  /** 时间文案 */
  time?: string;
  /** 智能体处理状态；thinking 时显示进行中提示并禁用回复输入 */
  status?: "thinking" | "done" | "error";
  /** 状态说明，例如「编辑已完成」 */
  statusLabel?: string;
  /** 可展开的处理详情；字符串数组渲染为等宽行，或 label/value 对 */
  details?: (CommentThreadDetail | string)[];
  /** 回复列表 */
  replies?: CommentThreadReply[];
}

export interface CommentThreadProps extends Omit<ComponentProps<"article">, "title"> {
  /** 主评论 */
  comment: CommentThreadItem;
  /** 卡片标题，默认「评论」 */
  title?: ReactNode;
  /** 回复输入框的占位文案 */
  replyPlaceholder?: string;
  /** 发送回复时触发；正文为空时不会触发 */
  onReply?: (body: string) => void;
  /** 提供后标题区显示 Resolve 按钮；点击切换已解决态并回传新状态 */
  onResolveChange?: (resolved: boolean) => void;
  /** 初始已解决态（非受控），默认 false */
  defaultResolved?: boolean;
  /** 提供后标题区右上角显示关闭按钮 */
  onClose?: () => void;
}
const STATUS_META = {
  thinking: { icon: Loader2, label: "正在整理回复…", className: "text-muted-foreground" },
  done: {
    icon: CheckCircle2,
    label: "已完成",
    className: "text-emerald-700 dark:text-emerald-300",
  },
  error: { icon: CircleX, label: "处理失败", className: "text-rose-700 dark:text-rose-300" },
} as const;

/** 折叠状态箭头：无明细时整体不渲染 */
const DetailsChevron = ({ open, visible }: { open: boolean; visible: boolean }) => {
  if (!visible) return null;
  return (
    <ChevronDown
      aria-hidden="true"
      className={cn(
        "size-3 transition-transform duration-200 motion-reduce:transition-none",
        open && "rotate-180",
      )}
    />
  );
};

const StatusRow = ({
  status,
  statusLabel,
  hasDetails,
  open,
  controlsId,
  onToggle,
}: {
  status: NonNullable<CommentThreadItem["status"]>;
  statusLabel?: string;
  hasDetails: boolean;
  open: boolean;
  controlsId: string;
  onToggle: () => void;
}) => {
  const meta = STATUS_META[status];
  const Icon = meta.icon;
  return (
    <button
      type="button"
      aria-expanded={hasDetails ? open : undefined}
      aria-controls={hasDetails ? controlsId : undefined}
      disabled={!hasDetails}
      onClick={onToggle}
      className={cn(
        "mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-md border-0 bg-transparent px-0 py-0 text-[11px] font-medium transition-colors disabled:cursor-default",
        meta.className,
        hasDetails && "hover:text-foreground",
        COMMENT_THREAD_FOCUS_RING,
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn(
          "size-3.5",
          status === "thinking" && "animate-spin motion-reduce:animate-none",
        )}
      />
      <span>{statusLabel ?? meta.label}</span>
      <DetailsChevron open={open} visible={hasDetails} />
    </button>
  );
};

const DetailsPanel = ({
  details,
  open,
  id,
}: {
  details: (CommentThreadDetail | string)[];
  open: boolean;
  id: string;
}) => (
  <div
    id={id}
    aria-hidden={!open}
    className="grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
    style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
  >
    <div className="overflow-hidden" inert={!open}>
      <div className="mt-2 rounded-xl border border-solid border-border/60 bg-secondary/35 px-3 py-2.5 font-mono text-[11px] leading-relaxed dark:border-white/8 dark:bg-white/[0.025]">
        {details.every((detail) => typeof detail === "string") ? (
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
            {(details as string[]).map((line) => (
              <li key={line} className="m-0 truncate p-0 text-foreground/85">
                {line}
              </li>
            ))}
          </ul>
        ) : (
          <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
            {(details as CommentThreadDetail[]).map((detail, index) => (
              <div
                key={typeof detail === "string" ? detail : `${detail.label}-${index}`}
                className="contents"
              >
                <dt className="m-0 text-[10px] font-medium text-muted-foreground">
                  {typeof detail === "string" ? "·" : detail.label}
                </dt>
                <dd className="m-0 min-w-0 truncate text-[11px] text-foreground">
                  {typeof detail === "string" ? detail : detail.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  </div>
);
/** 像素风四芒星：3x3 网格叠出的 sparkle，供智能体头像使用 */
const PixelSparkle = ({ className }: { className?: string }) => (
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

const AuthorAvatar = ({ author, small }: { author: CommentThreadAuthor; small?: boolean }) => {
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

const AuthorLine = ({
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
const renderBodyWithChips = (body: ReactNode): ReactNode => {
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

const CommentThreadKeyframeStyle = () => (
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
const countReplies = (replies: CommentThreadReply[]): number =>
  replies.reduce((total, reply) => total + 1 + countReplies(reply.replies ?? []), 0);

const ReplyList = ({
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

const ReplyComposer = ({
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
const useCommentThreadState = ({
  comment,
  defaultResolved,
  onReply,
  onResolveChange,
}: {
  comment: CommentThreadItem;
  defaultResolved: boolean;
  onReply?: (body: string) => void;
  onResolveChange?: (resolved: boolean) => void;
}) => {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [resolved, setResolved] = useState(defaultResolved);
  const [localReplies, setLocalReplies] = useState<CommentThreadReply[]>([]);
  const [enteringIds, setEnteringIds] = useState<ReadonlySet<string>>(new Set());
  const detailsId = useId();
  const givenReplies = comment.replies ?? [];
  const replies = [...givenReplies, ...localReplies];
  const messageCount = 1 + countReplies(givenReplies) + localReplies.length;

  const submit = (body: string) => {
    const id = `local-${Date.now()}-${localReplies.length}`;
    setLocalReplies((prev) => [
      ...prev,
      { id, author: { name: "你", kind: "user" }, body, time: "刚刚" },
    ]);
    setEnteringIds((prev) => new Set(prev).add(id));
    onReply?.(body);
  };

  const toggleResolved = () => {
    setResolved((prev) => {
      onResolveChange?.(!prev);
      return !prev;
    });
  };

  return {
    detailsOpen,
    setDetailsOpen,
    resolved,
    enteringIds,
    detailsId,
    replies,
    messageCount,
    submit,
    toggleResolved,
  };
};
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
