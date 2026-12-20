// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AI 测试执行报告面板：数据由使用者提供（data，可经 adapter 从测试运行器输出转换），
 * 组件负责汇总比例条、筛选栏（受控 / 非受控）、文件级分组、断言 Diff 与加载 / 空 / 错误状态。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Check, ChevronDown, CircleDashed, Copy, X } from "lucide-react";
import { type ComponentProps, useEffect, useMemo, useRef, useState } from "react";

export const aiTestResultsContainerVariants = cva("w-full text-foreground", {
  variants: {
    variant: {
      card: "overflow-hidden rounded-2xl border border-solid border-border/85 bg-card shadow-[0_10px_34px_-18px_rgba(15,23,42,0.12)] dark:border-white/10 dark:shadow-[0_20px_48px_-18px_rgba(0,0,0,0.72)]",
      seamless: "bg-transparent p-0",
    },
  },
  defaultVariants: {
    variant: "card",
  },
});

export const TEST_RESULTS_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";
export type AiTestStatus = "passed" | "failed" | "skipped";

export type AiTestFilter = "all" | "failed" | "skipped" | "slow";

export type AiTestResultsVariant = "card" | "seamless";

export interface AiTestDiffLine {
  type: "context" | "expected" | "received";
  text: string;
}

export interface AiTestFailure {
  name: string;
  message: string;
  diff?: AiTestDiffLine[];
}

export interface AiTestCase {
  id: string;
  suite?: string;
  name: string;
  status: AiTestStatus;
  durationMs: number;
  failure?: AiTestFailure;
}

export interface AiTestFile {
  id: string;
  path: string;
  durationMs: number;
  /** 文件真实总用例数（可选，不传则按 cases.length 计算） */
  totalCount?: number;
  cases: AiTestCase[];
}

