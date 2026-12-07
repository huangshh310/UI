"use client";

/**
 * AI 错误堆栈与源码上下文排查面板：
 * 支持终端退出码条、一键「请求修复」、红线高亮出错源码上下文、框架帧折叠与 Caused by 根因链。
 */
import { cn } from "@matt-ui/utils";
import { AlertCircle, Check, ChevronDown, Copy, Terminal, Wrench } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  FrameworkFramesToggle,
  StackCauseFooter,
  StackCodeSnippet,
} from "./ai-stack-trace.snippet.js";
import type {
  AiStackCause,
  AiStackCommand,
  AiStackFrame,
  AiStackTraceProps,
} from "./ai-stack-trace.types.js";
import {
  STACK_DEFAULT_CAUSE,
  STACK_DEFAULT_COMMAND,
  STACK_DEFAULT_FRAMES,
  STACK_FOCUS_RING,
  aiStackTraceContainerVariants,
} from "./ai-stack-trace.variants.js";

function CommandExitBadge({ exitCode }: { exitCode?: number }) {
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
      exit {exitCode}
    </span>
  );
}

function CommandHeader({
  command,
  open,
  onToggle,
}: {
  command: AiStackCommand;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="mb-2.5 flex items-center justify-between gap-3 rounded-xl border border-solid border-border/80 bg-muted/40 px-3 py-2 text-xs dark:border-white/10 dark:bg-white/[0.03]">
      <div className="flex min-w-0 items-center gap-2 text-muted-foreground">
        <Terminal className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="shrink-0">已执行</span>
        <code className="truncate font-mono text-[11.5px] font-medium text-foreground/90">
          {command.command}
        </code>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <CommandExitBadge exitCode={command.exitCode} />
        {command.duration ? (
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {command.duration}
          </span>
        ) : null}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-label={open ? "折叠错误堆栈" : "展开错误堆栈"}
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
      </div>
    </div>
  );
}

function FrameRow({ frame }: { frame: AiStackFrame }) {
  return (
    <div className="space-y-1">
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
      {frame.snippet ? <StackCodeSnippet snippet={frame.snippet} /> : null}
    </div>
  );
}

function TraceCardHeader(p: {
  errorName: string;
  errorMessage: string;
  copied: boolean;
  onAskFix: () => void;
  onCopy: () => void;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-solid border-border/75 bg-rose-500/[0.04] px-4 py-3 dark:border-white/10 dark:bg-rose-500/[0.07]">
      <div className="min-w-0 space-y-1">
        <div className="flex items-center gap-2 text-xs">
          <AlertCircle className="size-4 shrink-0 text-destructive" aria-hidden="true" />
          <span className="rounded bg-rose-500/12 px-1.5 py-0.5 text-[10.5px] font-medium text-rose-700 dark:text-rose-300">
            失败
          </span>
          <span className="font-mono font-semibold text-foreground">{p.errorName}</span>
        </div>
        <p className="m-0 pl-6 text-[13.5px] font-medium text-foreground">{p.errorMessage}</p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={p.onAskFix}
          className={cn(
            "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90",
            STACK_FOCUS_RING,
          )}
        >
          <Wrench className="size-3" aria-hidden="true" />
          请求修复
        </button>
        <button
          type="button"
          onClick={p.onCopy}
          aria-label="复制错误堆栈"
          className={cn(
            "inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-solid border-border/80 bg-background text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground dark:border-white/12 dark:bg-white/[0.05]",
            STACK_FOCUS_RING,
          )}
        >
          {p.copied ? (
            <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Copy className="size-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}

function formatRawTrace(
  name: string,
  message: string,
  frames: AiStackFrame[],
  cause?: AiStackCause | null,
) {
  const causeLine = cause
    ? [`Caused by ${cause.name}${cause.code ? ` ${cause.code}` : ""}: ${cause.message}`]
    : [];
  return [
    `${name}: ${message}`,
    ...frames.map((f) => `  at ${f.fn ? `${f.fn} ` : ""}${f.location}`),
    ...causeLine,
  ].join("\n");
}

const resolveOptionalDefault = <T,>(
  provided: T | null | undefined,
  previewDefault: T,
  isPreview: boolean,
) => (provided !== undefined ? provided : isPreview ? previewDefault : null);

const resolveStackConfig = (props: AiStackTraceProps) => {
  const isPreview =
    props.errorName === undefined && props.errorMessage === undefined && props.frames === undefined;
  return {
    command: resolveOptionalDefault(props.command, STACK_DEFAULT_COMMAND, isPreview),
    errorName: props.errorName ?? "TypeError",
    errorMessage: props.errorMessage ?? "fetch failed",
    frames: props.frames ?? (isPreview ? STACK_DEFAULT_FRAMES : []),
    frameworkGroupLabel: props.frameworkGroupLabel ?? "next",
    cause: resolveOptionalDefault(props.cause, STACK_DEFAULT_CAUSE, isPreview),
    defaultOpen: props.defaultOpen ?? true,
    variant: props.variant ?? ("card" as const),
  };
};

const useCopyStatus = () => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );
  const trigger = () => {
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setCopied(false);
    }, 1600);
  };
  return { copied, trigger };
};

export function AiStackTrace(props: AiStackTraceProps) {
  const cfg = resolveStackConfig(props);
  const [open, setOpen] = useState(cfg.defaultOpen);
  const { copied, trigger } = useCopyStatus();
  const appFrames = cfg.frames.filter((f) => !f.framework);
  const fwFrames = cfg.frames.filter((f) => f.framework);
  const fwCount =
    props.frameworkFrameCount ?? (cfg.frames === STACK_DEFAULT_FRAMES ? 8 : fwFrames.length);

  const handleCopyTrace = () => {
    const text = formatRawTrace(cfg.errorName, cfg.errorMessage, cfg.frames, cfg.cause);
    props.onCopy?.(text);
    navigator.clipboard?.writeText(text).catch(() => undefined);
    trigger();
  };

  return (
    <div
      data-slot="ai-stack-trace"
      data-variant={cfg.variant}
      className={cn(aiStackTraceContainerVariants({ variant: cfg.variant }), props.className)}
    >
      {cfg.command ? (
        <CommandHeader command={cfg.command} open={open} onToggle={() => setOpen((v) => !v)} />
      ) : null}
      {open ? (
        <div className="overflow-hidden rounded-2xl border border-solid border-border/85 bg-card shadow-xs dark:border-white/10">
          <TraceCardHeader
            errorName={cfg.errorName}
            errorMessage={cfg.errorMessage}
            copied={copied}
            onAskFix={() => props.onAskFix?.({ name: cfg.errorName, message: cfg.errorMessage })}
            onCopy={handleCopyTrace}
          />
          <div className="space-y-2.5 px-4 py-3.5">
            {appFrames.map((frame) => (
              <FrameRow key={frame.id} frame={frame} />
            ))}
            <FrameworkFramesToggle
              frames={fwFrames}
              count={fwCount}
              label={cfg.frameworkGroupLabel}
            />
          </div>
          {cfg.cause ? <StackCauseFooter cause={cfg.cause} /> : null}
        </div>
      ) : null}
    </div>
  );
}
