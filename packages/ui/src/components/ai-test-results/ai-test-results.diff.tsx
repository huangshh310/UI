"use client";

/**
 * AiTestResults 的筛选工具栏、用例行与失败断言 Diff。
 */
import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, CircleDashed, Copy, X } from "lucide-react";
import type {
  AiTestCase,
  AiTestDiffLine,
  AiTestFailure,
  AiTestFilter,
  AiTestResultsLabels,
  AiTestStatus,
} from "./ai-test-results.types.js";
import { TEST_RESULTS_FOCUS_RING } from "./ai-test-results.variants.js";

const FILTER_KEYS: Array<{
  key: AiTestFilter;
  label: "filterAll" | "filterFailed" | "filterSkipped" | "filterSlow";
}> = [
  { key: "all", label: "filterAll" },
  { key: "failed", label: "filterFailed" },
  { key: "skipped", label: "filterSkipped" },
  { key: "slow", label: "filterSlow" },
];

function CopyReportButton({
  copied,
  labels,
  onCopy,
}: {
  copied: boolean;
  labels: AiTestResultsLabels;
  onCopy: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={labels.copyReport}
      data-slot="ai-test-results-copy"
      className={cn(
        "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-solid border-border/80 bg-background px-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground",
        TEST_RESULTS_FOCUS_RING,
      )}
    >
      {copied ? (
        <>
          <Check className="size-3 text-success" />
          <span className="text-success">{labels.copied}</span>
        </>
      ) : (
        <>
          <Copy className="size-3" />
          <span>{labels.copy}</span>
        </>
      )}
    </button>
  );
}

export function FilterToolbar(p: {
  filter: AiTestFilter;
  counts: Record<AiTestFilter, number>;
  copied: boolean;
  labels: AiTestResultsLabels;
  onSelect: (next: AiTestFilter) => void;
  onCopy: () => void;
}) {
  return (
    <div
      data-slot="ai-test-results-toolbar"
      className="flex flex-wrap items-center justify-between gap-2 pb-3"
    >
      <fieldset
        aria-label={p.labels.filterGroup}
        className="m-0 inline-flex flex-wrap items-center gap-0.5 rounded-full border border-solid border-border/80 bg-muted/65 p-0.5"
      >
        {FILTER_KEYS.map((opt) => (
          <button
            key={opt.key}
            type="button"
            aria-pressed={p.filter === opt.key}
            onClick={() => p.onSelect(opt.key)}
            className={cn(
              "inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-full border-0 px-2.5 text-xs transition-colors",
              TEST_RESULTS_FOCUS_RING,
              p.filter === opt.key
                ? "bg-card font-medium text-foreground shadow-xs"
                : "bg-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            <span>{p.labels[opt.label]}</span>
            <span className="font-mono text-[10.5px] opacity-75 tabular-nums">
              {p.counts[opt.key]}
            </span>
          </button>
        ))}
      </fieldset>
      <CopyReportButton copied={p.copied} labels={p.labels} onCopy={p.onCopy} />
    </div>
  );
}

const DIFF_PREFIX: Record<AiTestDiffLine["type"], string> = {
  expected: "-",
  received: "+",
  context: " ",
};

const DIFF_ROW_TONE: Record<AiTestDiffLine["type"], string> = {
  expected: "bg-success/12 text-foreground",
  received: "bg-destructive/12 text-foreground",
  context: "text-foreground/85",
};

const DIFF_PREFIX_TONE: Record<AiTestDiffLine["type"], string> = {
  expected: "text-success",
  received: "text-destructive",
  context: "text-muted-foreground/70",
};

function DiffLineRow({ line }: { line: AiTestDiffLine }) {
  return (
    <div
      className={cn(
        "flex items-start gap-2.5 px-3 py-0.5 font-mono text-[11.5px] leading-5",
        DIFF_ROW_TONE[line.type],
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "w-3 shrink-0 text-center font-semibold select-none",
          DIFF_PREFIX_TONE[line.type],
        )}
      >
        {DIFF_PREFIX[line.type]}
      </span>
      <span className="min-w-0 break-all whitespace-pre-wrap">{line.text}</span>
    </div>
  );
}

function DiffBlock({ diff, labels }: { diff: AiTestDiffLine[]; labels: AiTestResultsLabels }) {
  return (
    <div className="bg-background/90">
      <div className="flex items-center gap-3 border-b border-solid border-border/65 px-3 py-1.5 font-mono text-[10.5px]">
        <span className="rounded bg-success/12 px-1.5 py-0.5 font-medium text-success">
          {labels.expected}
        </span>
        <span className="rounded bg-destructive/12 px-1.5 py-0.5 font-medium text-destructive">
          {labels.received}
        </span>
      </div>
      <div className="py-1.5">
        {diff.map((line, index) => (
          <DiffLineRow key={`${line.type}-${index}`} line={line} />
        ))}
      </div>
    </div>
  );
}

export function TestFailurePanel({
  failure,
  labels,
}: {
  failure: AiTestFailure;
  labels: AiTestResultsLabels;
}) {
  return (
    <div
      data-slot="ai-test-results-failure"
      className="mt-2 ml-6 overflow-hidden rounded-xl border border-solid border-destructive/25 bg-muted/25"
    >
      <div className="space-y-0.5 border-b border-solid border-border/70 bg-destructive/[0.05] px-3 py-2 font-mono text-[11.5px] leading-relaxed">
        <p className="m-0 font-semibold text-destructive">{failure.name}</p>
        <p className="m-0 text-foreground/90">{failure.message}</p>
      </div>
      {failure.diff && failure.diff.length > 0 ? (
        <DiffBlock diff={failure.diff} labels={labels} />
      ) : null}
    </div>
  );
}

function TestStatusIcon({ status }: { status: AiTestStatus }) {
  if (status === "skipped") {
    return (
      <span aria-hidden="true" className="inline-flex size-4 shrink-0 items-center justify-center">
        <CircleDashed className="size-3.5 text-muted-foreground" />
      </span>
    );
  }
  const failed = status === "failed";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-4 shrink-0 items-center justify-center rounded-full",
        failed ? "bg-destructive/12 text-destructive" : "bg-success/12 text-success",
      )}
    >
      {failed ? (
        <X className="size-2.5 stroke-[2.5]" />
      ) : (
        <Check className="size-2.5 stroke-[2.5]" />
      )}
    </span>
  );
}

