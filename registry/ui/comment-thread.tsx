// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * CommentThread：评论浮窗。消息由使用者经 data 提供（可经 adapter 转换），
 * 标题和回复框固定在两端，展开明细或追加回复时仅消息区滚动；
 * 回复、表情回应、解决与关闭只回调使用者，未提供回调时不渲染对应入口。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  ArrowUp,
  Check,
  ChevronDown,
  CircleX,
  CornerUpLeft,
  LoaderCircle,
  MessageCircle,
  X,
} from "lucide-react";
import {
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const commentThreadCardVariants = cva(
  "flex h-[min(381px,85dvh)] min-h-64 w-full min-w-0 max-w-[420px] flex-col overflow-hidden rounded-xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-xs ring-1 transition-shadow duration-(--ui-duration-normal) motion-reduce:transition-none",
  {
    variants: {
      resolved: {
        true: "ring-success/35",
        false: "ring-border",
      },
    },
    defaultVariants: {
      resolved: false,
    },
  },
);

/** 组件内所有可交互元素共用的一层焦点环，随环形卡片的底色偏移 */
export const COMMENT_THREAD_FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
/** 评论作者 */
export interface CommentThreadAuthor {
  /** 显示名称 */
  name: string;
  /** 角色或来源，例如「产品」「助理」 */
  role?: string;
  /** 作者类型：agent 使用实心信号色星形头像，user 使用次级底首字母 */
  kind?: "user" | "agent";
  /** 自定义头像节点 */
  avatar?: ReactNode;
  /** 头像图片地址，仅接受 http(s) 与相对路径；加载失败时回退到首字母或星形 */
  avatarUrl?: string;
}

/** 处理明细中的一行标签/内容对；details 也接受纯字符串行 */
export interface CommentThreadDetail {
  /** 行标签 */
  label: string;
  /** 行内容 */
  value: ReactNode;
}

/** 一条消息上的表情回应 */
export interface CommentThreadReaction {
  /** 表情字符，同一条消息内保持唯一 */
  emoji: string;
  /** 回应数量 */
  count: number;
  /** 当前用户是否已回应 */
  mine?: boolean;
}

/** 引用回复时附在消息上方的原文摘要 */
export interface CommentThreadQuote {
  /** 被引用消息的 id，便于消费方路由或跳转 */
  messageId?: string;
  /** 被引用消息的作者名 */
  author: string;
  /** 被引用原文的纯文本摘要 */
  excerpt?: string;
}

/** 线程中的一条消息 */
export interface CommentThreadMessage {
  /** 稳定标识 */
  id: string;
  /** 作者 */
  author: CommentThreadAuthor;
  /** 发送时间；与 time 同时提供时 time 优先，createdAt 仍用于 datetime 语义 */
  createdAt?: Date | number;
  /** 显式时间文案，例如「刚刚」；缺省时按 createdAt 显示相对时间 */
  time?: string;
  /** 正文；字符串中的反引号片段渲染为命令 chip，@提及渲染为信号色 */
  body: ReactNode;
  /** 引用回复的原文摘要 */
  quote?: CommentThreadQuote;
  /** 智能体处理状态；仅当消息有状态时才渲染可折叠明细入口 */
  status?: "thinking" | "done" | "error";
  /** 状态说明，例如「编辑已完成 · 3 个文件」 */
  statusLabel?: string;
  /** 可展开的处理明细，支持文本或带标签的内容 */
  details?: (CommentThreadDetail | string)[];
  /** 表情回应 */
  reactions?: CommentThreadReaction[];
}

/** 组件数据模型：线程中的全部消息，由使用者提供并维护 */
export type CommentThreadData = CommentThreadMessage[];

/** onReply 的返回值：返回 Promise 时组件在等待期间展示输入中状态，拒绝时展示错误提示 */
export type CommentThreadReplyResult = Promise<void> | void;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface CommentThreadLabels extends DataStateLabels {
  /** 未传 title 时的默认标题 */
  title: string;
  messageCount: (count: number) => string;
  resolve: string;
  resolved: string;
  close: string;
  /** 消息记录区的无障碍名称 */
  log: string;
  /** 智能体输入中时作者行的时间位文案 */
  typing: string;
  /** 智能体输入中的读屏文案 */
  typingAnnouncement: string;
  /** 输入框占位；assistant 为智能体名称 */
  replyPlaceholder: (assistant: string | undefined) => string;
  /** 输入框的无障碍名称 */
  replyInput: string;
  send: string;
  replyingTo: (author: string) => string;
  cancelQuote: string;
  replyError: string;
  quoteMessage: (author: string) => string;
  reaction: (emoji: string, count: number, mine: boolean) => string;
  statusThinking: string;
  statusDone: string;
  statusError: string;
  justNow: string;
  minutesAgo: (minutes: number) => string;
  hoursAgo: (hours: number) => string;
  daysAgo: (days: number) => string;
}

export interface CommentThreadBaseProps
  extends Omit<ComponentProps<"article">, "title" | "onReply">, DataStatusProps {
  /** 智能体；用于输入框占位提示与等待回复时的输入中状态 */
  assistant?: CommentThreadAuthor;
  /** 线程标题，默认 labels.title */
  title?: ReactNode;
  /**
   * 提交回复时触发，第二个参数是当前引用，没有引用时为 null；未提供时不渲染回复框与引用按钮。
   * 新消息由使用者追加到 data；返回 Promise 时等待期间展示输入中状态，拒绝时展示错误提示。
   */
  onReply?: (body: string, quote: CommentThreadQuote | null) => CommentThreadReplyResult;
  /** 切换表情回应时触发，active 为切换后的状态；未提供时表情回应只读展示 */
  onReact?: (messageId: string, emoji: string, active: boolean) => void;
  /** 受控已解决态 */
  resolved?: boolean;
  /** 非受控初始已解决态，默认 false */
  defaultResolved?: boolean;
  /** 提供后标题区显示解决按钮；点击切换已解决态并回传新状态 */
  onResolveChange?: (resolved: boolean) => void;
  /** 提供后标题区显示关闭按钮 */
  onClose?: () => void;
  /** 覆盖超过 30 天的消息日期格式 */
  formatDate?: (date: Date) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<CommentThreadLabels>;
}

export type CommentThreadProps<TSource = CommentThreadData> = CommentThreadBaseProps &
  DataSourceProps<CommentThreadData, TSource>;
/** 四芒星：内凹的星形轮廓，供智能体头像使用 */
const AssistantSpark = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className={cn("size-3", className)}
    fill="currentColor"
  >
    <path d="M12 2c.7 4.5 3 6.8 7.5 7.5-4.5.7-6.8 3-7.5 7.5-.7-4.5-3-6.8-7.5-7.5C9 8.8 11.3 6.5 12 2Z" />
  </svg>
);

