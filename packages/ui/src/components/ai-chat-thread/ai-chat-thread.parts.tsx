"use client";

/**
 * AiChatThread 内部消息排版、轻声操作栏、投票、追问胶囊与柔和用户气泡部件。
 */
import { cn } from "@matt-ui/utils";
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  RefreshCw,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AiLoadingState } from "../ai-loading-state/index.js";
import type { AiChatMessage, AiChatThreadLabels, AiChatVote } from "./ai-chat-thread.types.js";
import { CHAT_ACTION_BTN } from "./ai-chat-thread.variants.js";

const renderInlineBold = (line: string) =>
  line.split(/(\*\*[^*]+\*\*)/g).map((seg, i) =>
    seg.startsWith("**") && seg.endsWith("**") ? (
      <strong key={i} className="font-semibold text-foreground">
        {seg.slice(2, -2)}
      </strong>
    ) : (
      <span key={i}>{seg}</span>
    ),
  );

export const AssistantProse = ({ text, streaming }: { text: string; streaming?: boolean }) => {
  const paragraphs = text.split("\n\n");
  return (
    <div className="flex flex-col gap-2.5 text-[14.5px] leading-[1.78] text-foreground/92">
      {paragraphs.map((para, pIdx) => {
        const isLast = pIdx === paragraphs.length - 1;
        return (
          <p key={pIdx} className="m-0 whitespace-pre-line">
            {renderInlineBold(para)}
            {streaming && isLast && (
              <span
                aria-hidden="true"
                className="ml-1 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse rounded-full bg-foreground/75 align-baseline"
              />
            )}
          </p>
        );
      })}
    </div>
  );
};

const VariantPager = ({
  idx,
  count,
  labels,
  onPrev,
  onNext,
}: {
  idx: number;
  count: number;
  labels: AiChatThreadLabels;
  onPrev: () => void;
  onNext: () => void;
}) =>
  count > 1 ? (
    <div className="inline-flex items-center gap-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
      <button
        type="button"
        aria-label={labels.prevVariant}
        onClick={onPrev}
        className={CHAT_ACTION_BTN}
      >
        <ChevronLeft className="size-3.5" />
      </button>
      <span className="px-1">{labels.variantPosition(idx + 1, count)}</span>
      <button
        type="button"
        aria-label={labels.nextVariant}
        onClick={onNext}
        className={CHAT_ACTION_BTN}
      >
        <ChevronRight className="size-3.5" />
      </button>
    </div>
  ) : null;

const VoteButtons = ({
  vote,
  labels,
  onVote,
}: {
  vote: AiChatVote | null;
  labels: AiChatThreadLabels;
  onVote: (v: AiChatVote) => void;
}) => (
  <>
    <button
      type="button"
      aria-label={labels.voteUp}
      aria-pressed={vote === "up"}
      onClick={() => onVote("up")}
      className={cn(CHAT_ACTION_BTN, vote === "up" && "bg-success/10 text-success")}
    >
      <ThumbsUp className="size-3.5" />
    </button>
    <button
      type="button"
      aria-label={labels.voteDown}
      aria-pressed={vote === "down"}
      onClick={() => onVote("down")}
      className={cn(CHAT_ACTION_BTN, vote === "down" && "bg-destructive/10 text-destructive")}
    >
      <ThumbsDown className="size-3.5" />
    </button>
  </>
);

const useCopyTimer = (text: string, onCopy: () => void) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );
  const handleCopy = () => {
    navigator.clipboard?.writeText(text).catch(() => {});
    onCopy();
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setCopied(false);
    }, 1200);
  };
  return { copied, handleCopy };
};

export interface MessageActionsProps {
  text: string;
  variantIdx: number;
  variantCount: number;
  vote: AiChatVote | null;
  labels: AiChatThreadLabels;
  onPrevVariant: () => void;
  onNextVariant: () => void;
  onRegenerate?: () => void;
  onCopy: () => void;
  onVote: (v: AiChatVote) => void;
}

export const MessageActions = (p: MessageActionsProps) => {
  const { copied, handleCopy } = useCopyTimer(p.text, p.onCopy);
  const { labels } = p;
  return (
    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-0.5">
        <button
          type="button"
          aria-label={copied ? labels.copied : labels.copy}
          onClick={handleCopy}
          className={CHAT_ACTION_BTN}
        >
          {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
        </button>
        {p.onRegenerate && (
          <button
            type="button"
            aria-label={labels.regenerate}
            onClick={p.onRegenerate}
            className={CHAT_ACTION_BTN}
          >
            <RefreshCw className="size-3.5" />
          </button>
        )}
        <VoteButtons vote={p.vote} labels={labels} onVote={p.onVote} />
      </div>
      <VariantPager
        idx={p.variantIdx}
        count={p.variantCount}
        labels={labels}
        onPrev={p.onPrevVariant}
        onNext={p.onNextVariant}
      />
    </div>
  );
};

const showMetaLine = (msg: AiChatMessage, showTimestamps: boolean) =>
  Boolean(msg.model || msg.streaming || msg.meta || (showTimestamps && msg.timestamp));

export const AssistantMetaHeader = ({
  msg,
  showTimestamps,
  generatingLabel,
}: {
  msg: AiChatMessage;
  showTimestamps: boolean;
  generatingLabel: string;
}) => {
  if (!showMetaLine(msg, showTimestamps)) return null;

  return (
    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
      <div className="flex items-center gap-2">
        {msg.model && <span className="font-medium text-foreground/85">{msg.model}</span>}
        {msg.streaming && (
          <AiLoadingState
            size="sm"
            variant="inline"
            pattern="orbit"
            label={generatingLabel}
            showElapsed={false}
          />
        )}
      </div>
      <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
        {msg.meta && <span>{msg.meta}</span>}
        {showTimestamps && msg.timestamp && <span>{msg.timestamp}</span>}
      </div>
    </div>
  );
};

export const FollowUpBar = ({ items, onPick }: { items: string[]; onPick: (p: string) => void }) =>
  items.length > 0 ? (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onPick(item)}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border/80 bg-background/70 px-3.5 font-sans text-xs text-foreground/80 transition-colors hover:border-foreground/25 hover:bg-secondary/65 hover:text-foreground outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.07]"
        >
          <span>{item}</span>
          <ArrowUpRight aria-hidden="true" className="size-3 text-muted-foreground" />
        </button>
      ))}
    </div>
  ) : null;

export const UserBubble = ({
  content,
  timestamp,
  showTimestamps,
}: {
  content: string;
  timestamp?: string;
  showTimestamps: boolean;
}) => (
  <div className="flex flex-col items-end gap-1">
    <div className="max-w-[78%] rounded-[20px] rounded-br-[6px] bg-secondary/85 px-4 py-2.5 text-[14px] leading-[1.6] text-foreground dark:bg-white/[0.09]">
      {content}
    </div>
    {showTimestamps && timestamp && (
      <span className="pr-1 font-mono text-[11px] text-muted-foreground tabular-nums">
        {timestamp}
      </span>
    )}
  </div>
);
