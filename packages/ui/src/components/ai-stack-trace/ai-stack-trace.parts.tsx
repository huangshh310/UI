"use client";

/**
 * AiStackTrace 的命令栏、卡片头部与单个堆栈帧渲染部件。
 */
import { cn } from "@matt-ui/utils";
import { AlertCircle, Check, ChevronDown, Copy, Terminal, Wrench } from "lucide-react";
import { StackCodeSnippet } from "./ai-stack-trace.snippet.js";
import type {
  AiStackCommand,
  AiStackFrame,
  AiStackTraceLabels,
  AiStackTraceSnippetCopyPayload,
} from "./ai-stack-trace.types.js";
import { STACK_FOCUS_RING } from "./ai-stack-trace.variants.js";

function CommandExitBadge({
  exitCode,
  labels,
  formatValue,
}: {
  exitCode?: number;
  labels: AiStackTraceLabels;
  formatValue: (value: number) => string;
}) {
  if (typeof exitCode !== "number") return null;
  return (
    <span
      className={cn(
        "rounded-md px-1.5 py-0.5 font-mono text-[10.5px] font-medium",
        exitCode === 0
          ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
          : "bg-rose-500/12 text-rose-700 dark:text-rose-300",
      )}
    >
      {labels.exitCode(formatValue(exitCode))}
    </span>
  );
}

function CommandToggleButton({
  open,
  labels,
  onToggle,
}: {
  open: boolean;
  labels: AiStackTraceLabels;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={open ? labels.collapseTrace : labels.expandTrace}
      className={cn(
        "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
        STACK_FOCUS_RING,
      )}
    >
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3.5 transition-transform duration-(--ui-duration-normal)",
          open && "rotate-180",
        )}
      />
    </button>
  );
}

export function CommandHeader({
  command,
  open,
  labels,
  formatValue,
  onToggle,
}: {
  command: AiStackCommand;
  open: boolean;
  labels: AiStackTraceLabels;
  formatValue: (value: number) => string;
  onToggle: () => void;
}) {
  return (
    <div
      data-slot="ai-stack-trace-command"
      className="mb-2.5 flex items-center justify-between gap-3 rounded-xl border border-solid border-border/80 bg-muted/40 px-3 py-2 text-xs dark:border-white/10 dark:bg-white/[0.03]"
    >
      <div className="flex min-w-0 items-center gap-2 text-muted-foreground">
        <Terminal className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="shrink-0">{labels.commandPrefix}</span>
        <code className="truncate font-mono text-[11.5px] font-medium text-foreground/90">
          {command.command}
        </code>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <CommandExitBadge exitCode={command.exitCode} labels={labels} formatValue={formatValue} />
        {command.duration ? (
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {command.duration}
          </span>
        ) : null}
        <CommandToggleButton open={open} labels={labels} onToggle={onToggle} />
      </div>
    </div>
  );
}

export function FrameRow({
  frame,
  labels,
  formatValue,
  onCopySnippet,
}: {
  frame: AiStackFrame;
  labels: AiStackTraceLabels;
  formatValue: (value: number) => string;
  onCopySnippet?: (payload: AiStackTraceSnippetCopyPayload) => void;
}) {
  return (
    <div data-slot="ai-stack-trace-frame" className="space-y-1">
      <div className="flex flex-wrap items-baseline gap-x-2 font-mono text-[11.5px] leading-relaxed">
        <span
          aria-hidden="true"
          className={cn(
            "inline-block size-1.5 shrink-0 -translate-y-0.5 rounded-full",
            frame.snippet ? "bg-rose-500" : "bg-muted-foreground/45",
          )}
        />
        {frame.fn ? <span className="font-semibold text-foreground">{frame.fn}</span> : null}
        <span className="break-all text-muted-foreground">{frame.location}</span>
      </div>
      {frame.snippet ? (
        <StackCodeSnippet
          snippet={frame.snippet}
          labels={labels}
          formatValue={formatValue}
          onCopySnippet={onCopySnippet}
        />
      ) : null}
    </div>
  );
}

function TraceCardActions({
  copied,
  labels,
  onAskFix,
  onCopy,
}: {
  copied: boolean;
  labels: AiStackTraceLabels;
  onAskFix?: () => void;
  onCopy: () => void;
}) {
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      {onAskFix ? (
        <button
          type="button"
          onClick={onAskFix}
          className={cn(
            "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90",
            STACK_FOCUS_RING,
          )}
        >
          <Wrench className="size-3" aria-hidden="true" />
          {labels.askFix}
        </button>
      ) : null}
      <button
        type="button"
        onClick={onCopy}
        aria-label={labels.copyTrace}
        className={cn(
          "inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-solid border-border/80 bg-background text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground dark:border-white/12 dark:bg-white/[0.05]",
          STACK_FOCUS_RING,
        )}
      >
        {copied ? (
          <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Copy className="size-3.5" />
        )}
      </button>
    </div>
  );
}

export function TraceCardHeader(p: {
  errorName: string;
  errorMessage: string;
  copied: boolean;
  labels: AiStackTraceLabels;
  onAskFix?: () => void;
  onCopy: () => void;
}) {
  return (
    <div
      data-slot="ai-stack-trace-card-header"
      className="flex flex-wrap items-start justify-between gap-3 border-b border-solid border-border/75 bg-rose-500/[0.04] px-4 py-3 dark:border-white/10 dark:bg-rose-500/[0.07]"
    >
      <div className="min-w-0 space-y-1">
        <div className="flex items-center gap-2 text-xs">
          <AlertCircle className="size-4 shrink-0 text-destructive" aria-hidden="true" />
          <span className="rounded bg-rose-500/12 px-1.5 py-0.5 text-[10.5px] font-medium text-rose-700 dark:text-rose-300">
            {p.labels.failedBadge}
          </span>
          <span className="font-mono font-semibold text-foreground">{p.errorName}</span>
        </div>
        <p className="m-0 pl-6 text-[13.5px] font-medium text-foreground">{p.errorMessage}</p>
      </div>
      <TraceCardActions
        copied={p.copied}
        labels={p.labels}
        onAskFix={p.onAskFix}
        onCopy={p.onCopy}
      />
    </div>
  );
}