const safeAvatarSource = (value: string) => {
  try {
    const url = new URL(value, "https://matt-ui.invalid/");
    return url.protocol === "http:" || url.protocol === "https:" ? value : null;
  } catch {
    return null;
  }
};

const CommentThreadAvatar = ({ author }: { author: CommentThreadAuthor }) => {
  const [failed, setFailed] = useState(false);
  const source = author.avatarUrl ? safeAvatarSource(author.avatarUrl) : null;
  const base =
    "inline-flex size-5 shrink-0 select-none items-center justify-center overflow-hidden rounded-full";

  if (author.avatar) {
    return (
      <span aria-hidden="true" className={base}>
        {author.avatar}
      </span>
    );
  }
  if (source && !failed) {
    return (
      <img
        src={source}
        alt=""
        width={20}
        height={20}
        loading="lazy"
        onError={() => setFailed(true)}
        className={cn(base, "object-cover ring-1 ring-border")}
      />
    );
  }
  if (author.kind === "agent") {
    return (
      <span aria-hidden="true" className={cn(base, "bg-signal text-signal-foreground")}>
        <AssistantSpark className="size-3.5" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(base, "bg-secondary text-[10px] font-semibold text-foreground")}
    >
      {Array.from(author.name.trim())[0]?.toUpperCase() ?? "?"}
    </span>
  );
};

