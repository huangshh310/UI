"use client";

/**
 * AI 测试执行报告面板：
 * 集成通过/失败/跳过比例条、内凹胶囊筛选栏、文件级卡片分组与高对比度断言 Diff。
 */
import { cn } from "@matt-ui/utils";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FilterToolbar, TestCaseRow } from "./ai-test-results.diff.js";
import { ResultStatusCircle, ResultsHeader } from "./ai-test-results.header.js";
import type {
  AiTestCase,
  AiTestFile,
  AiTestFilter,
  AiTestResultsProps,
  AiTestRunSummary,
} from "./ai-test-results.types.js";
import {
  TEST_RESULTS_DEFAULT_FILES,
  TEST_RESULTS_DEFAULT_SUMMARY,
  TEST_RESULTS_FOCUS_RING,
  aiTestResultsContainerVariants,
} from "./ai-test-results.variants.js";

function computeSummary(files: AiTestFile[]): AiTestRunSummary {
  let passed = 0;
  let failed = 0;
  let skipped = 0;
  let totalMs = 0;
  for (const file of files) {
    totalMs += file.durationMs;
    for (const c of file.cases) {
      if (c.status === "passed") passed += 1;
      else if (c.status === "failed") failed += 1;
      else skipped += 1;
    }
  }
  const duration = totalMs >= 1000 ? `${(totalMs / 1000).toFixed(1)}s` : `${totalMs}ms`;
  return { passed, failed, skipped, duration };
}

function matchesFilter(item: AiTestCase, filter: AiTestFilter, slowThresholdMs: number): boolean {
  if (filter === "all") return true;
  if (filter === "failed") return item.status === "failed";
  if (filter === "skipped") return item.status === "skipped";
  return item.durationMs >= slowThresholdMs;
}

