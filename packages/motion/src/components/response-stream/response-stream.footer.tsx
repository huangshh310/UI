import { cn } from "@matt-ui/utils";
import {
  Check,
  Copy,
  CornerDownRight,
  Play,
  RotateCcw,
  Square,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { formatStreamMeta } from "./response-stream.parse.js";
import type {
  ResponseFeedback,
  ResponseMeta,
  ResponseSteerKind,
  ResponseStreamStatus,
} from "./response-stream.types.js";
import {
  streamActionBtn,
  streamDividerLine,
  streamIconBtn,
  streamKeycap,
} from "./response-stream.variants.js";

interface StreamFooterProps {
  status: ResponseStreamStatus;
  text: string;
  meta?: ResponseMeta;
  showRate: boolean;
  escToStop: boolean;
  feedback?: ResponseFeedback;
  onStop?: () => void;
  onContinue?: () => void;
  onRetry?: () => void;
  onDismissStart?: () => void;
  onSteer?: (text: string, kind: ResponseSteerKind) => void;
  onCopy?: (text: string) => void;
  onRegenerate?: () => void;
  onFeedback?: (value: ResponseFeedback) => void;
}

function QuickSteerBar({
  onSubmit,
  onClose,
}: {
  onSubmit: (text: string, kind: ResponseSteerKind) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState("");
  const send = (kind: ResponseSteerKind) => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSubmit(trimmed, kind);
    setDraft("");
    onClose();
  };
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    send("steer");
  };
  return (
    <form onSubmit={handleSubmit} className="mt-2 flex flex-wrap items-center gap-1.5">
      <input
        type="text"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder="输入纠偏或排队指令…"
        aria-label="输入纠偏或排队指令"
        className="h-7 min-w-40 flex-1 rounded-md border-0 bg-card px-2.5 font-sans text-xs leading-4 text-card-foreground shadow-xs ring-1 ring-border outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring group-data-[surface=classic]/stream:rounded-full dark:bg-muted/60"
      />
      <button type="submit" disabled={!draft.trim()} className={streamActionBtn}>
        发送纠偏
      </button>
      <button
        type="button"
        disabled={!draft.trim()}
        onClick={() => send("queued")}
        className={streamActionBtn}
      >
        加入排队
      </button>
      <button type="button" aria-label="收起补充指令" onClick={onClose} className={streamIconBtn}>
        <X size={13} aria-hidden="true" />
      </button>
    </form>
  );
}

function StreamingFooter({
  meta,
  showRate,
  escToStop,
  onStop,
  onSteer,
}: Pick<StreamFooterProps, "meta" | "showRate" | "escToStop" | "onStop" | "onSteer">) {
  const [composerOpen, setComposerOpen] = useState(false);
  const liveMeta = showRate ? formatStreamMeta(meta, true) : "";
  return (
    <footer className="mt-2.5">
      <div className="flex min-h-7 flex-wrap items-center gap-1.5">
        {onStop && (
          <button type="button" onClick={onStop} className={streamActionBtn}>
            <Square size={10} aria-hidden="true" />
            <span>停止</span>
            {escToStop && <kbd className={streamKeycap}>Esc</kbd>}
          </button>
        )}
        {onSteer && (
          <button
            type="button"
            onClick={() => setComposerOpen((prev) => !prev)}
            className={streamActionBtn}
          >
            <CornerDownRight size={12} aria-hidden="true" />
            <span>补充指令</span>
          </button>
        )}
        {liveMeta && (
          <span className="ms-1 text-xs leading-4 text-muted-foreground tabular-nums">
            {liveMeta}
          </span>
        )}
      </div>
      {onSteer && composerOpen && (
        <QuickSteerBar onSubmit={onSteer} onClose={() => setComposerOpen(false)} />
      )}
    </footer>
  );
}

