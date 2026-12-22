// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Message：单回合无框流式对话复合组件。
 * 支持元信息头（作者/模型微标/时间戳）、多版本分支切换、原位编辑与异常重试。
 */

import { MessageActions, type MessageActionsProps } from "@/components/ui/message-actions";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  AlertCircle,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock3,
  RotateCcw,
} from "lucide-react";
import {
  Children,
  createContext,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const MESSAGE_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const MESSAGE_PAGER_BTN = `inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40 ${MESSAGE_FOCUS_RING}`;

export const messageContentVariants = cva("font-sans", {
  variants: {
    from: {
      user: "max-w-[82%] bg-secondary/85 text-foreground dark:bg-white/[0.09]",
      assistant: "w-full text-foreground",
      system:
        "rounded-full border border-solid border-border/80 bg-muted/50 px-3 py-1 text-[11.5px] text-muted-foreground dark:border-white/10 dark:bg-white/[0.05]",
    },
    variant: {
      default: "",
      compact: "",
      flat: "",
    },
  },
  compoundVariants: [
    {
      from: "user",
      variant: "default",
      class: "rounded-[20px] rounded-br-[6px] px-4 py-2.5 text-[14px] leading-relaxed",
    },
    {
      from: "user",
      variant: "compact",
      class: "rounded-2xl rounded-br-sm px-3 py-2 text-xs leading-relaxed",
    },
    {
      from: "user",
      variant: "flat",
      class:
        "max-w-full rounded-2xl border border-solid border-border/75 bg-muted/40 px-4 py-2.5 text-[14px] leading-relaxed dark:border-white/10 dark:bg-white/[0.05]",
    },
    { from: "assistant", variant: "default", class: "text-[14.5px] leading-[1.78]" },
    { from: "assistant", variant: "compact", class: "text-[13px] leading-6" },
    { from: "assistant", variant: "flat", class: "text-[14.5px] leading-[1.78]" },
  ],
  defaultVariants: {
    from: "assistant",
    variant: "default",
  },
});

export const messageActionVariants = cva(
  `inline-flex h-7 min-w-7 cursor-pointer items-center justify-center gap-1 rounded-lg border border-solid border-transparent bg-transparent px-1.5 font-sans text-xs transition-colors duration-(--ui-duration-fast) ${MESSAGE_FOCUS_RING}`,
  {
    variants: {
      tone: {
        default: "text-muted-foreground hover:bg-accent/70 hover:text-foreground",
        destructive: "text-muted-foreground hover:bg-destructive/12 hover:text-destructive",
      },
      active: {
        true: "border-border bg-secondary/85 text-foreground hover:bg-secondary dark:border-white/10 dark:bg-white/12",
        false: "",
      },
    },
    defaultVariants: {
      tone: "default",
      active: false,
    },
  },
);

export const MESSAGE_STREAMING_TEXT_CLASS = "whitespace-pre-wrap";

export const MESSAGE_RECEIPT_CLASS =
  "flex items-center gap-1 font-sans text-[11px] leading-4 text-muted-foreground tabular-nums";

export const MESSAGE_RECEIPT_ICON_CLASS = "size-3 shrink-0";

/** Message 的默认文案 */
export const DEFAULT_MESSAGE_LABELS: MessageLabels = {
  stopped: "已停止生成",
  error: "回复生成中断，请重试。",
  retry: "重试生成",
  copied: "已复制",
  editField: "编辑消息内容",
  editHint: "⌘↵ 保存 · Esc 取消",
  cancel: "取消",
  save: "保存并重发",
  previousBranch: "上一分支版本",
  nextBranch: "下一分支版本",
  receipt: { sending: "发送中…", sent: "已送达", read: "已读" },
  edited: "已编辑",
};
export type MessageRole = "user" | "assistant" | "system";
export type MessageStatus = "ready" | "streaming" | "stopped" | "error";
export type MessageVariant = "default" | "compact" | "flat";
export type MessageActionTone = "default" | "destructive";

export type MessageReceiptStatus = "sending" | "sent" | "read";

/** Message 及其子部件内部生成的全部文案 */
export interface MessageLabels {
  /** status="stopped" 时的提示 */
  stopped: string;
  /** status="error" 且未提供 errorMessage 时的提示 */
  error: string;
  /** 错误态重试按钮 */
  retry: string;
  /** MessageAction 复制成功后的无障碍名称 */
  copied: string;
  /** 编辑框无障碍名称 */
  editField: string;
  /** 编辑框快捷键提示 */
  editHint: string;
  /** 编辑取消按钮 */
  cancel: string;
  /** 编辑提交按钮 */
  save: string;
  /** 分支切换：上一版本 */
  previousBranch: string;
  /** 分支切换：下一版本 */
  nextBranch: string;
  /** 回执状态文案 */
  receipt: Record<MessageReceiptStatus, string>;
  /** 回执「已编辑」标记 */
  edited: string;
}

export interface MessageContextValue {
  from: MessageRole;
  status: MessageStatus;
  variant: MessageVariant;
  labels: MessageLabels;
  errorMessage?: string;
  onRetry?: () => void;
}

export interface MessageProps extends ComponentProps<"article"> {
  /** 消息发送方角色（采用 from 属性命名，避免与原生 ARIA role 冲突） */
  from: MessageRole;
  /** 生成状态，默认 ready */
  status?: MessageStatus;
  /** 排版视觉变体：default 经典气泡+无框流式、compact 紧凑侧栏、flat 全左对齐极简流，默认 default */
  variant?: MessageVariant;
  /** 可选发送方或助手展示名 */
  author?: string;
  /** 可选模型标识等宽徽章（如 "Matt Pro 4"） */
  model?: string;
  /** 可选时间戳文案（如 "刚刚" / "14:22"） */
  timestamp?: string;
  /** 可选头像节点 */
  avatar?: ReactNode;
  /** status="error" 时展示的错误说明 */
  errorMessage?: string;
  /** status="error" 时点击重试的回调；未提供时不渲染重试按钮 */
  onRetry?: () => void;
  /** 覆盖 Message 及子部件（编辑、分支、回执、复制反馈）的内部文案 */
  labels?: Partial<Omit<MessageLabels, "receipt">> & {
    receipt?: Partial<MessageLabels["receipt"]>;
  };
}

export type { MessageActionsProps };

export interface MessageContentProps extends ComponentProps<"div"> {}

export interface MessageActionProps extends ComponentProps<"button"> {
  /** 无障碍操作说明（必填以确保图标按钮可访问） */
  label: string;
  /** 是否处于激活态（如已点赞/已点踩） */
  active?: boolean;
  /** 动作色调，默认 default */
  tone?: MessageActionTone;
  /** 传入后点击自动写入剪贴板并在短时间内切换已复制视觉反馈 */
  copyText?: string;
}

export interface MessageBranchProps extends ComponentProps<"div"> {
  /** 非受控初始分支索引，默认 0 */
  defaultBranch?: number;
  /** 受控当前分支索引 */
  branch?: number;
  /** 分支切换回调 */
  onBranchChange?: (branch: number) => void;
}

export interface MessageBranchContentProps extends ComponentProps<"div"> {
  children: ReactNode;
}

export interface MessageBranchSelectorProps extends ComponentProps<"div"> {}

export interface MessageEditFormProps {
  /** 初始待编辑文本 */
  defaultValue: string;
  /** 保存并重新生成回调 */
  onSave: (nextText: string) => void;
  /** 取消编辑回调 */
  onCancel: () => void;
  className?: string;
}

export interface MessageStreamingTextProps extends ComponentProps<"span"> {
  /** 完整目标文本；增长为前缀续写时不重置，非前缀变化时重置重新打字 */
  text: string;
  /** 每个 tick 追加的字符数，默认 4 */
  charsPerTick?: number;
  /** 追加节拍毫秒数，默认 28 */
  interval?: number;
  /** 完整显示后触发一次 */
  onComplete?: () => void;
}

export interface MessageReceiptProps extends ComponentProps<"div"> {
  /** 送达状态：sending 发送中、sent 已送达、read 已读 */
  status: MessageReceiptStatus;
  /** 是否追加「已编辑」标记 */
  edited?: boolean;
  /** 可选时间文案（如 "14:22"），跟在状态词后 */
  time?: string;
}
const MessageCtx = createContext<MessageContextValue>({
  from: "assistant",
  status: "ready",
  variant: "default",
  labels: DEFAULT_MESSAGE_LABELS,
});

interface BranchContextValue {
  branch: number;
  total: number;
  setTotal: (count: number) => void;
  setBranch: (next: number) => void;
}

const BranchCtx = createContext<BranchContextValue>({
  branch: 0,
  total: 1,
  setTotal: () => {},
  setBranch: () => {},
});

export const MessageBranch = ({
  defaultBranch = 0,
  branch: controlledBranch,
  onBranchChange,
  className,
  children,
  ...props
}: MessageBranchProps) => {
  const [innerBranch, setInnerBranch] = useState(defaultBranch);
  const [total, setTotal] = useState(1);
  const branch = controlledBranch !== undefined ? controlledBranch : innerBranch;

  const setBranch = (next: number) => {
    if (total <= 1) return;
    const clamped = ((next % total) + total) % total;
    if (controlledBranch === undefined) setInnerBranch(clamped);
    onBranchChange?.(clamped);
  };

  return (
    <BranchCtx.Provider value={{ branch, total, setTotal, setBranch }}>
      <div
        data-slot="message-branch"
        className={cn("flex w-full flex-col gap-2", className)}
        {...props}
      >
        {children}
      </div>
    </BranchCtx.Provider>
  );
};

export const MessageBranchContent = ({
  className,
  children,
  ...props
}: MessageBranchContentProps) => {
  const { branch, total, setTotal } = useContext(BranchCtx);
  const items = Children.toArray(children);
  useEffect(() => {
    if (items.length > 0 && items.length !== total) setTotal(items.length);
  }, [items.length, total, setTotal]);
  const safeIndex = items.length > 0 ? Math.min(Math.max(0, branch), items.length - 1) : 0;

  return (
    <div data-slot="message-branch-content" className={cn("w-full", className)} {...props}>
      {items[safeIndex] ?? null}
    </div>
  );
};

export const MessageBranchSelector = ({ className, ...props }: MessageBranchSelectorProps) => {
  const { branch, total, setBranch } = useContext(BranchCtx);
  const { labels } = useContext(MessageCtx);
  if (total <= 1) return null;

  return (
    <div
      data-slot="message-branch-selector"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-solid border-border bg-muted/60 px-0.5 font-mono text-[11px] text-muted-foreground tabular-nums dark:border-white/10 dark:bg-white/6",
        className,
      )}
      {...props}
    >
      <button
        type="button"
        aria-label={labels.previousBranch}
        onClick={() => setBranch(branch - 1)}
        className={MESSAGE_PAGER_BTN}
      >
        <ChevronLeft aria-hidden="true" className="size-3.5" />
      </button>
      <span className="px-1">
        {branch + 1} / {total}
      </span>
      <button
        type="button"
        aria-label={labels.nextBranch}
        onClick={() => setBranch(branch + 1)}
        className={MESSAGE_PAGER_BTN}
      >
        <ChevronRight aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  );
};