const CommentThreadAuthorLine = ({
  author,
  time,
  dateTime,
  children,
}: {
  author: CommentThreadAuthor;
  time?: string;
  dateTime?: string;
  children?: ReactNode;
}) => (
  <div className="relative flex min-h-5 min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
    <span className="max-w-full truncate font-medium text-foreground">{author.name}</span>
    {author.role && (
      <span className="max-w-full truncate text-xs text-muted-foreground">{author.role}</span>
    )}
    {(time || children) && (
      <span className="ml-auto flex min-w-0 items-center gap-1">
        {time &&
          (dateTime ? (
            <time dateTime={dateTime} className="text-[12px] tabular-nums text-muted-foreground">
              {time}
            </time>
          ) : (
            <span className="text-[12px] tabular-nums text-muted-foreground">{time}</span>
          ))}
        {children}
      </span>
    )}
  </div>
);
const BODY_TOKEN = /(`[^`\n]+`|(?<![\p{L}\p{N}_])@[\p{L}\p{N}_-]+)/gu;

const CommentThreadBody = ({ body }: { body: ReactNode }) => {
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

const CommentThreadQuoteBlock = ({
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
const CommentThreadReactions = ({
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
const QuoteBanner = ({
  quote,
  labels,
  onCancel,
}: {
  quote: CommentThreadQuote;
  labels: CommentThreadLabels;
  onCancel: () => void;
}) => (
  <div className="mb-1.5 flex items-center gap-2 rounded-md bg-secondary/70 px-2.5 py-1.5">
    <span aria-hidden="true" className="mt-0.5 h-4 w-0.5 shrink-0 rounded-full bg-info/60" />
    <div className="min-w-0 flex-1">
      <p className="m-0 truncate text-[11.5px] font-medium text-foreground">
        {labels.replyingTo(quote.author)}
      </p>
      {quote.excerpt && (
        <p className="m-0 line-clamp-1 text-[11.5px] text-muted-foreground">{quote.excerpt}</p>
      )}
    </div>
    <button
      type="button"
      aria-label={labels.cancelQuote}
      onClick={onCancel}
      className={cn(
        "-mr-1 grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground pointer-coarse:size-11",
        COMMENT_THREAD_FOCUS,
      )}
    >
      <X aria-hidden="true" className="size-3" />
    </button>
  </div>
);

interface ComposerFormProps {
  inputId: string;
  inputRef: RefObject<HTMLInputElement | null>;
  placeholder: string;
  labels: CommentThreadLabels;
  busy: boolean;
  value: string;
  onChange: (value: string) => void;
  onCompositionStart: () => void;
  onCompositionEnd: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

const ComposerError = ({ label }: { label: string }) => (
  <p role="alert" className="m-0 mt-1.5 px-2 text-[11px] text-destructive">
    {label}
  </p>
);

const guardComposition = (event: KeyboardEvent<HTMLInputElement>, composing: boolean) => {
  if (event.key === "Enter" && (composing || event.nativeEvent.isComposing)) {
    event.preventDefault();
  }
};

const ComposerForm = ({
  inputId,
  inputRef,
  placeholder,
  labels,
  busy,
  value,
  onChange,
  onCompositionStart,
  onCompositionEnd,
  onKeyDown,
  onSubmit,
}: ComposerFormProps) => (
  <form onSubmit={onSubmit} className="flex items-center gap-2">
    <label htmlFor={inputId} className="sr-only">
      {labels.replyInput}
    </label>
    <input
      id={inputId}
      ref={inputRef}
      type="text"
      value={value}
      autoComplete="off"
      enterKeyHint="send"
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      onCompositionStart={onCompositionStart}
      onCompositionEnd={onCompositionEnd}
      onKeyDown={onKeyDown}
      className={cn(
        "h-7 min-w-0 flex-1 rounded-sm bg-transparent p-0 text-[13px] leading-5 text-foreground placeholder:text-muted-foreground pointer-coarse:h-11 pointer-coarse:text-base",
        COMMENT_THREAD_FOCUS,
      )}
    />
    <button
      type="submit"
      aria-label={labels.send}
      disabled={busy || value.trim().length === 0}
      className={cn(
        "grid size-7 shrink-0 cursor-pointer place-items-center rounded-md border-0 bg-foreground text-background transition-colors duration-(--ui-duration-fast) enabled:hover:bg-foreground/85 enabled:active:bg-foreground/75 disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground pointer-coarse:size-11",
        COMMENT_THREAD_FOCUS,
      )}
    >
      <ArrowUp aria-hidden="true" className="size-4" strokeWidth={2.25} />
    </button>
  </form>
);

const CommentThreadComposer = ({
  placeholder,
  labels,
  busy,
  quote,
  error,
  inputRef,
  onCancelQuote,
  onSubmit,
}: {
  placeholder: string;
  labels: CommentThreadLabels;
  busy: boolean;
  quote: CommentThreadQuote | null;
  error: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onCancelQuote: () => void;
  onSubmit: (body: string) => boolean;
}) => {
  const inputId = useId();
  const [draft, setDraft] = useState("");
  const [composing, setComposing] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = draft.trim();
    if (!body || busy) return;
    if (onSubmit(body)) setDraft("");
  };

  return (
    <div data-slot="comment-thread-composer" className="shrink-0 pt-1 pr-2.5 pb-2.5 pl-4">
      {quote && <QuoteBanner quote={quote} labels={labels} onCancel={onCancelQuote} />}
      <ComposerForm
        inputId={inputId}
        inputRef={inputRef}
        placeholder={placeholder}
        labels={labels}
        busy={busy}
        value={draft}
        onChange={setDraft}
        onCompositionStart={() => setComposing(true)}
        onCompositionEnd={() => setComposing(false)}
        onKeyDown={(event) => guardComposition(event, composing)}
        onSubmit={submit}
      />
      {error && <ComposerError label={labels.replyError} />}
    </div>
  );
};
const STATUS_META = {
  thinking: { label: "statusThinking", tone: "text-muted-foreground" },
  done: { label: "statusDone", tone: "text-foreground" },
  error: { label: "statusError", tone: "text-destructive" },
} as const;

const StatusIcon = ({ status }: { status: NonNullable<CommentThreadMessage["status"]> }) => {
  if (status === "done") {
    return (
      <span className="grid size-3.5 place-items-center rounded-full bg-success text-success-foreground">
        <Check aria-hidden="true" className="size-2.5" strokeWidth={2.5} />
      </span>
    );
  }
  if (status === "thinking") {
    return (
      <LoaderCircle
        aria-hidden="true"
        className="size-3.5 motion-safe:animate-spin motion-reduce:animate-none"
      />
    );
  }
  return <CircleX aria-hidden="true" className="size-3.5" />;
};

const CommentThreadStatusRow = ({
  status,
  statusLabel,
  hasDetails,
  open,
  controlsId,
  labels,
  onToggle,
}: {
  status: NonNullable<CommentThreadMessage["status"]>;
  statusLabel?: string;
  labels: CommentThreadLabels;
  hasDetails: boolean;
  open: boolean;
  controlsId: string;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-expanded={hasDetails ? open : undefined}
    aria-controls={hasDetails ? controlsId : undefined}
    disabled={!hasDetails}
    onClick={onToggle}
    className={cn(
      "-ml-1.5 mt-1 flex min-h-7 max-w-full cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-left text-[13px] leading-5 font-medium transition-colors duration-(--ui-duration-fast) disabled:cursor-default pointer-coarse:min-h-11",
      STATUS_META[status].tone,
      hasDetails && "hover:bg-secondary/80",
      COMMENT_THREAD_FOCUS,
    )}
  >
    <span className="grid size-4 shrink-0 place-items-center">
      <StatusIcon status={status} />
    </span>
    <span className="min-w-0 truncate">{statusLabel ?? labels[STATUS_META[status].label]}</span>
    {hasDetails && (
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
          open && "rotate-180",
        )}
      />
    )}
  </button>
);

const CommentThreadDetails = ({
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
    className={cn(
      "grid transition-[grid-template-rows] duration-(--ui-duration-normal) ease-(--ui-ease-out) motion-reduce:transition-none",
      open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
    )}
  >
    <div className="overflow-hidden" inert={!open}>
      <ul className="m-0 flex list-none flex-col gap-1 pt-0.5 pl-[22px] text-muted-foreground">
        {details.map((detail, index) => (
          <li
            key={typeof detail === "string" ? `${index}-${detail}` : `${index}-${detail.label}`}
            className="relative m-0 leading-5 [overflow-wrap:anywhere]"
          >
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -left-[15px] h-3 w-2.5 rounded-bl-md border-b border-l border-solid border-border/25"
            />
            {typeof detail === "string" ? (
              detail
            ) : (
              <span>
                <span className="text-muted-foreground">{detail.label}：</span>
                <span className="text-foreground/85">{detail.value}</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  </div>
);
const CommentThreadThinking = ({
  assistant,
  labels,
}: {
  assistant: CommentThreadAuthor;
  labels: CommentThreadLabels;
}) => (
  <article className="flex min-w-0 shrink-0 gap-2" data-slot="comment-thread-thinking">
    <CommentThreadAvatar author={assistant} />
    <div className="min-w-0 flex-1">
      <CommentThreadAuthorLine author={assistant} time={labels.typing} />
      <div
        aria-hidden="true"
        className="mt-1.5 inline-flex h-7 items-center gap-1 rounded-full bg-secondary px-3"
      >
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            className="size-1.5 rounded-full bg-muted-foreground/70 motion-safe:animate-[matt-comment-thread-dot_1.2s_ease-in-out_infinite]"
            style={{ animationDelay: `${index * 140}ms` }}
          />
        ))}
      </div>
      <span className="sr-only">{labels.typingAnnouncement}</span>
    </div>
  </article>
);

const CommentThreadEmpty = ({ label }: { label: string }) => (
  <div className="flex flex-col items-center gap-2 px-4 text-center">
    <span className="grid size-9 place-items-center rounded-full bg-secondary text-muted-foreground">
      <MessageCircle aria-hidden="true" className="size-4" />
    </span>
    <p className="m-0 text-xs text-muted-foreground">{label}</p>
  </div>
);

/** 进入与输入中的关键帧；进入动画由 motion-safe 控制，用户偏好减少动态时不会挂载 */
const CommentThreadMotion = () => (
  <style>{`
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-comment-thread-enter {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes matt-comment-thread-dot {
    0%, 80%, 100% { opacity: 0.25; transform: translateY(0); }
    40% { opacity: 1; transform: translateY(-2px); }
  }
}
`}</style>
);
const ResolveButton = ({
  resolved,
  labels,
  onToggle,
}: {
  resolved: boolean;
  labels: CommentThreadLabels;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-pressed={resolved}
    onClick={onToggle}
    className={cn(
      "inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-solid px-2 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) max-sm:h-8 max-sm:px-2.5",
      resolved
        ? "border-success/40 bg-success/10 text-success"
        : "border-border bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      COMMENT_THREAD_FOCUS,
    )}
  >
    <Check aria-hidden="true" className="size-3" />
    {resolved ? labels.resolved : labels.resolve}
  </button>
);

const CloseButton = ({ label, onClose }: { label: string; onClose: () => void }) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClose}
    className={cn(
      "grid size-7 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground active:bg-accent pointer-coarse:-m-2 pointer-coarse:size-11",
      COMMENT_THREAD_FOCUS,
    )}
  >
    <X aria-hidden="true" className="size-3.5" />
  </button>
);

const CommentThreadHeader = ({
  titleId,
  title,
  count,
  resolved,
  labels,
  onToggleResolved,
  onClose,
}: {
  titleId: string;
  title: ReactNode;
  /** 非成功态不展示消息数 */
  count: number | null;
  resolved: boolean;
  labels: CommentThreadLabels;
  /** 未提供时不渲染解决按钮 */
  onToggleResolved?: () => void;
  onClose?: () => void;
}) => (
  <header
    data-slot="comment-thread-header"
    className="flex
 min-h-[49px] shrink-0 items-center gap-2 border-b border-solid border-border py-2.5 pr-2.5 pl-4"
  >
    <h2
      id={titleId}
      className="m-0 min-w-0 truncate text-[13px] leading-5 font-medium text-foreground"
    >
      {title}
    </h2>
    {count !== null && (
      <span className="shrink-0 text-[12px] tabular-nums text-muted-foreground">
        {labels.messageCount(count)}
      </span>
    )}
    <div className="ml-auto flex shrink-0 items-center gap-0.5">
      {onToggleResolved && (
        <ResolveButton resolved={resolved} labels={labels} onToggle={onToggleResolved} />
      )}
      {onClose && <CloseButton label={labels.close} onClose={onClose} />}
    </div>
  </header>
);
const useThreadInteractions = ({
  resolved,
  defaultResolved,
  onResolveChange,
}: {
  resolved?: boolean;
  defaultResolved?: boolean;
  onResolveChange?: (resolved: boolean) => void;
}) => {
  const [openDetails, setOpenDetails] = useState<ReadonlySet<string>>(() => new Set());
  const [innerResolved, setInnerResolved] = useState(defaultResolved ?? false);
  const currentResolved = resolved ?? innerResolved;

  const toggleDetails = (id: string) =>
    setOpenDetails((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleResolved = () => {
    if (resolved === undefined) setInnerResolved(!currentResolved);
    onResolveChange?.(!currentResolved);
  };

  return { openDetails, toggleDetails, resolved: currentResolved, toggleResolved };
};
const revealDetails = (id: string) =>
  requestAnimationFrame(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    document
      .getElementById(id)
      ?.scrollIntoView?.({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  });

interface MessageListProps {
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

const CommentThreadMessageList = ({ listRef, ...props }: MessageListProps) => (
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

const CommentThreadMessageRow = ({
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
const useThreadMessages = (items: CommentThreadMessage[]) => {
  const [baseline, setBaseline] = useState<ReadonlySet<string> | null>(null);
  const [now, setNow] = useState(() => Date.now());

  // 首次拿到消息时记录基线；派生状态在渲染期更新，React 会立即以新状态重渲染
  if (baseline === null && items.length > 0) {
    setBaseline(new Set(items.map((message) => message.id)));
  }

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const isEntering = (id: string) => baseline !== null && !baseline.has(id);
  return { isEntering, now, setNow };
};
export const DEFAULT_COMMENT_THREAD_LABELS: CommentThreadLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "还没有评论，写下第一条吧。",
  title: "评论",
  messageCount: (count) => `${count} 条消息`,
  resolve: "解决",
  resolved: "已解决",
  close: "关闭评论",
  log: "评论记录",
  typing: "正在输入",
  typingAnnouncement: "正在回复这条评论",
  replyPlaceholder: (assistant) => (assistant ? `回复，或提问 @${assistant}…` : "回复这条评论…"),
  replyInput: "回复内容",
  send: "发送回复",
  replyingTo: (author) => `回复 ${author}`,
  cancelQuote: "取消引用",
  replyError: "助手暂时没有回应，请稍后再试。",
  quoteMessage: (author) => `引用回复 ${author} 的消息`,
  reaction: (emoji, count, mine) => `${emoji} ${count} 个回应${mine ? "，已选择" : ""}`,
  statusThinking: "正在整理回复…",
  statusDone: "已完成",
  statusError: "处理失败",
  justNow: "刚刚",
  minutesAgo: (minutes) => `${minutes} 分钟前`,
  hoursAgo: (hours) => `${hours} 小时前`,
  daysAgo: (days) => `${days} 天前`,
};

/** 各部件共享的展示配置：文案与日期格式 */
interface CommentThreadView {
  labels: CommentThreadLabels;
  formatDate: (date: Date) => string;
}

const DAY_FORMAT = new Intl.DateTimeFormat(undefined, { month: "long", day: "numeric" });

const defaultFormatCommentDate = (date: Date) => DAY_FORMAT.format(date);

const relativeLabel = (seconds: number, labels: CommentThreadLabels) => {
  if (seconds < 45) return labels.justNow;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return labels.minutesAgo(minutes);
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return labels.hoursAgo(hours);
  const days = Math.floor(hours / 24);
  return days < 30 ? labels.daysAgo(days) : null;
};

/** 显式 time 优先；否则按 createdAt 生成相对时间，超过 30 天显示日期 */
const formatCommentTime = (message: CommentThreadMessage, now: number, view: CommentThreadView) => {
  if (message.time) {
    const stamp = message.createdAt ? new Date(message.createdAt) : null;
    return {
      label: message.time,
      dateTime: stamp && !Number.isNaN(stamp.getTime()) ? stamp.toISOString() : undefined,
    };
  }
  if (message.createdAt === undefined) return null;
  const date = new Date(message.createdAt);
  if (Number.isNaN(date.getTime())) return null;
  const label = relativeLabel(Math.max(0, Math.round((now - date.getTime()) / 1000)), view.labels);
  return { label: label ?? view.formatDate(date), dateTime: date.toISOString() };
};
const isPromise = (value: unknown): value is Promise<void> => {
  if (typeof value !== "object" || value === null || !("then" in value)) return false;
  return typeof value.then === "function";
};

const quoteOf = (message: CommentThreadMessage): CommentThreadQuote => {
  const text =
    typeof message.body === "string"
      ? message.body
          .replace(/`([^`]*)`/g, "$1")
          .replace(/\s+/g, " ")
          .trim()
      : "";
  return {
    messageId: message.id,
    author: message.author.name,
    excerpt: text ? `${text.slice(0, 72)}${text.length > 72 ? "…" : ""}` : undefined,
  };
};

