"use client";

import { cn } from "@matt-ui/utils";
import { AlertCircle, Check, Copy, Loader2, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { serializePayload } from "./tool-call-card.model.js";
import type {
  ToolCallCardLabels,
  ToolCallCardStatus,
  ToolCallCardSurface,
} from "./tool-call-card.types.js";
import { tccCodeBox } from "./tool-call-card.variants.js";

export function StatusIndicator(props: {
  status: ToolCallCardStatus;
  durationText: string;
  surface: ToolCallCardSurface;
  labels: ToolCallCardLabels;
}) {
  const { status, durationText, surface, labels } = props;
  if (status === "running") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 text-trail-strong tabular-nums">
        <Loader2 size={13} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
        <span>{durationText || labels.running}</span>
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 font-medium text-destructive">
        <AlertCircle size={13} aria-hidden="true" />
        <span>{labels.failed}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-muted-foreground tabular-nums">
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex h-4 w-4 items-center justify-center rounded-full",
          surface === "classic" ? "text-trail-strong" : "bg-trail-strong text-white",
        )}
      >
        <Check size={10} strokeWidth={2.5} />
      </span>
      {durationText && <span>{durationText}</span>}
    </span>
  );
}

function renderJsonLine(line: string, index: number) {
  const kv = /^(\s*)("[^"]+")(:\s*)(.*)$/.exec(line);
  if (!kv) {
    return (
      <span className="block text-muted-foreground" key={index}>
        {line}
      </span>
    );
  }
  const [, indent, key, colon, rawVal] = kv;
  const val = rawVal ?? "";
  const isStr = val.startsWith('"');
  const isNumOrBool = /^(?:-?\d|true|false|null)/.test(val);
  const valClass = isStr
    ? "text-trail-strong"
    : isNumOrBool
      ? "text-warning"
      : "text-muted-foreground";
  return (
    <span className="block" key={index}>
      <span>{indent}</span>
      <span className="text-card-foreground">{key}</span>
      <span className="text-muted-foreground">{colon}</span>
      <span className={valClass}>{val}</span>
    </span>
  );
}

function PayloadHeader({
  label,
  classic,
  copied,
  labels,
  onCopy,
}: {
  label: string;
  classic: boolean;
  copied: boolean;
  labels: ToolCallCardLabels;
  onCopy: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span
        className={cn(
          "text-[10.5px] font-semibold text-muted-foreground",
          !classic && "tracking-wider uppercase",
        )}
      >
        {label}
      </span>
      <button
        type="button"
        aria-label={copied ? labels.copied : labels.copy(label)}
        onClick={onCopy}
        className="m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border border-border/80 bg-card text-muted-foreground shadow-2xs transition-colors hover:bg-muted hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        {copied ? <Check size={11} className="text-trail-strong" /> : <Copy size={11} />}
      </button>
    </div>
  );
}

function useCopyFeedback(text: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = () => {
    void navigator.clipboard?.writeText(text);
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1400);
  };
  return { copied, copy };
}

interface PayloadSectionProps {
  label: string;
  payload: unknown;
  maxCodeHeight: number;
  classic: boolean;
  labels: ToolCallCardLabels;
}

export function PayloadSection(props: PayloadSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const text = serializePayload(props.payload);
  const lines = text.split("\n");
  const isLong = lines.length > 8 || text.length > 360;
  const { copied, copy } = useCopyFeedback(text);

  return (
    <div className="flex flex-col gap-1.5">
      <PayloadHeader
        classic={props.classic}
        copied={copied}
        label={props.label}
        labels={props.labels}
        onCopy={copy}
      />
      <div className="relative">
        <pre
          style={!expanded && isLong ? { maxHeight: props.maxCodeHeight } : undefined}
          className={tccCodeBox}
        >
          <span className="sr-only select-none">{text}</span>
          <code aria-hidden="true" className="block">
            {lines.map(renderJsonLine)}
          </code>
        </pre>
        {isLong && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="m-0 mt-1 cursor-pointer appearance-none border-0 bg-transparent p-0 text-[11px] font-medium text-trail-strong hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
          >
            {expanded ? props.labels.collapse : props.labels.expand}
          </button>
        )}
      </div>
    </div>
  );
}

export function ErrorBanner({
  failure,
  retryLabel,
  onRetry,
}: {
  failure: string;
  retryLabel: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive ring-1 ring-destructive/25">
      <span className="flex min-w-0 flex-1 items-center gap-1.5">
        <AlertCircle size={13} aria-hidden="true" className="shrink-0" />
        <span className="break-words">{failure}</span>
      </span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="m-0 inline-flex shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-card px-2 py-1 text-xs font-medium text-card-foreground ring-1 ring-border hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          <RotateCcw size={11} aria-hidden="true" />
          <span>{retryLabel}</span>
        </button>
      )}
    </div>
  );
}