const EditFormFooter = ({
  canSave,
  labels,
  onCancel,
  onSave,
}: {
  canSave: boolean;
  labels: MessageLabels;
  onCancel: () => void;
  onSave: () => void;
}) => (
  <div className="flex items-center justify-between gap-2">
    <span className="font-mono text-[10px] text-muted-foreground">{labels.editHint}</span>
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={onCancel}
        className={cn(
          "inline-flex h-7 cursor-pointer items-center rounded-lg border border-solid border-border bg-card px-2.5 font-sans text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent/60 dark:border-white/10",
          MESSAGE_FOCUS_RING,
        )}
      >
        {labels.cancel}
      </button>
      <button
        type="button"
        disabled={!canSave}
        onClick={onSave}
        className={cn(
          "inline-flex h-7 cursor-pointer items-center rounded-lg border border-solid border-transparent bg-primary px-2.5 font-sans text-xs font-medium text-primary-foreground shadow-xs transition-opacity duration-(--ui-duration-fast) hover:opacity-90 disabled:pointer-events-none disabled:opacity-45",
          MESSAGE_FOCUS_RING,
        )}
      >
        {labels.save}
      </button>
    </div>
  </div>
);

export const MessageEditForm = ({
  defaultValue,
  onSave,
  onCancel,
  className,
}: MessageEditFormProps) => {
  const { from, variant, labels } = useContext(MessageCtx);
  const [text, setText] = useState(defaultValue);
  const canSave = text.trim().length > 0;
  const alignRight = from === "user" && variant !== "flat";

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
      return;
    }
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter" && canSave) {
      event.preventDefault();
      onSave(text.trim());
    }
  };

  return (
    <div
      data-slot="message-edit-form"
      className={cn(
        "flex w-full flex-col gap-2.5 rounded-xl border border-solid border-border bg-card p-3 shadow-xs focus-within:border-ring focus-within:ring-1 focus-within:ring-ring focus-within:ring-inset dark:border-white/10",
        alignRight && "ml-auto max-w-[88%]",
        className,
      )}
    >
      <textarea
        rows={2}
        aria-label={labels.editField}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={handleKeyDown}
        className="w-full resize-none border-0 bg-transparent font-sans text-sm leading-relaxed text-foreground outline-none"
      />
      <EditFormFooter
        canSave={canSave}
        labels={labels}
        onCancel={onCancel}
        onSave={() => canSave && onSave(text.trim())}
      />
    </div>
  );
};