const useThreadReply = ({
  onReply,
  onSent,
}: {
  onReply?: CommentThreadBaseProps["onReply"];
  /** 回复已交给使用者后调用：清空引用并刷新相对时间 */
  onSent: () => void;
}) => {
  const [pending, setPending] = useState(false);
  const [replyError, setReplyError] = useState(false);
  const pendingRef = useRef(false);

  const settle = (failed: boolean) => {
    pendingRef.current = false;
    setPending(false);
    if (failed) setReplyError(true);
  };

  const submit = (body: string, quote: CommentThreadQuote | null) => {
    const text = body.trim();
    if (!onReply || !text || pendingRef.current) return false;
    setReplyError(false);
    try {
      const answer = onReply(text, quote);
      if (isPromise(answer)) {
        pendingRef.current = true;
        setPending(true);
        answer.then(
          () => settle(false),
          () => settle(true),
        );
      }
    } catch {
      setReplyError(true);
    }
    onSent();
    return true;
  };

  return { pending, replyError, submit };
};
interface CommentThreadState {
  isEntering: (id: string) => boolean;
  now: number;
  pending: boolean;
  replyError: boolean;
  submit: (body: string) => boolean;
  quote: CommentThreadQuote | null;
  startQuote: (message: CommentThreadMessage) => void;
  cancelQuote: () => void;
  openDetails: ReadonlySet<string>;
  toggleDetails: (id: string) => void;
  resolved: boolean;
  toggleResolved: () => void;
}

