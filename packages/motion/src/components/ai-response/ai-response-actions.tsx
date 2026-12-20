"use client";

/**
 * AiResponse 底部操作按钮栏：复制回复、重新生成与赞踩反馈按钮。
 * 重新生成与反馈只在提供回调时渲染；投票状态由根组件统一管理（受控 / 非受控）。
 */
import { cn } from "@matt-ui/utils";
import { Check, Copy, RotateCcw, ThumbsDown, ThumbsUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { copyTextToClipboard } from "./ai-response-safe.js";
import type { AiResponseFeedback, AiResponseLabels } from "./ai-response.types.js";
import { AI_RESPONSE_ACTION_BTN } from "./ai-response.variants.js";

const VOTED_CLASS =
  "border-border/70 bg-secondary text-foreground dark:border-white/10 dark:bg-white/12";

const FeedbackButtons = ({
  vote,
  labels,
  onVote,
}: {
  vote: AiResponseFeedback | null;
  labels: AiResponseLabels;
  onVote: (next: AiResponseFeedback) => void;
}) => (
  <>
    <button
      type="button"
      onClick={() => onVote("up")}
      aria-label={labels.feedbackUp}
      aria-pressed={vote === "up"}
      className={cn(AI_RESPONSE_ACTION_BTN, vote === "up" && VOTED_CLASS)}
    >
      <ThumbsUp className="size-3.5" />
    </button>
    <button
      type="button"
      onClick={() => onVote("down")}
      aria-label={labels.feedbackDown}
      aria-pressed={vote === "down"}
      className={cn(AI_RESPONSE_ACTION_BTN, vote === "down" && VOTED_CLASS)}
    >
      <ThumbsDown className="size-3.5" />
    </button>
  </>
);

const useCopyFeedbackTimer = () => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );
  const flashCopied = () => {
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setCopied(false);
    }, 1600);
  };
  return { copied, flashCopied };
};

export const MarkdownCodeBlock = ({
  lang,
  code,
  copyLabel,
}: {
  lang: string;
  code: string;
  copyLabel: string;
}) => {
  const { copied, flashCopied } = useCopyFeedbackTimer();
  const handleCopy = async () => {
    const ok = await copyTextToClipboard(code);
    if (ok) flashCopied();
  };
  return (
    <div className="my-3.5 overflow-hidden rounded-xl border border-solid border-border/80 bg-muted/35 dark:border-white/10 dark:bg-black/30">
      <div className="flex items-center justify-between border-b border-solid border-border/70 bg-muted/45 px-3.5 py-1.5 dark:border-white/[0.08] dark:bg-white/[0.03]">
        <span className="font-mono text-[11px] font-medium text-muted-foreground">
          {lang || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copyLabel}
          className={cn(AI_RESPONSE_ACTION_BTN, "size-6 rounded-md border-0")}
        >
          {copied ? (
            <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Copy className="size-3.5" />
          )}
        </button>
      </div>
      <pre
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="m-0 overflow-x-auto px-3.5 py-3 font-mono text-[12.5px] leading-relaxed text-foreground outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <code>{code}</code>
      </pre>
    </div>
  );
};

interface ResponseActionBarProps {
  content: string;
  labels: AiResponseLabels;
  feedback: AiResponseFeedback | null;
  onFeedbackChange?: (type: AiResponseFeedback) => void;
  onRegenerate?: () => void;
  onCopy?: (content: string) => void;
  className?: string;
}

export const ResponseActionBar = ({
  content,
  labels,
  feedback,
  onFeedbackChange,
  onRegenerate,
  onCopy,
  className,
}: ResponseActionBarProps) => {
  const { copied, flashCopied } = useCopyFeedbackTimer();

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(content);
    if (!ok) return;
    flashCopied();
    onCopy?.(content);
  };

  return (
    <div data-slot="ai-response-actions" className={cn("mt-3 flex items-center gap-1", className)}>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={labels.copy}
        className={AI_RESPONSE_ACTION_BTN}
      >
        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      </button>
      {onRegenerate && (
        <button
          type="button"
          onClick={onRegenerate}
          aria-label={labels.regenerate}
          className={AI_RESPONSE_ACTION_BTN}
        >
          <RotateCcw className="size-3.5" />
        </button>
      )}
      {onFeedbackChange && (
        <FeedbackButtons vote={feedback} labels={labels} onVote={onFeedbackChange} />
      )}
    </div>
  );
};