function StoppedFooter({
  onContinue,
  onDismissStart,
}: Pick<StreamFooterProps, "onContinue" | "onDismissStart">) {
  return (
    <footer className="mt-2.5 flex flex-col gap-2">
      <div className="flex items-center gap-2 text-xs leading-4 text-muted-foreground">
        <span>已停止</span>
        <span aria-hidden="true" className={streamDividerLine} />
      </div>
      <div className="flex min-h-7 flex-wrap items-center gap-1.5">
        {onContinue && (
          <button type="button" onClick={onContinue} className={streamActionBtn}>
            <Play size={11} aria-hidden="true" />
            <span>继续</span>
          </button>
        )}
        {onDismissStart && (
          <button type="button" onClick={onDismissStart} className={streamActionBtn}>
            <X size={12} aria-hidden="true" />
            <span>移除</span>
          </button>
        )}
      </div>
    </footer>
  );
}

function FailedFooter({
  onRetry,
  onDismissStart,
}: Pick<StreamFooterProps, "onRetry" | "onDismissStart">) {
  return (
    <footer className="mt-2.5 flex min-h-7 flex-wrap items-center gap-1.5">
      {onRetry && (
        <button type="button" onClick={onRetry} className={streamActionBtn}>
          <RotateCcw size={12} aria-hidden="true" />
          <span>重试</span>
        </button>
      )}
      {onDismissStart && (
        <button type="button" onClick={onDismissStart} className={streamActionBtn}>
          <X size={12} aria-hidden="true" />
          <span>移除</span>
        </button>
      )}
    </footer>
  );
}

function FeedbackButtons({
  feedback = null,
  onFeedback,
}: {
  feedback?: ResponseFeedback;
  onFeedback: (value: ResponseFeedback) => void;
}) {
  return (
    <>
      <button
        type="button"
        aria-label="有帮助"
        aria-pressed={feedback === "up"}
        onClick={() => onFeedback(feedback === "up" ? null : "up")}
        className={cn(
          streamIconBtn,
          feedback === "up" && "bg-trail/10 text-trail-strong hover:bg-trail/15",
        )}
      >
        <ThumbsUp size={13} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="无帮助"
        aria-pressed={feedback === "down"}
        onClick={() => onFeedback(feedback === "down" ? null : "down")}
        className={cn(
          streamIconBtn,
          feedback === "down" && "bg-destructive/10 text-destructive hover:bg-destructive/15",
        )}
      >
        <ThumbsDown size={13} aria-hidden="true" />
      </button>
    </>
  );
}

function DoneFooter({
  text,
  meta,
  showRate,
  feedback,
  onCopy,
  onRegenerate,
  onFeedback,
}: Pick<
  StreamFooterProps,
  "text" | "meta" | "showRate" | "feedback" | "onCopy" | "onRegenerate" | "onFeedback"
>) {
  const [copied, setCopied] = useState(false);
  const metaLine = formatStreamMeta(meta, showRate);
  const handleCopy = () => {
    void navigator.clipboard?.writeText(text).catch(() => {});
    onCopy?.(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <footer className="mt-2.5 flex min-h-7 flex-wrap items-center gap-1.5">
      <button
        type="button"
        aria-label={copied ? "已复制回答" : "复制回答"}
        onClick={handleCopy}
        className={cn(streamIconBtn, copied && "text-trail-strong")}
      >
        {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      </button>
      {onRegenerate && (
        <button
          type="button"
          aria-label="重新生成"
          onClick={onRegenerate}
          className={streamIconBtn}
        >
          <RotateCcw size={14} aria-hidden="true" />
        </button>
      )}
      {onFeedback && <FeedbackButtons feedback={feedback} onFeedback={onFeedback} />}
      {metaLine && (
        <span className="ms-1 text-xs leading-4 text-muted-foreground tabular-nums">
          {metaLine}
        </span>
      )}
    </footer>
  );
}

export function StreamFooter(props: StreamFooterProps) {
  if (props.status === "streaming") return <StreamingFooter {...props} />;
  if (props.status === "stopped") return <StoppedFooter {...props} />;
  if (props.status === "failed") return <FailedFooter {...props} />;
  return <DoneFooter {...props} />;
}