const useCommentThreadState = (
  items: CommentThreadMessage[],
  props: Pick<
    CommentThreadBaseProps,
    "onReply" | "resolved" | "defaultResolved" | "onResolveChange"
  >,
): CommentThreadState => {
  const thread = useThreadMessages(items);
  const [quote, setQuote] = useState<CommentThreadQuote | null>(null);
  const reply = useThreadReply({
    onReply: props.onReply,
    onSent: () => {
      setQuote(null);
      thread.setNow(Date.now());
    },
  });
  const interactions = useThreadInteractions(props);

  return {
    isEntering: thread.isEntering,
    now: thread.now,
    pending: reply.pending,
    replyError: reply.replyError,
    submit: (body: string) => reply.submit(body, quote),
    quote,
    startQuote: (message: CommentThreadMessage) => setQuote(quoteOf(message)),
    cancelQuote: () => setQuote(null),
    ...interactions,
  };
};
const useThreadAutoScroll = (
  ref: RefObject<HTMLElement | null>,
  count: number,
  pending: boolean,
) => {
  const mountedRef = useRef(false);
  const lastRef = useRef({ count, pending });

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      lastRef.current = { count, pending };
      return;
    }
    if (lastRef.current.count === count && lastRef.current.pending === pending) return;
    lastRef.current = { count, pending };
    const list = ref.current;
    if (!list) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    try {
      list.scrollTo?.({ top: list.scrollHeight, behavior: reduce ? "auto" : "smooth" });
    } catch {
      list.scrollTop = list.scrollHeight;
    }
  });
};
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
