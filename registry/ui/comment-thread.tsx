// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * 评论浮窗的标题和回复框固定在两端，展开明细或追加回复时仅消息区滚动。
 */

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
  type Dispatch,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  type SetStateAction,
  useEffect,
  useId,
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
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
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

/** onReply 的返回值：同步消息、异步消息或空（只发布用户回复） */
export type CommentThreadReplyResult =
  CommentThreadMessage | Promise<CommentThreadMessage | void> | void;

export interface CommentThreadProps extends Omit<ComponentProps<"article">, "title" | "onReply"> {
  /** 受控消息列表；传入后新回复不会自动追加，由消费方更新该数组 */
  messages?: CommentThreadMessage[];
  /** 非受控初始消息；组件在本地追加用户回复与 onReply 返回的智能体回复 */
  initialMessages?: CommentThreadMessage[];
  /** 当前回复者，默认「你」 */
  currentUser?: CommentThreadAuthor;
  /** 智能体；用于输入框占位提示与等待回复时的输入中状态 */
  assistant?: CommentThreadAuthor;
  /** 线程标题，默认「评论」 */
  title?: ReactNode;
  /** 输入框占位文案；缺省时根据 assistant 生成 */
  replyPlaceholder?: string;
  /**
   * 提交回复时触发。返回一条消息（或 Promise）时，组件在非受控模式下追加为智能体回复；
   * 返回空则只发布用户回复。第二个参数是当前引用，没有引用时为 null。
   */
  onReply?: (body: string, quote: CommentThreadQuote | null) => CommentThreadReplyResult;
  /** 切换表情回应时触发，active 为切换后的状态 */
  onReact?: (messageId: string, emoji: string, active: boolean) => void;
  /** 提供后标题区显示解决按钮；点击切换已解决态并回传新状态 */
  onResolveChange?: (resolved: boolean) => void;
  /** 初始已解决态（非受控），默认 false */
  defaultResolved?: boolean;
  /** 提供后标题区显示关闭按钮 */
  onClose?: () => void;
}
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
const DAY_FORMAT = new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric" });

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

