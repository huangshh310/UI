"use client";

import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, Copy, FileCode2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AiStackCause, AiStackCodeSnippet, AiStackFrame } from "./ai-stack-trace.types.js";
import { STACK_FOCUS_RING } from "./ai-stack-trace.variants.js";

function SnippetCodeLine({ line }: { line: AiStackCodeSnippet["lines"][number] }) {
  return (
    <div
      className={cn(
        "relative flex items-start px-3 py-0.5",
        line.highlight
          ? "bg-rose-500/12 text-foreground dark:bg-rose-500/16"
          : "text-foreground/88",
      )}
    >
      {line.highlight ? (
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-0.5 bg-rose-500" />
      ) : null}
      <span
        className={cn(
          "mr-4 w-6 shrink-0 text-right tabular-nums select-none",
          line.highlight
            ? "font-semibold text-rose-700 dark:text-rose-300"
            : "text-muted-foreground/70",
        )}
      >
        {line.lineNumber}
      </span>
      <span className="min-w-0 break-all whitespace-pre-wrap">{line.content || " "}</span>
    </div>
  );
}

export function StackCodeSnippet({ snippet }: { snippet: AiStackCodeSnippet }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );
  const handleCopySnippet = () => {
    const code = snippet.lines.map((l) => l.content).join("\n");
    navigator.clipboard?.writeText(code).catch(() => undefined);
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setCopied(false);
    }, 1600);
  };

  return (
    <div className="my-2 overflow-hidden rounded-xl border border-solid border-border/85 bg-muted/20 dark:border-white/10 dark:bg-black/30">
      <div className="flex items-center justify-between gap-2 border-b border-solid border-border/70 bg-muted/45 px-3 py-1.5 dark:border-white/[0.08] dark:bg-white/[0.03]">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-foreground/80">
          <FileCode2 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          {snippet.file}
        </span>
        <button
          type="button"
          onClick={handleCopySnippet}
          aria-label={`复制 ${snippet.file} 代码片段`}
          className={cn(
            "inline-flex size-6 cursor-pointer items-center justify-center rounded border-0 bg-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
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
      <div className="py-1.5 font-mono text-[11.5px] leading-5">
        {snippet.lines.map((line) => (
          <SnippetCodeLine key={line.lineNumber} line={line} />
        ))}
      </div>
    </div>
  );
}

export function FrameworkFramesToggle({
  frames,
  count,
  label,
}: {
  frames: AiStackFrame[];
  count: number;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  if (frames.length === 0) return null;

  return (
    <div className="pt-1">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={cn(
          "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-border/90 bg-muted/35 px-2.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground dark:border-white/14 dark:bg-white/[0.03]",
          STACK_FOCUS_RING,
        )}
      >
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-3.5 transition-transform duration-(--ui-duration-normal)",
            !open && "-rotate-90",
          )}
        />
        <span>{count} 个框架帧</span>
        <span className="rounded bg-background/90 px-1.5 py-0.5 text-[10px] text-foreground/75 dark:bg-white/10">
          {label}
        </span>
      </button>

      {open ? (
        <div className="mt-2 ml-2.5 space-y-1 border-l border-solid border-border/75 pl-3 font-mono text-[11px] text-muted-foreground dark:border-white/10">
          {frames.map((frame) => (
            <div key={frame.id} className="truncate">
              {frame.fn ? <span className="mr-2 text-foreground/85">{frame.fn}</span> : null}
              <span>{frame.location}</span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function StackCauseFooter({ cause }: { cause: AiStackCause }) {
  return (
    <div className="border-t border-solid border-border/75 bg-amber-500/[0.04] px-4 py-3 font-mono text-xs dark:border-white/10 dark:bg-amber-500/[0.06]">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          Caused by
        </span>
        <span className="font-semibold text-foreground">{cause.name}</span>
        {cause.code ? (
          <span className="rounded-md border border-solid border-rose-500/30 bg-rose-500/10 px-1.5 py-0.5 text-[10.5px] font-semibold text-rose-700 dark:text-rose-300">
            {cause.code}
          </span>
        ) : null}
      </div>
      <p className="m-0 mt-1 text-[11.5px] text-muted-foreground">{cause.message}</p>
    </div>
  );
}
