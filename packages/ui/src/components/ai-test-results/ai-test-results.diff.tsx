"use client";

import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, CircleDashed, Copy, X } from "lucide-react";
import type {
  AiTestCase,
  AiTestDiffLine,
  AiTestFailure,
  AiTestFilter,
  AiTestStatus,
} from "./ai-test-results.types.js";
import { TEST_RESULTS_FOCUS_RING } from "./ai-test-results.variants.js";

const FILTER_META: Array<{ key: AiTestFilter; label: string }> = [
  { key: "all", label: "全部" },
  { key: "failed", label: "失败" },
  { key: "skipped", label: "跳过" },
  { key: "slow", label: "慢速" },
];

function CopyReportButton({ copied, onCopy }: { copied: boolean; onCopy: () => void }) {
  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label="复制测试报告"
      className={cn(
        "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-solid border-border/80 bg-background px-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground dark:border-white/10 dark:bg-white/[0.04]",
        TEST_RESULTS_FOCUS_RING,
      )}
    >
      {copied ? (
        <>
          <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
          <span className="text-emerald-700 dark:text-emerald-300">已复制</span>
        </>
      ) : (
        <>
          <Copy className="size-3" />
          <span>复制摘要</span>
        </>
      )}
    </button>
  );
}

export function FilterToolbar(p: {
  filter: AiTestFilter;
  counts: Record<AiTestFilter, number>;
  copied: boolean;
  onSelect: (next: AiTestFilter) => void;
  onCopy: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
      <fieldset
        aria-label="测试结果筛选"
        className="m-0 inline-flex flex-wrap items-center gap-0.5 rounded-full border border-solid border-border/80 bg-muted/65 p-0.5 dark:border-white/10 dark:bg-white/[0.04]"
      >
        {FILTER_META.map((opt) => (
          <button
            key={opt.key}
            type="button"
            aria-pressed={p.filter === opt.key}
            onClick={() => p.onSelect(opt.key)}
            className={cn(
              "inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-full border-0 px-2.5 text-xs transition-colors",
              TEST_RESULTS_FOCUS_RING,
              p.filter === opt.key
                ? "bg-card font-medium text-foreground shadow-xs dark:bg-white/14"
                : "bg-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            <span>{opt.label}</span>
            <span className="font-mono text-[10.5px] opacity-75 tabular-nums">
              {p.counts[opt.key]}
            </span>
          </button>
        ))}
      </fieldset>
      <CopyReportButton copied={p.copied} onCopy={p.onCopy} />
    </div>
  );
}

function DiffLineRow({ line }: { line: AiTestDiffLine }) {
  const prefix = line.type === "expected" ? "-" : line.type === "received" ? "+" : " ";
  return (
    <div
      className={cn(
        "flex items-start gap-2.5 px-3 py-0.5 font-mono text-[11.5px] leading-5",
        line.type === "expected" && "bg-emerald-500/12 text-emerald-950 dark:text-emerald-100",
        line.type === "received" && "bg-rose-500/12 text-rose-950 dark:text-rose-100",
        line.type === "context" && "text-foreground/85",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "w-3 shrink-0 text-center font-semibold select-none",
          line.type === "expected" && "text-emerald-700 dark:text-emerald-300",
          line.type === "received" && "text-rose-700 dark:text-rose-300",
          line.type === "context" && "text-muted-foreground/70",
        )}
      >
        {prefix}
      </span>
      <span className="min-w-0 break-all whitespace-pre-wrap">{line.text}</span>
    </div>
  );
}

export function TestFailurePanel({ failure }: { failure: AiTestFailure }) {
  return (
    <div className="mt-2 ml-6 overflow-hidden rounded-xl border border-solid border-rose-500/25 bg-muted/25 dark:border-rose-500/25 dark:bg-white/[0.02]">
      <div className="space-y-0.5 border-b border-solid border-border/70 bg-rose-500/[0.05] px-3 py-2 font-mono text-[11.5px] leading-relaxed dark:border-white/[0.08] dark:bg-rose-500/[0.08]">
        <p className="m-0 font-semibold text-rose-700 dark:text-rose-300">{failure.name}</p>
        <p className="m-0 text-foreground/90">{failure.message}</p>
      </div>
      {failure.diff && failure.diff.length > 0 ? (
        <div className="bg-background/90 dark:bg-black/25">
          <div className="flex items-center gap-3 border-b border-solid border-border/65 px-3 py-1.5 font-mono text-[10.5px] dark:border-white/[0.07]">
            <span className="rounded bg-emerald-500/12 px-1.5 py-0.5 font-medium text-emerald-800 dark:text-emerald-300">
              - Expected
            </span>
            <span className="rounded bg-rose-500/12 px-1.5 py-0.5 font-medium text-rose-800 dark:text-rose-300">
              + Received
            </span>
          </div>
          <div className="py-1.5">
            {failure.diff.map((line, index) => (
              <DiffLineRow key={`${line.type}-${index}`} line={line} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function TestStatusIcon({ status }: { status: AiTestStatus }) {
  if (status === "passed") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/18 dark:text-emerald-400"
      >
        <Check className="size-2.5 stroke-[2.5]" />
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-destructive/12 text-destructive"
      >
        <X className="size-2.5 stroke-[2.5]" />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className="inline-flex size-4 shrink-0 items-center justify-center">
      <CircleDashed className="size-3.5 text-muted-foreground" />
    </span>
  );
}

const TEST_NAME_TONE: Record<AiTestStatus, string> = {
  failed: "font-medium text-foreground",
  passed: "text-foreground/85",
  skipped: "text-muted-foreground",
};

export function TestCaseRow({
  item,
  expanded,
  onToggle,
}: {
  item: AiTestCase;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="py-1">
      <div className="flex items-center justify-between gap-3 rounded-lg px-2 py-1 text-xs transition-colors hover:bg-muted/45 dark:hover:bg-white/[0.03]">
        <div className="flex min-w-0 items-center gap-2">
          <TestStatusIcon status={item.status} />
          <span className={cn("truncate", TEST_NAME_TONE[item.status])}>{item.name}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
            {item.status === "skipped" ? "跳过" : `${item.durationMs}ms`}
          </span>
          {item.failure ? (
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={expanded}
              aria-label={`${expanded ? "收起" : "展开"}用例 ${item.name}`}
              className={cn(
                "inline-flex size-5 cursor-pointer items-center justify-center rounded border-0 bg-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
                TEST_RESULTS_FOCUS_RING,
              )}
            >
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "size-3.5 transition-transform duration-(--ui-duration-normal)",
                  expanded && "rotate-180",
                )}
              />
            </button>
          ) : null}
        </div>
      </div>
      {expanded && item.failure ? <TestFailurePanel failure={item.failure} /> : null}
    </div>
  );
}