/** 减弱动效偏好探测（SSR/jsdom 无 window 或 matchMedia 时保守视为不减弱） */
const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * MessageStreamingText：打字机式逐段显示的纯展示文本部件。
 * text 前缀增长时续写不重置，非前缀变化时重置；prefers-reduced-motion 一次性全量。
 */
export const MessageStreamingText = ({
  text,
  charsPerTick = 4,
  interval = 28,
  onComplete,
  className,
  ...props
}: MessageStreamingTextProps) => {
  const reduced = prefersReducedMotion();
  const [shown, setShown] = useState(0);
  const [prevText, setPrevText] = useState(text);

  // 渲染期派生状态（React 认可模式）：前缀增长续写保持进度，非前缀变化重置从头打字
  if (prevText !== text) {
    if (!text.startsWith(prevText) || shown > text.length) setShown(0);
    setPrevText(text);
  }

  const fullLength = text.length;
  const done = reduced || shown >= fullLength;

  // done 翻转时触发一次完成回调；续写场景再次写满会按新一轮自然重发
  useEffect(() => {
    if (!done) {
      const timer = setInterval(() => {
        setShown((prev) => Math.min(prev + charsPerTick, fullLength));
      }, interval);
      return () => clearInterval(timer);
    }
    onComplete?.();
  }, [done, charsPerTick, interval, fullLength, onComplete]);

  const content = reduced ? text : text.slice(0, shown);
  return (
    <span
      data-slot="message-streaming-text"
      data-testid="streaming-text"
      className={cn(MESSAGE_STREAMING_TEXT_CLASS, className)}
      {...props}
    >
      {content}
    </span>
  );
};

