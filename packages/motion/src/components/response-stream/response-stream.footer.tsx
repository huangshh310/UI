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
import { useState } from "react";
import { formatStreamMeta } from "./response-stream.parse.js";
import { QuickSteerBar } from "./response-stream.steer.js";
import type {
  ResponseFeedback,
  ResponseMeta,
  ResponseSteerKind,
  ResponseStreamFormatUnit,
  ResponseStreamLabels,
  ResponseStreamStatus,
} from "./response-stream.types.js";
import {
  streamActionBtn,
  streamDividerLine,
  streamIconBtn,
  streamKeycap,
} from "./response-stream.variants.js";

export interface StreamFooterProps {
  streamStatus: ResponseStreamStatus;
  text: string;
  meta?: ResponseMeta;
  showRate: boolean;
  escToStop: boolean;
  feedback: ResponseFeedback;
  labels: ResponseStreamLabels;
  formatValue: (value: number, unit: ResponseStreamFormatUnit) => string;
  onStop?: () => void;
  onContinue?: () => void;
  onRetry?: () => void;
  onDismissStart?: () => void;
  onSteer?: (text: string, kind: ResponseSteerKind) => void;
  onCopy?: (text: string) => void;
  onRegenerate?: () => void;
  onFeedbackSelect?: (value: ResponseFeedback) => void;
}

function StreamingFooter({
  meta,
  showRate,
  escToStop,
  labels,
  formatValue,
  onStop,
  onSteer,
}: Pick<
  StreamFooterProps,
  "meta" | "showRate" | "escToStop" | "labels" | "formatValue" | "onStop" | "onSteer"
>) {
  const [composerOpen, setComposerOpen] = useState(false);
  const liveMeta = showRate ? formatStreamMeta(meta, true, labels, formatValue) : "";
  return (
    <footer data-slot="response-stream-footer" className="mt-2.5">
      <div className="flex min-h-7 flex-wrap items-center gap-1.5">
        {onStop && (
          <button type="button" onClick={onStop} className={streamActionBtn}>
            <Square size={10} aria-hidden="true" />
            <span>{labels.stop}</span>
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
            <span>{labels.addInstruction}</span>
          </button>
        )}
        {liveMeta && (
          <span className="ms-1 text-xs leading-4 text-muted-foreground tabular-nums">
            {liveMeta}
          </span>
        )}
      </div>
      {onSteer && composerOpen && (
        <QuickSteerBar labels={labels} onSubmit={onSteer} onClose={() => setComposerOpen(false)} />
      )}
    </footer>
  );
}

function StoppedFooter({
  labels,
  onContinue,
  onDismissStart,
}: Pick<StreamFooterProps, "labels" | "onContinue" | "onDismissStart">) {
  return (
    <footer data-slot="response-stream-footer" className="mt-2.5 flex flex-col gap-2">
      <div className="flex items-center gap-2 text-xs leading-4 text-muted-foreground">
        <span>{labels.stopped}</span>
        <span aria-hidden="true" className={streamDividerLine} />
      </div>
      <div className="flex min-h-7 flex-wrap items-center gap-1.5">
        {onContinue && (
          <button type="button" onClick={onContinue} className={streamActionBtn}>
            <Play size={11} aria-hidden="true" />
            <span>{labels.continue}</span>
          </button>
        )}
        {onDismissStart && (
          <button type="button" onClick={onDismissStart} className={streamActionBtn}>
            <X size={12} aria-hidden="true" />
            <span>{labels.dismiss}</span>
          </button>
        )}
      </div>
    </footer>
  );
}

function FailedFooter({
  labels,
  onRetry,
  onDismissStart,
}: Pick<StreamFooterProps, "labels" | "onRetry" | "onDismissStart">) {
  return (
    <footer
      data-slot="response-stream-footer"
      className="mt-2.5 flex min-h-7 flex-wrap items-center gap-1.5"
    >
      {onRetry && (
        <button type="button" onClick={onRetry} className={streamActionBtn}>
          <RotateCcw size={12} aria-hidden="true" />
          <span>{labels.retry}</span>
        </button>
      )}
      {onDismissStart && (
        <button type="button" onClick={onDismissStart} className={streamActionBtn}>
          <X size={12} aria-hidden="true" />
          <span>{labels.dismiss}</span>
        </button>
      )}
    </footer>
  );
}

function FeedbackButtons({
  feedback,
  labels,
  onFeedbackSelect,
}: {
  feedback: ResponseFeedback;
  labels: ResponseStreamLabels;
  onFeedbackSelect: (value: ResponseFeedback) => void;
}) {
  return (
    <>
      <button
        type="button"
        aria-label={labels.helpful}
        aria-pressed={feedback === "up"}
        onClick={() => onFeedbackSelect(feedback === "up" ? null : "up")}
        className={cn(
          streamIconBtn,
          feedback === "up" && "bg-trail/10 text-trail-strong hover:bg-trail/15",
        )}
      >
        <ThumbsUp size={13} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={labels.unhelpful}
        aria-pressed={feedback === "down"}
        onClick={() => onFeedbackSelect(feedback === "down" ? null : "down")}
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

function CopyButton({
  text,
  labels,
  onCopy,
}: {
  text: string;
  labels: ResponseStreamLabels;
  onCopy: (text: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    void navigator.clipboard?.writeText(text).catch(() => {});
    onCopy(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <button
      type="button"
      aria-label={copied ? labels.responseCopied : labels.copyResponse}
      onClick={handleCopy}
      className={cn(streamIconBtn, copied && "text-trail-strong")}
    >
      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
    </button>
  );
}

function DoneFooter(p: StreamFooterProps) {
  const metaLine = formatStreamMeta(p.meta, p.showRate, p.labels, p.formatValue);
  return (
    <footer
      data-slot="response-stream-footer"
      className="mt-2.5 flex min-h-7 flex-wrap items-center gap-1.5"
    >
      {p.onCopy && <CopyButton text={p.text} labels={p.labels} onCopy={p.onCopy} />}
      {p.onRegenerate && (
        <button
          type="button"
          aria-label={p.labels.regenerate}
          onClick={p.onRegenerate}
          className={streamIconBtn}
        >
          <RotateCcw size={14} aria-hidden="true" />
        </button>
      )}
      {p.onFeedbackSelect && (
        <FeedbackButtons
          feedback={p.feedback}
          labels={p.labels}
          onFeedbackSelect={p.onFeedbackSelect}
        />
      )}
      {metaLine && (
        <span className="ms-1 text-xs leading-4 text-muted-foreground tabular-nums">
          {metaLine}
        </span>
      )}
    </footer>
  );
}

export function StreamFooter(props: StreamFooterProps) {
  if (props.streamStatus === "streaming") return <StreamingFooter {...props} />;
  if (props.streamStatus === "stopped") return <StoppedFooter {...props} />;
  if (props.streamStatus === "failed") return <FailedFooter {...props} />;
  return <DoneFooter {...props} />;
}