export interface AiTestRunSummary {
  passed: number;
  failed: number;
  skipped: number;
  /** 已格式化的总耗时 */
  duration: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从测试运行器输出转换 */
export interface AiTestResultsData {
  /** 按测试文件分组的用例 */
  files: AiTestFile[];
  /** 汇总计数；省略时从 files 聚合 */
  summary?: AiTestRunSummary;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiTestResultsLabels extends DataStateLabels {
  /** 筛选组的无障碍名称 */
  filterGroup: string;
  filterAll: string;
  filterFailed: string;
  filterSkipped: string;
  filterSlow: string;
  /** 复制按钮的无障碍名称 */
  copyReport: string;
  copy: string;
  copied: string;
  /** 顶栏汇总行，也是复制到剪贴板的文本 */
  summaryLine: (summary: AiTestRunSummary) => string;
  /** 文件头部失败计数 */
  failedCount: (count: number) => string;
  /** 文件头部用例数与耗时 */
  fileMeta: (total: number, duration: string) => string;
  /** 跳过用例代替耗时显示的文字 */
  skipped: string;
  expandCase: (name: string) => string;
  collapseCase: (name: string) => string;
  expected: string;
  received: string;
}

export interface AiTestResultsBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onCopy">, DataStatusProps {
  /** 判定为“慢速”用例的阈值（毫秒），默认 200 */
  slowThresholdMs?: number;
  /** 受控的筛选条件 */
  filter?: AiTestFilter;
  /** 非受控的初始筛选条件，默认 "all" */
  defaultFilter?: AiTestFilter;
  /** 切换筛选条件时触发 */
  onFilterChange?: (filter: AiTestFilter) => void;
  /** 受控的面板展开状态 */
  open?: boolean;
  /** 非受控的初始展开状态，默认 true */
  defaultOpen?: boolean;
  /** 展开或折叠面板时触发 */
  onOpenChange?: (open: boolean) => void;
  /** 容器视觉风格：标准卡片（card）或无框画布（seamless） */
  variant?: AiTestResultsVariant;
  /** 覆盖耗时格式化（聚合总耗时、文件与用例耗时） */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiTestResultsLabels>;
  /** 复制测试报告摘要时触发，参数为汇总行文本 */
  onCopy?: (summaryText: string) => void;
}

export type AiTestResultsProps<TSource = AiTestResultsData> = AiTestResultsBaseProps &
  DataSourceProps<AiTestResultsData, TSource>;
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

function FilterToolbar(p: {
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

function TestFailurePanel({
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

function TestCaseRow({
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

function TestFilesBody({ files, filter, slowThresholdMs, ...ctx }: TestFilesBodyProps) {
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
function ResultStatusCircle({ failed, lg = false }: { failed: boolean; lg?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full",
        lg ? "size-4.5" : "size-4",
        failed ? "bg-destructive/12 text-destructive" : "bg-success/12 text-success",
      )}
    >
      {failed ? (
        <X className={cn("stroke-[2.5]", lg ? "size-3" : "size-2.5")} />
      ) : (
        <Check className={cn("stroke-[2.5]", lg ? "size-3" : "size-2.5")} />
      )}
    </span>
  );
}

function RatioBar({ summary }: { summary: AiTestRunSummary }) {
  const total = Math.max(1, summary.passed + summary.failed + summary.skipped);
  return (
    <div
      aria-hidden="true"
      data-slot="ai-test-results-ratio"
      className="flex h-1 w-full overflow-hidden rounded-full bg-muted"
    >
      <span style={{ width: `${(summary.passed / total) * 100}%` }} className="bg-success/85" />
      <span style={{ width: `${(summary.failed / total) * 100}%` }} className="bg-destructive/90" />
      <span
        style={{ width: `${(summary.skipped / total) * 100}%` }}
        className="bg-muted-foreground/35"
      />
    </div>
  );
}

function ResultsHeader({
  summary,
  summaryLine,
  open,
  cardMode,
  onToggle,
}: {
  summary: AiTestRunSummary;
  summaryLine: string;
  open: boolean;
  cardMode: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      data-slot="ai-test-results-header"
      className={cn(
        "flex flex-col gap-2.5",
        cardMode && open && "border-b border-solid border-border/75",
        cardMode ? "bg-muted/25 px-4 py-3" : "pb-3",
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={cn(
          "flex w-full cursor-pointer items-center justify-between gap-3 rounded-md border-0 bg-transparent p-0 text-left",
          TEST_RESULTS_FOCUS_RING,
        )}
      >
        <div className="flex items-center gap-2 text-xs">
          <ResultStatusCircle failed={summary.failed > 0} lg />
          <span className="font-medium text-foreground">{summaryLine}</span>
        </div>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-4 text-muted-foreground transition-transform duration-(--ui-duration-normal)",
            open && "rotate-180",
          )}
        />
      </button>
      <RatioBar summary={summary} />
    </div>
  );
}
export const DEFAULT_AI_TEST_RESULTS_LABELS: AiTestResultsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无测试结果",
  filterGroup: "测试结果筛选",
  filterAll: "全部",
  filterFailed: "失败",
  filterSkipped: "跳过",
  filterSlow: "慢速",
  copyReport: "复制测试报告",
  copy: "复制摘要",
  copied: "已复制",
  summaryLine: (s) => `${s.passed} 通过，${s.failed} 失败，${s.skipped} 跳过 · ${s.duration}`,
  failedCount: (count) => `${count} 失败`,
  fileMeta: (total, duration) => `${total} 用例 · ${duration}`,
  skipped: "跳过",
  expandCase: (name) => `展开用例 ${name}`,
  collapseCase: (name) => `收起用例 ${name}`,
  expected: "- Expected",
  received: "+ Received",
};

/** 默认耗时格式：不足 1 秒显示毫秒，否则保留一位小数的秒 */
export const formatTestDuration = (ms: number): string =>
  ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${ms}ms`;

function computeSummary(
  files: AiTestFile[],
  formatDuration: (ms: number) => string,
): AiTestRunSummary {
  const summary = { passed: 0, failed: 0, skipped: 0 };
  let totalMs = 0;
  for (const file of files) {
    totalMs += file.durationMs;
    for (const item of file.cases) summary[item.status] += 1;
  }
  return { ...summary, duration: formatDuration(totalMs) };
}

function matchesFilter(item: AiTestCase, filter: AiTestFilter, slowThresholdMs: number): boolean {
  if (filter === "all") return true;
  if (filter === "failed") return item.status === "failed";
  if (filter === "skipped") return item.status === "skipped";
  return item.durationMs >= slowThresholdMs;
}

function buildMetrics(
  files: AiTestFile[],
  summary: AiTestRunSummary,
  slowThresholdMs: number,
): Record<AiTestFilter, number> {
  return {
    all: summary.passed + summary.failed + summary.skipped,
    failed: summary.failed,
    skipped: summary.skipped,
    slow: files.reduce(
      (acc, file) => acc + file.cases.filter((c) => c.durationMs >= slowThresholdMs).length,
      0,
    ),
  };
}
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: AiTestResultsProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    slowThresholdMs: _slowThresholdMs,
    filter: _filter,
    defaultFilter: _defaultFilter,
    onFilterChange: _onFilterChange,
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    variant: _variant,
    formatDuration: _formatDuration,
    labels: _labels,
    onCopy: _onCopy,
    className: _className,
    ...rest
  } = props;
  return rest;
}

/** 受控 / 非受控二合一状态 */
function useControlled<T>(value: T | undefined, defaultValue: T, onChange?: (next: T) => void) {
  const [inner, setInner] = useState(defaultValue);
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [value ?? inner, set] as const;
}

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

interface ReportProps {
  props: AiTestResultsBaseProps;
  data: AiTestResultsData;
  labels: AiTestResultsLabels;
  formatDuration: (ms: number) => string;
  cardMode: boolean;
}

function useTestReportState({
  props,
  data,
  labels,
  formatDuration,
}: Omit<ReportProps, "cardMode">) {
  const slowThresholdMs = props.slowThresholdMs ?? 200;
  const [open, setOpen] = useControlled(props.open, props.defaultOpen ?? true, props.onOpenChange);
  const [filter, setFilter] = useControlled<AiTestFilter>(
    props.filter,
    props.defaultFilter ?? "all",
    props.onFilterChange,
  );
  const { copied, markCopied } = useTimedCopied();
  const summary = useMemo(
    () => data.summary ?? computeSummary(data.files, formatDuration),
    [data, formatDuration],
  );
  const counts = useMemo(
    () => buildMetrics(data.files, summary, slowThresholdMs),
    [data.files, summary, slowThresholdMs],
  );
  const summaryLine = labels.summaryLine(summary);
  const handleCopy = () => {
    props.onCopy?.(summaryLine);
    navigator.clipboard?.writeText(summaryLine).catch(() => undefined);
    markCopied();
  };
  return {
    slowThresholdMs,
    open,
    setOpen,
    filter,
    setFilter,
    copied,
    summary,
    counts,
    summaryLine,
    handleCopy,
  };
}

function TestReport({ props, data, labels, formatDuration, cardMode }: ReportProps) {
  const s = useTestReportState({ props, data, labels, formatDuration });

  return (
    <>
      <ResultsHeader
        summary={s.summary}
        summaryLine={s.summaryLine}
        open={s.open}
        cardMode={cardMode}
        onToggle={() => s.setOpen(!s.open)}
      />
      {s.open ? (
        <div data-slot="ai-test-results-body" className={cardMode ? "p-3.5" : "pt-1"}>
          <FilterToolbar
            filter={s.filter}
            counts={s.counts}
            copied={s.copied}
            labels={labels}
            onSelect={s.setFilter}
            onCopy={s.handleCopy}
          />
          <TestFilesBody
            files={data.files}
            filter={s.filter}
            slowThresholdMs={s.slowThresholdMs}
            labels={labels}
            formatDuration={formatDuration}
          />
        </div>
      ) : null}
    </>
  );
}

export function AiTestResults<TSource = AiTestResultsData>(props: AiTestResultsProps<TSource>) {
  const data = useAdaptedData(props);
  const status: DataStatus = resolveDataStatus(props.status, !data || data.files.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_TEST_RESULTS_LABELS, ...props.labels }),
    [props.labels],
  );
  const variant = props.variant ?? "card";
  const formatDuration = props.formatDuration ?? formatTestDuration;

  return (
    <div
      data-slot="ai-test-results"
      data-variant={variant}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(aiTestResultsContainerVariants({ variant }), props.className)}
      {...nativeDivProps(props)}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        {data && (
          <TestReport
            props={props}
            data={data}
            labels={labels}
            formatDuration={formatDuration}
            cardMode={variant === "card"}
          />
        )}
      </DataState>
    </div>
  );
}