const TEST_NAME_TONE: Record<AiTestStatus, string> = {
  failed: "font-medium text-foreground",
  passed: "text-foreground/85",
  skipped: "text-muted-foreground",
};

function CaseToggleButton({
  name,
  expanded,
  labels,
  onToggle,
}: {
  name: string;
  expanded: boolean;
  labels: AiTestResultsLabels;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={expanded}
      aria-label={expanded ? labels.collapseCase(name) : labels.expandCase(name)}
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
  );
}

export function TestCaseRow({
  item,
  expanded,
  labels,
  formatDuration,
  onToggle,
}: {
  item: AiTestCase;
  expanded: boolean;
  labels: AiTestResultsLabels;
  formatDuration: (ms: number) => string;
  onToggle: () => void;
}) {
  return (
    <div data-slot="ai-test-results-case" className="py-1">
      <div className="flex items-center justify-between gap-3 rounded-lg px-2 py-1 text-xs transition-colors hover:bg-muted/45">
        <div className="flex min-w-0 items-center gap-2">
          <TestStatusIcon status={item.status} />
          <span className={cn("truncate", TEST_NAME_TONE[item.status])}>{item.name}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
            {item.status === "skipped" ? labels.skipped : formatDuration(item.durationMs)}
          </span>
          {item.failure ? (
            <CaseToggleButton
              name={item.name}
              expanded={expanded}
              labels={labels}
              onToggle={onToggle}
            />
          ) : null}
        </div>
      </div>
      {expanded && item.failure ? (
        <TestFailurePanel failure={item.failure} labels={labels} />
      ) : null}
    </div>
  );
}