const CommentThreadQuoteBlock = ({ quote }: { quote: CommentThreadQuote }) => (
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

const CommentThreadReactions = ({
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

const formatCommentTime = (message: CommentThreadMessage, now: number) => {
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
const QuoteBanner = ({ quote, onCancel }: { quote: CommentThreadQuote; onCancel: () => void }) => (
  <div className="mb-1.5 flex items-center gap-2 rounded-md bg-secondary/70 px-2.5 py-1.5">
    <span aria-hidden="true" className="mt-0.5 h-4 w-0.5 shrink-0 rounded-full bg-info/60" />
    <div className="min-w-0 flex-1">
      <p className="m-0 truncate text-[11.5px] font-medium text-foreground">回复 {quote.author}</p>
      {quote.excerpt && (
        <p className="m-0 line-clamp-1 text-[11.5px] text-muted-foreground">{quote.excerpt}</p>
      )}
    </div>
    <button
      type="button"
      aria-label="取消引用"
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
  busy: boolean;
  value: string;
  onChange: (value: string) => void;
  onCompositionStart: () => void;
  onCompositionEnd: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

const ComposerError = () => (
  <p role="alert" className="m-0 mt-1.5 px-2 text-[11px] text-destructive">
    助手暂时没有回应，请稍后再试。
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
      回复内容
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
      aria-label="发送回复"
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
  busy,
  quote,
  error,
  inputRef,
  onCancelQuote,
  onSubmit,
}: {
  placeholder: string;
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
    <div className="shrink-0 pt-1 pr-2.5 pb-2.5 pl-4">
      {quote && <QuoteBanner quote={quote} onCancel={onCancelQuote} />}
      <ComposerForm
        inputId={inputId}
        inputRef={inputRef}
        placeholder={placeholder}
        busy={busy}
        value={draft}
        onChange={setDraft}
        onCompositionStart={() => setComposing(true)}
        onCompositionEnd={() => setComposing(false)}
        onKeyDown={(event) => guardComposition(event, composing)}
        onSubmit={submit}
      />
      {error && <ComposerError />}
    </div>
  );
};
const STATUS_META = {
  thinking: { label: "正在整理回复…", tone: "text-muted-foreground" },
  done: { label: "已完成", tone: "text-foreground" },
  error: { label: "处理失败", tone: "text-destructive" },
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
  onToggle,
}: {
  status: NonNullable<CommentThreadMessage["status"]>;
  statusLabel?: string;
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
    <span className="min-w-0 truncate">{statusLabel ?? STATUS_META[status].label}</span>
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
              className="absolute -top-0.5 -left-[15px] h-3 w-2.5 rounded-bl-md border-b border-l border-solid border-input/25"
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
const CommentThreadThinking = ({ assistant }: { assistant: CommentThreadAuthor }) => (
  <article className="flex min-w-0 shrink-0 gap-2" data-slot="comment-thread-thinking">
    <CommentThreadAvatar author={assistant} />
    <div className="min-w-0 flex-1">
      <CommentThreadAuthorLine author={assistant} time="正在输入" />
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
      <span className="sr-only">正在回复这条评论</span>
    </div>
  </article>
);

const CommentThreadEmpty = () => (
  <div className="my-auto flex flex-col items-center gap-2 px-4 text-center">
    <span className="grid size-9 place-items-center rounded-full bg-secondary text-muted-foreground">
      <MessageCircle aria-hidden="true" className="size-4" />
    </span>
    <p className="m-0 text-xs text-muted-foreground">还没有评论，写下第一条吧。</p>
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
const ResolveButton = ({ resolved, onToggle }: { resolved: boolean; onToggle: () => void }) => (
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
    {resolved ? "已解决" : "解决"}
  </button>
);

const CloseButton = ({ onClose }: { onClose: () => void }) => (
  <button
    type="button"
    aria-label="关闭评论"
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
  onResolveChange,
  onToggleResolved,
  onClose,
}: {
  titleId: string;
  title: ReactNode;
  count: number;
  resolved: boolean;
  onResolveChange?: (resolved: boolean) => void;
  onToggleResolved: () => void;
  onClose?: () => void;
}) => (
  <header className="flex min-h-[49px] shrink-0 items-center gap-2 border-b border-solid border-border py-2.5 pr-2.5 pl-4">
    <h2
      id={titleId}
      className="m-0 min-w-0 truncate text-[13px] leading-5 font-medium text-foreground"
    >
      {title}
    </h2>
    <span className="shrink-0 text-[12px] tabular-nums text-muted-foreground">{count} 条消息</span>
    <div className="ml-auto flex shrink-0 items-center gap-0.5">
      {onResolveChange && <ResolveButton resolved={resolved} onToggle={onToggleResolved} />}
      {onClose && <CloseButton onClose={onClose} />}
    </div>
  </header>
);
interface ReactionState {
  count: number;
  mine: boolean;
}

const useThreadInteractions = ({
  onReact,
  onResolveChange,
  defaultResolved,
}: {
  onReact?: (messageId: string, emoji: string, active: boolean) => void;
  onResolveChange?: (resolved: boolean) => void;
  defaultResolved: boolean;
}) => {
  const [openDetails, setOpenDetails] = useState<ReadonlySet<string>>(() => new Set());
  const [resolved, setResolved] = useState(defaultResolved);
  const [overrides, setOverrides] = useState<Record<string, ReactionState>>({});
  const overridesRef = useRef(overrides);

  const toggleDetails = (id: string) =>
    setOpenDetails((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleResolved = () => {
    setResolved(!resolved);
    onResolveChange?.(!resolved);
  };

  const reactionFor = (message: CommentThreadMessage, reaction: CommentThreadReaction) => {
    const override = overrides[`${message.id}:${reaction.emoji}`];
    return override ? { ...reaction, ...override } : reaction;
  };

  const react = (message: CommentThreadMessage, reaction: CommentThreadReaction) => {
    const key = `${message.id}:${reaction.emoji}`;
    const current = overridesRef.current[key] ?? {
      count: reaction.count,
      mine: Boolean(reaction.mine),
    };
    const next = {
      count: Math.max(0, current.count + (current.mine ? -1 : 1)),
      mine: !current.mine,
    };
    overridesRef.current = { ...overridesRef.current, [key]: next };
    setOverrides(overridesRef.current);
    onReact?.(message.id, reaction.emoji, next.mine);
  };

  return { openDetails, toggleDetails, resolved, toggleResolved, reactionFor, react };
};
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

const CommentThreadMessageList = (props: MessageListProps) => {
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
const ReplyButton = ({ name, onClick }: { name: string; onClick: () => void }) => (
  <button
    type="button"
    aria-label={`引用回复 ${name} 的消息`}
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
  onToggleDetails: () => void;
  onQuote: () => void;
  onReact: (reaction: CommentThreadReaction) => void;
}

const MessageContent = ({
  message,
  time,
  dateTime,
  open,
  detailsId,
  reactions,
  onToggleDetails,
  onQuote,
  onReact,
}: MessageContentProps) => {
  const hasDetails = Boolean(message.status && message.details?.length);
  return (
    <div className="min-w-0 flex-1">
      <CommentThreadAuthorLine author={message.author} time={time} dateTime={dateTime}>
        <ReplyButton name={message.author.name} onClick={onQuote} />
      </CommentThreadAuthorLine>
      {message.quote && <CommentThreadQuoteBlock quote={message.quote} />}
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
          onToggle={onToggleDetails}
        />
      )}
      {hasDetails && message.details && (
        <CommentThreadDetails details={message.details} open={open} id={detailsId} />
      )}
      {reactions.length > 0 && <CommentThreadReactions reactions={reactions} onReact={onReact} />}
    </div>
  );
};

const CommentThreadMessageRow = ({
  message,
  now,
  entering,
  open,
  detailsId,
  reactions,
  onToggleDetails,
  onQuote,
  onReact,
}: {
  message: CommentThreadMessage;
  now: number;
  entering: boolean;
  open: boolean;
  detailsId: string;
  reactions: CommentThreadReaction[];
  onToggleDetails: () => void;
  onQuote: (message: CommentThreadMessage) => void;
  onReact: (reaction: CommentThreadReaction) => void;
}) => {
  const timestamp = formatCommentTime(message, now);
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
        reactions={reactions}
        onToggleDetails={onToggleDetails}
        onQuote={() => onQuote(message)}
        onReact={onReact}
      />
    </article>
  );
};
const useThreadMessages = ({
  messages,
  initialMessages,
}: {
  messages?: CommentThreadMessage[];
  initialMessages?: CommentThreadMessage[];
}) => {
  const controlled = messages !== undefined;
  // 非受控模式只取首帧的初始消息；之后由组件本地追加
  const [seed] = useState<CommentThreadMessage[]>(() => messages ?? initialMessages ?? []);
  const [localMessages, setLocalMessages] = useState(seed);
  const [entering, setEntering] = useState<ReadonlySet<string>>(() => new Set());
  const [now, setNow] = useState(() => Date.now());
  const items = messages ?? localMessages;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const append = (message: CommentThreadMessage) => {
    if (controlled) return;
    setEntering((previous) => new Set(previous).add(message.id));
    setLocalMessages((previous) => [...previous, message]);
  };

  return { items, append, entering, now, setNow };
};
const isPromise = (value: unknown): value is Promise<CommentThreadMessage | void> => {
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

interface PostReplyContext {
  quote: CommentThreadQuote | null;
  currentUser?: CommentThreadProps["currentUser"];
  onReply?: CommentThreadProps["onReply"];
  append: (message: CommentThreadMessage) => void;
  setQuote: Dispatch<SetStateAction<CommentThreadQuote | null>>;
  setNow: (time: number) => void;
  setPending: (pending: boolean) => void;
  setReplyError: (error: boolean) => void;
  pendingRef: { current: boolean };
  sequenceRef: { current: number };
}

const postUserMessage = (
  body: string,
  {
    quote,
    currentUser,
    append,
    setQuote,
    setNow,
    setReplyError,
    pendingRef,
    sequenceRef,
  }: PostReplyContext,
) => {
  const text = body.trim();
  if (!text || pendingRef.current) return null;
  setReplyError(false);
  append({
    id: `local-${Date.now()}-${sequenceRef.current++}`,
    author: currentUser ?? { name: "你", kind: "user" },
    createdAt: Date.now(),
    body: text,
    quote: quote ?? undefined,
  });
  setQuote(null);
  setNow(Date.now());
  return { text, quoted: quote };
};

const settleReply = (
  reply: CommentThreadMessage | void,
  {
    append,
    setNow,
    setPending,
    pendingRef,
  }: Pick<PostReplyContext, "append" | "setNow" | "setPending" | "pendingRef">,
) => {
  pendingRef.current = false;
  setPending(false);
  setNow(Date.now());
  if (reply) append({ ...reply, createdAt: reply.createdAt ?? Date.now() });
};

const answerReply = (answer: CommentThreadReplyResult, context: PostReplyContext) => {
  if (answer === undefined) return;
  if (isPromise(answer)) {
    context.pendingRef.current = true;
    context.setPending(true);
    void answer
      .then((reply) => settleReply(reply, context))
      .catch(() => context.setReplyError(true))
      .finally(() => {
        context.pendingRef.current = false;
        context.setPending(false);
      });
    return;
  }
  context.append({ ...answer, createdAt: answer.createdAt ?? Date.now() });
};

const postReply = (body: string, context: PostReplyContext) => {
  const posted = postUserMessage(body, context);
  if (!posted) return false;
  try {
    answerReply(context.onReply?.(posted.text, posted.quoted), context);
  } catch {
    context.setReplyError(true);
  }
  return true;
};

const useThreadReply = ({
  append,
  setNow,
  currentUser,
  onReply,
  quote,
  setQuote,
}: {
  append: (message: CommentThreadMessage) => void;
  setNow: (time: number) => void;
  currentUser?: CommentThreadProps["currentUser"];
  onReply?: CommentThreadProps["onReply"];
  quote: CommentThreadQuote | null;
  setQuote: Dispatch<SetStateAction<CommentThreadQuote | null>>;
}) => {
  const [pending, setPending] = useState(false);
  const [replyError, setReplyError] = useState(false);
  const pendingRef = useRef(false);
  const sequenceRef = useRef(0);
  const submit = (body: string) =>
    postReply(body, {
      quote,
      currentUser,
      onReply,
      append,
      setQuote,
      setNow,
      setPending,
      setReplyError,
      pendingRef,
      sequenceRef,
    });

  return { pending, replyError, submit };
};
interface CommentThreadState {
  items: CommentThreadMessage[];
  entering: ReadonlySet<string>;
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
  reactionFor: (
    message: CommentThreadMessage,
    reaction: CommentThreadReaction,
  ) => CommentThreadReaction;
  react: (message: CommentThreadMessage, reaction: CommentThreadReaction) => void;
}

interface CommentThreadStateArgs {
  messages?: CommentThreadMessage[];
  initialMessages?: CommentThreadMessage[];
  currentUser?: CommentThreadProps["currentUser"];
  onReply?: CommentThreadProps["onReply"];
  onReact?: CommentThreadProps["onReact"];
  onResolveChange?: (resolved: boolean) => void;
  defaultResolved: boolean;
}

const useCommentThreadState = ({
  messages,
  initialMessages,
  currentUser,
  onReply,
  onReact,
  onResolveChange,
  defaultResolved,
}: CommentThreadStateArgs): CommentThreadState => {
  const thread = useThreadMessages({ messages, initialMessages });
  const [quote, setQuote] = useState<CommentThreadQuote | null>(null);
  const reply = useThreadReply({
    append: thread.append,
    setNow: thread.setNow,
    currentUser,
    onReply,
    quote,
    setQuote,
  });
  const interactions = useThreadInteractions({ onReact, onResolveChange, defaultResolved });

  return {
    items: thread.items,
    entering: thread.entering,
    now: thread.now,
    pending: reply.pending,
    replyError: reply.replyError,
    submit: reply.submit,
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