const ReceiptIcon = ({ status }: { status: MessageReceiptStatus }) => {
  if (status === "sending") {
    return <Clock3 aria-hidden="true" className={MESSAGE_RECEIPT_ICON_CLASS} />;
  }
  if (status === "read") {
    return (
      <CheckCheck aria-hidden="true" className={cn(MESSAGE_RECEIPT_ICON_CLASS, "text-signal")} />
    );
  }
  return <Check aria-hidden="true" className={MESSAGE_RECEIPT_ICON_CLASS} />;
};

/** MessageReceipt：消息送达回执小字行；user 消息右对齐跟随气泡。 */
export const MessageReceipt = ({
  status,
  edited,
  time,
  className,
  ...props
}: MessageReceiptProps) => {
  const { from, variant, labels } = useContext(MessageCtx);
  const alignRight = from === "user" && variant !== "flat";
  return (
    <div
      data-slot="message-receipt"
      className={cn(MESSAGE_RECEIPT_CLASS, alignRight && "justify-end", className)}
      {...props}
    >
      <ReceiptIcon status={status} />
      <span>
        {labels.receipt[status]}
        {time ? ` ${time}` : ""}
      </span>
      {edited && <span className="text-muted-foreground">· {labels.edited}</span>}
    </div>
  );
};
/** 合并文案覆盖；receipt 为嵌套对象，单独浅合并以支持只覆盖其中一项 */
const mergeMessageLabels = (labels: MessageProps["labels"]): MessageLabels => ({
  ...DEFAULT_MESSAGE_LABELS,
  ...labels,
  receipt: { ...DEFAULT_MESSAGE_LABELS.receipt, ...labels?.receipt },
});

const hasMessageMeta = (p: Pick<MessageProps, "author" | "model" | "timestamp" | "avatar">) =>
  Boolean(p.author || p.model || p.timestamp || p.avatar);

const MessageMetaHeader = (
  p: Pick<MessageProps, "from" | "author" | "model" | "timestamp" | "avatar"> & {
    variant: MessageContextValue["variant"];
  },
) => {
  if (!hasMessageMeta(p)) return null;
  const alignRight = p.from === "user" && p.variant !== "flat";
  return (
    <div
      data-slot="message-meta"
      className={cn(
        "flex items-center gap-2 text-[11px] text-muted-foreground",
        alignRight && "flex-row-reverse",
      )}
    >
      {p.avatar && <span className="shrink-0">{p.avatar}</span>}
      {p.author && <span className="font-medium text-foreground">{p.author}</span>}
      {p.model && (
        <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground dark:bg-white/8">
          {p.model}
        </span>
      )}
      {p.timestamp && <span className="font-mono text-[10px] tabular-nums">{p.timestamp}</span>}
    </div>
  );
};

