"use client";

/**
 * AI 测试执行报告面板：数据由使用者提供（data，可经 adapter 从测试运行器输出转换），
 * 组件负责汇总比例条、筛选栏（受控 / 非受控）、文件级分组、断言 Diff 与加载 / 空 / 错误状态。
 */
import { cn } from "@matt-ui/utils";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import { FilterToolbar } from "./ai-test-results.diff.js";
import { TestFilesBody } from "./ai-test-results.files.js";
import { ResultsHeader } from "./ai-test-results.header.js";
import {
  buildMetrics,
  computeSummary,
  DEFAULT_AI_TEST_RESULTS_LABELS,
  formatTestDuration,
} from "./ai-test-results.model.js";
import type {
  AiTestFilter,
  AiTestResultsBaseProps,
  AiTestResultsData,
  AiTestResultsLabels,
  AiTestResultsProps,
} from "./ai-test-results.types.js";
import { aiTestResultsContainerVariants } from "./ai-test-results.variants.js";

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
