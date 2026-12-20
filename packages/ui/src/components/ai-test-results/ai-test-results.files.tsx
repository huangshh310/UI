"use client";

/**
 * AiTestResults 的文件分组与套件列表：文件与用例的折叠状态属于展示细节，保留在组件内部。
 */
import { cn } from "@matt-ui/utils";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { TestCaseRow } from "./ai-test-results.diff.js";
import { ResultStatusCircle } from "./ai-test-results.header.js";
import { matchesFilter } from "./ai-test-results.model.js";
import type {
  AiTestCase,
  AiTestFile,
  AiTestFilter,
  AiTestResultsLabels,
} from "./ai-test-results.types.js";
import { TEST_RESULTS_FOCUS_RING } from "./ai-test-results.variants.js";

interface RowContext {
  labels: AiTestResultsLabels;
  formatDuration: (ms: number) => string;
}

interface FileSuiteListProps extends RowContext {
  visibleCases: AiTestCase[];
  expandedCases: Record<string, boolean>;
  onToggleCase: (id: string) => void;
}

function FileSuiteList({ visibleCases, expandedCases, onToggleCase, ...ctx }: FileSuiteListProps) {
  const suites = Array.from(new Set(visibleCases.map((c) => c.suite ?? "")));
  return (
    <div className="space-y-2 border-t border-solid border-border/70 px-2.5 py-2">
      {suites.map((suite) => (
        <div key={suite || "default"} data-slot="ai-test-results-suite" className="space-y-0.5">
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
                  {...ctx}
                />
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

interface TestFileGroupProps extends Omit<FileSuiteListProps, "visibleCases"> {
  file: AiTestFile;
  visibleCases: AiTestCase[];
  open: boolean;
  onToggleFile: () => void;
}

function TestFileGroup({ file, open, onToggleFile, ...rest }: TestFileGroupProps) {
  const failedCount = file.cases.filter((c) => c.status === "failed").length;
  const totalCount = file.totalCount ?? file.cases.length;
  const { labels, formatDuration } = rest;

  return (
    <div
      data-slot="ai-test-results-file"
      className="overflow-hidden rounded-xl border border-solid border-border/80 bg-card"
    >
      <button
        type="button"
        onClick={onToggleFile}
        aria-expanded={open}
        className={cn(
          "flex w-full cursor-pointer items-center justify-between gap-3 border-0 bg-muted/35 px-3 py-2 text-left transition-colors hover:bg-muted/60",
          TEST_RESULTS_FOCUS_RING,
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <ResultStatusCircle failed={failedCount > 0} />
          <span className="truncate font-mono text-xs font-medium text-foreground">
            {file.path}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-muted-foreground tabular-nums">
          {failedCount > 0 ? (
            <span className="rounded bg-destructive/12 px-1.5 py-0.5 text-[10.5px] font-medium text-destructive">
              {labels.failedCount(failedCount)}
            </span>
          ) : null}
          <span>{labels.fileMeta(totalCount, formatDuration(file.durationMs))}</span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-3.5 transition-transform duration-(--ui-duration-normal)",
              open && "rotate-180",
            )}
          />
        </div>
      </button>
      {open ? <FileSuiteList {...rest} /> : null}
    </div>
  );
}

interface TestFilesBodyProps extends RowContext {
  files: AiTestFile[];
  filter: AiTestFilter;
  slowThresholdMs: number;
}

export function TestFilesBody({ files, filter, slowThresholdMs, ...ctx }: TestFilesBodyProps) {
  const [closedFiles, setClosedFiles] = useState<Record<string, boolean>>({});
  const [expandedCases, setExpandedCases] = useState<Record<string, boolean>>({});
  const toggleCase = (id: string) =>
    setExpandedCases((prev) => ({ ...prev, [id]: !(prev[id] ?? true) }));

  return (
    <div data-slot="ai-test-results-files" className="space-y-2.5">
      {files.map((file) => {
        const visibleCases = file.cases.filter((c) => matchesFilter(c, filter, slowThresholdMs));
        if (visibleCases.length === 0) return null;
        return (
          <TestFileGroup
            key={file.id}
            file={file}
            visibleCases={visibleCases}
            open={!closedFiles[file.id]}
            expandedCases={expandedCases}
            onToggleFile={() => setClosedFiles((prev) => ({ ...prev, [file.id]: !prev[file.id] }))}
            onToggleCase={toggleCase}
            {...ctx}
          />
        );
      })}
    </div>
  );
}
