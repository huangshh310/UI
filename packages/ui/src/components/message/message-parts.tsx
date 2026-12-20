"use client";

/**
 * Message 内部复合子部件：消息上下文、多版本分支状态机与用户消息原位编辑器。
 */
import { cn } from "@matt-ui/utils";
import { Check, CheckCheck, ChevronLeft, ChevronRight, Clock3 } from "lucide-react";
import {
  Children,
  createContext,
  useContext,
  useEffect,
  useState,
  type KeyboardEvent,
} from "react";
import type {
  MessageBranchContentProps,
  MessageBranchProps,
  MessageBranchSelectorProps,
  MessageContextValue,
  MessageEditFormProps,
  MessageLabels,
  MessageReceiptProps,
  MessageReceiptStatus,
  MessageStreamingTextProps,
} from "./message.types.js";
import {
  DEFAULT_MESSAGE_LABELS,
  MESSAGE_FOCUS_RING,
  MESSAGE_PAGER_BTN,
  MESSAGE_RECEIPT_CLASS,
  MESSAGE_RECEIPT_ICON_CLASS,
  MESSAGE_STREAMING_TEXT_CLASS,
} from "./message.variants.js";

export const MessageCtx = createContext<MessageContextValue>({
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
      {edited && <span className="text-muted-foreground/70">· {labels.edited}</span>}
    </div>
  );
};
