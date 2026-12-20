"use client";

/**
 * Message：单回合无框流式对话复合组件。
 * 支持元信息头（作者/模型微标/时间戳）、多版本分支切换、原位编辑与异常重试。
 */
import { cn } from "@matt-ui/utils";
import { AlertCircle, Check, RotateCcw } from "lucide-react";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  MessageBranch,
  MessageBranchContent,
  MessageBranchSelector,
  MessageCtx,
  MessageEditForm,
  MessageReceipt,
  MessageStreamingText,
} from "./message-parts.js";
import { MessageActions } from "../message-actions/index.js";
import type {
  MessageActionProps,
  MessageContentProps,
  MessageContextValue,
  MessageLabels,
  MessageProps,
} from "./message.types.js";
import {
  DEFAULT_MESSAGE_LABELS,
  MESSAGE_FOCUS_RING,
  messageActionVariants,
  messageContentVariants,
} from "./message.variants.js";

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

export {
  MessageActions,
  MessageBranch,
  MessageBranchContent,
  MessageBranchSelector,
  MessageEditForm,
  MessageReceipt,
  MessageStreamingText,
};