const MessageStatusFeedback = ({
  status,
  labels,
  errorMessage,
  onRetry,
}: Pick<MessageContextValue, "status" | "labels" | "errorMessage" | "onRetry">) => {
  if (status === "stopped") {
    return (
      <div
        data-slot="message-stopped"
        className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-md bg-muted px-2 py-0.5 font-sans text-[11px] text-muted-foreground dark:bg-white/8"
      >
        <span aria-hidden="true" className="size-1.5 rounded-full bg-muted-foreground/75" />
        <span>{labels.stopped}</span>
      </div>
    );
  }
  if (status === "error") {
    return (
      <div
        role="alert"
        data-slot="message-error"
        className="mt-1.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-solid border-destructive/30 bg-destructive/8 px-3.5 py-2.5 text-xs text-foreground dark:border-destructive/50 dark:bg-destructive/14"
      >
        <span className="inline-flex items-center gap-2">
          <AlertCircle aria-hidden="true" className="size-3.5 shrink-0 text-destructive" />
          <span>{errorMessage ?? labels.error}</span>
        </span>
        {onRetry && (
          <button
            type="button"
            data-slot="message-retry"
            onClick={onRetry}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-solid border-border bg-card px-2.5 font-sans text-xs font-medium text-foreground shadow-xs transition-colors duration-(--ui-duration-fast) hover:bg-accent/60 dark:border-white/10",
              MESSAGE_FOCUS_RING,
            )}
          >
            <RotateCcw aria-hidden="true" className="size-3" />
            <span>{labels.retry}</span>
          </button>
        )}
      </div>
    );
  }
  return null;
};

type MessageArticleProps = Omit<
  MessageProps,
  "from" | "status" | "variant" | "errorMessage" | "onRetry" | "labels"
> & { ctx: MessageContextValue };

const MessageArticle = ({
  ctx,
  author,
  model,
  timestamp,
  avatar,
  className,
  children,
  ...props
}: MessageArticleProps) => (
  <article
    data-slot="message"
    data-from={ctx.from}
    data-status={ctx.status}
    data-variant={ctx.variant}
    className={cn(
      "group/message flex w-full flex-col gap-1.5 font-sans",
      ctx.from === "user" && ctx.variant !== "flat" && "items-end",
      ctx.from === "system" && "items-center",
      className,
    )}
    {...props}
  >
    <MessageMetaHeader
      from={ctx.from}
      variant={ctx.variant}
      author={author}
      model={model}
      timestamp={timestamp}
      avatar={avatar}
    />
    {children}
    {ctx.from === "assistant" && (
      <MessageStatusFeedback
        status={ctx.status}
        labels={ctx.labels}
        errorMessage={ctx.errorMessage}
        onRetry={ctx.onRetry}
      />
    )}
  </article>
);

export const Message = ({
  from,
  status = "ready",
  variant = "default",
  errorMessage,
  onRetry,
  labels: labelsProp,
  ...rest
}: MessageProps) => {
  const labels = useMemo(() => mergeMessageLabels(labelsProp), [labelsProp]);
  const ctx = useMemo<MessageContextValue>(
    () => ({ from, status, variant, labels, errorMessage, onRetry }),
    [from, status, variant, labels, errorMessage, onRetry],
  );
  return (
    <MessageCtx.Provider value={ctx}>
      <MessageArticle ctx={ctx} {...rest} />
    </MessageCtx.Provider>
  );
};

export const MessageContent = ({ className, children, ...props }: MessageContentProps) => {
  const { from, status, variant } = useContext(MessageCtx);

  return (
    <div
      data-slot="message-content"
      className={cn(messageContentVariants({ from, variant }), className)}
      {...props}
    >
      {children}
      {from === "assistant" && status === "streaming" && (
        <span
          aria-hidden="true"
          className="ml-1 inline-block h-3.5 w-0.5 animate-pulse rounded-full bg-signal align-text-bottom motion-reduce:animate-none"
        />
      )}
    </div>
  );
};

export const MessageAction = ({
  label,
  active,
  tone = "default",
  copyText,
  className,
  onClick,
  children,
  ...props
}: MessageActionProps) => {
  const { labels } = useContext(MessageCtx);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const handleClick: MessageActionProps["onClick"] = (event) => {
    if (copyText !== undefined) {
      navigator.clipboard?.writeText(copyText).catch(() => {});
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setCopied(false);
      }, 1400);
    }
    onClick?.(event);
  };

  return (
    <button
      type="button"
      aria-label={copied ? labels.copied : label}
      aria-pressed={active}
      data-slot="message-action"
      onClick={handleClick}
      className={cn(messageActionVariants({ tone, active: Boolean(active) }), className)}
      {...props}
    >
      {copied ? <Check aria-hidden="true" className="size-3.5 text-foreground" /> : children}
    </button>
  );
};

export { MessageActions };