function FileSuiteList({
  visibleCases,
  expandedCases,
  onToggleCase,
}: {
  visibleCases: AiTestCase[];
  expandedCases: Record<string, boolean>;
  onToggleCase: (id: string) => void;
}) {
  const suites = Array.from(new Set(visibleCases.map((c) => c.suite ?? "")));
  return (
    <div className="space-y-2 border-t border-solid border-border/70 px-2.5 py-2 dark:border-white/[0.08]">
      {suites.map((suite) => (
        <div key={suite || "default"} className="space-y-0.5">
          {suite ? (
            <p className="m-0 px-2 pt-1 font-mono text-[11px] font-medium text-muted-foreground">
              {suite}
            </p>
          ) : null}
          <div>
            {visibleCases
              .filter((c) => (c.suite ?? "") === suite)
              .map((c) => (
                <TestCaseRow
                  key={c.id}
                  item={c}
                  expanded={expandedCases[c.id] ?? c.status === "failed"}
                  onToggle={() => onToggleCase(c.id)}
                />
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

interface TestFileGroupProps {
  file: AiTestFile;
  visibleCases: AiTestCase[];
  open: boolean;
  expandedCases: Record<string, boolean>;
  onToggleFile: () => void;
  onToggleCase: (id: string) => void;
}

function TestFileGroup(p: TestFileGroupProps) {
  const failedCount = p.file.cases.filter((c) => c.status === "failed").length;
  const totalCount = p.file.totalCount ?? p.file.cases.length;

  return (
    <div className="overflow-hidden rounded-xl border border-solid border-border/80 bg-card dark:border-white/10">
      <button
        type="button"
        onClick={p.onToggleFile}
        aria-expanded={p.open}
        className={cn(
          "flex w-full cursor-pointer items-center justify-between gap-3 border-0 bg-muted/35 px-3 py-2 text-left transition-colors hover:bg-muted/60 dark:bg-white/[0.03] dark:hover:bg-white/[0.05]",
          TEST_RESULTS_FOCUS_RING,
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <ResultStatusCircle failed={failedCount > 0} />
          <span className="truncate font-mono text-xs font-medium text-foreground">
            {p.file.path}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-muted-foreground tabular-nums">
          {failedCount > 0 ? (
            <span className="rounded bg-rose-500/12 px-1.5 py-0.5 text-[10.5px] font-medium text-rose-700 dark:text-rose-300">
              {failedCount} 失败
            </span>
          ) : null}
          <span>
            {totalCount} 用例 · {p.file.durationMs}ms
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-3.5 transition-transform duration-(--ui-duration-normal)",
              p.open && "rotate-180",
            )}
          />
        </div>
      </button>
      {p.open ? (
        <FileSuiteList
          visibleCases={p.visibleCases}
          expandedCases={p.expandedCases}
          onToggleCase={p.onToggleCase}
        />
      ) : null}
    </div>
  );
}

function buildMetrics(
  files: AiTestFile[],
  custom: AiTestRunSummary | undefined,
  slowThresholdMs: number,
) {
  const summary =
    custom ??
    (files === TEST_RESULTS_DEFAULT_FILES ? TEST_RESULTS_DEFAULT_SUMMARY : computeSummary(files));
  const counts: Record<AiTestFilter, number> = {
    all: summary.passed + summary.failed + summary.skipped,
    failed: summary.failed,
    skipped: summary.skipped,
    slow: files.flatMap((f) => f.cases).filter((c) => c.durationMs >= slowThresholdMs).length,
  };
  const summaryLine = `${summary.passed} 通过，${summary.failed} 失败，${summary.skipped} 跳过 · ${summary.duration}`;
  return { summary, counts, summaryLine };
}

function TestFilesBody(p: { files: AiTestFile[]; filter: AiTestFilter; slowThresholdMs: number }) {
  const [closedFiles, setClosedFiles] = useState<Record<string, boolean>>({});
  const [expandedCases, setExpandedCases] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-2.5">
      {p.files.map((file) => {
        const visibleCases = file.cases.filter((c) =>
          matchesFilter(c, p.filter, p.slowThresholdMs),
        );
        if (visibleCases.length === 0) return null;
        return (
          <TestFileGroup
            key={file.id}
            file={file}
            visibleCases={visibleCases}
            open={!closedFiles[file.id]}
            expandedCases={expandedCases}
            onToggleFile={() => setClosedFiles((prev) => ({ ...prev, [file.id]: !prev[file.id] }))}
            onToggleCase={(id) =>
              setExpandedCases((prev) => ({ ...prev, [id]: !(prev[id] ?? true) }))
            }
          />
        );
      })}
    </div>
  );
}

const DEFAULT_RESULTS_CFG = {
  files: TEST_RESULTS_DEFAULT_FILES,
  slowThresholdMs: 200,
  defaultFilter: "all" as AiTestFilter,
  defaultOpen: true,
  variant: "card" as const,
};

const useTimedCopied = () => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );
  const markCopied = () => {
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setCopied(false);
    }, 1600);
  };
  return { copied, markCopied };
};

export function AiTestResults(props: AiTestResultsProps) {
  const cfg = { ...DEFAULT_RESULTS_CFG, ...props };
  const [open, setOpen] = useState(cfg.defaultOpen);
  const [filter, setFilter] = useState<AiTestFilter>(cfg.defaultFilter);
  const { copied, markCopied } = useTimedCopied();
  const { summary, counts, summaryLine } = buildMetrics(
    cfg.files,
    props.summary,
    cfg.slowThresholdMs,
  );
  const cardMode = cfg.variant === "card";

  const handleCopy = () => {
    props.onCopy?.(summaryLine);
    navigator.clipboard?.writeText(summaryLine).catch(() => undefined);
    markCopied();
  };

  return (
    <div
      data-slot="ai-test-results"
      data-variant={cfg.variant}
      className={cn(aiTestResultsContainerVariants({ variant: cfg.variant }), props.className)}
    >
      <ResultsHeader
        summary={summary}
        summaryLine={summaryLine}
        open={open}
        cardMode={cardMode}
        onToggle={() => setOpen((v) => !v)}
      />
      {open ? (
        <div className={cardMode ? "p-3.5" : "pt-1"}>
          <FilterToolbar
            filter={filter}
            counts={counts}
            copied={copied}
            onSelect={setFilter}
            onCopy={handleCopy}
          />
          <TestFilesBody files={cfg.files} filter={filter} slowThresholdMs={cfg.slowThresholdMs} />
        </div>
      ) : null}
    </div>
  );
}
