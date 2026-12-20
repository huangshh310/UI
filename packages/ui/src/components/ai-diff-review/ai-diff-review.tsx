"use client";

/**
 * AiDiffReview：智能代码与配置变更行级审阅卡片。
 * 数据由使用者提供（data，可经 adapter 转换），支持加载 / 空 / 错误状态、受控行级勾选与显式动作回调。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { DiffFooter, DiffHeader } from "./ai-diff-review.parts.js";
import type { AiDiffLine, AiDiffReviewData, AiDiffReviewProps } from "./ai-diff-review.types.js";
import {
  DEFAULT_AI_DIFF_REVIEW_LABELS,
  diffReviewShellVariants,
} from "./ai-diff-review.variants.js";
import { DiffViewport } from "./ai-diff-review.viewport.js";

const defaultFormatNumber = (value: number): string =>
  new Intl.NumberFormat(undefined).format(value);

function nativeDivProps<TSource>(props: AiDiffReviewProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    theme: _theme,
    compact: _compact,
    disabled: _disabled,
    applied: _applied,
    selectedIds: _selectedIds,
    defaultSelectedIds: _defaultSelectedIds,
    onSelectedIdsChange: _onSelectedIdsChange,
    onApply: _onApply,
    onRejectAll: _onRejectAll,
    onReset: _onReset,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface SelectionOptions {
  lines: readonly AiDiffLine[];
  disabled: boolean;
  selectedIds?: string[];
  defaultSelectedIds?: string[];
  onSelectedIdsChange?: (ids: string[]) => void;
  onApply?: (ids: string[]) => void;
  onRejectAll?: () => void;
}

function useDiffSelection({
  lines,
  disabled,
  selectedIds,
  defaultSelectedIds,
  onSelectedIdsChange,
  onApply,
  onRejectAll,
}: SelectionOptions) {
  const changeIds = useMemo(
    () => lines.filter((line) => line.type !== "context").map((line) => line.id),
    [lines],
  );
  const [innerDeselected, setInnerDeselected] = useState<string[]>(() =>
    defaultSelectedIds ? changeIds.filter((id) => !defaultSelectedIds.includes(id)) : [],
  );
  const isControlled = selectedIds !== undefined;
  const selected = isControlled
    ? changeIds.filter((id) => selectedIds.includes(id))
    : changeIds.filter((id) => !innerDeselected.includes(id));

  const commit = (nextSelected: string[]) => {
    if (!isControlled) setInnerDeselected(changeIds.filter((id) => !nextSelected.includes(id)));
    onSelectedIdsChange?.(nextSelected);
  };
  const toggleLine = (id: string) => {
    if (disabled) return;
    const next = selected.includes(id)
      ? selected.filter((item) => item !== id)
      : changeIds.filter((item) => selected.includes(item) || item === id);
    commit(next);
  };
  const toggleAll = () => {
    if (!disabled) commit(selected.length === changeIds.length ? [] : [...changeIds]);
  };
  const rejectAll = () => {
    if (disabled) return;
    commit([]);
    onRejectAll?.();
  };
  const apply = () => {
    if (!disabled && selected.length > 0) onApply?.(selected);
  };
  return { changeIds, selected, toggleLine, toggleAll, rejectAll, apply };
}

const countDiffLines = (lines?: readonly AiDiffLine[]) => ({
  adds: lines ? lines.filter((line) => line.type === "add").length : 0,
  removes: lines ? lines.filter((line) => line.type === "remove").length : 0,
});

const buildHeaderStats = (
  settled: AiDiffReviewData | undefined,
  counts: { adds: number; removes: number },
  selection: ReturnType<typeof useDiffSelection>,
  disabled: boolean,
) =>
  settled
    ? {
        ...counts,
        allSelected: selection.selected.length === selection.changeIds.length,
        disabled,
        onToggleAll: selection.toggleAll,
      }
    : undefined;

const resolveFileName = (
  settled: AiDiffReviewData | undefined,
  title: AiDiffReviewProps["title"],
  fallback: string,
) => settled?.fileName ?? title ?? fallback;

function useDiffReviewModel<TSource>(props: AiDiffReviewProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data?.lines.length);
  const settled = status === "success" ? data : undefined;
  const theme = props.theme ?? "adaptive";
  const disabled = Boolean(props.disabled);
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_DIFF_REVIEW_LABELS, ...props.labels }),
    [props.labels],
  );
  const lines = settled?.lines ?? [];
  const selection = useDiffSelection({
    lines,
    disabled,
    selectedIds: props.selectedIds,
    defaultSelectedIds: props.defaultSelectedIds,
    onSelectedIdsChange: props.onSelectedIdsChange,
    onApply: props.onApply,
    onRejectAll: props.onRejectAll,
  });
  const counts = useMemo(() => countDiffLines(settled?.lines), [settled?.lines]);
  return {
    status,
    settled,
    theme,
    obsidian: theme === "obsidian",
    disabled,
    applied: Boolean(props.applied),
    labels,
    formatValue: props.formatValue ?? defaultFormatNumber,
    selection,
    headerStats: buildHeaderStats(settled, counts, selection, disabled),
    fileName: resolveFileName(settled, props.title, labels.title),
  };
}

function DiffReviewBody({
  model,
  compact,
  onReset,
  hasReject,
  hasApply,
}: {
  model: ReturnType<typeof useDiffReviewModel>;
  compact: boolean;
  onReset?: () => void;
  hasReject: boolean;
  hasApply: boolean;
}) {
  if (!model.settled) return null;
  return (
    <>
      <DiffViewport
        lines={model.settled.lines}
        theme={model.theme}
        compact={compact}
        disabled={model.disabled}
        selected={model.selection.selected}
        formatValue={model.formatValue}
        labels={model.labels}
        onToggleLine={model.selection.toggleLine}
      />
      <DiffFooter
        applied={model.applied}
        selectedCount={model.selection.selected.length}
        totalCount={model.selection.changeIds.length}
        disabled={model.disabled}
        obsidian={model.obsidian}
        formatValue={model.formatValue}
        labels={model.labels}
        onReset={onReset}
        onRejectAll={hasReject ? model.selection.rejectAll : undefined}
        onApply={hasApply ? model.selection.apply : undefined}
      />
    </>
  );
}

export function AiDiffReview<TSource = AiDiffReviewData>(props: AiDiffReviewProps<TSource>) {
  const m = useDiffReviewModel(props);
  const titleId = useId();

  return (
    <div
      data-slot="ai-diff-review"
      data-theme={m.theme}
      data-status={m.status}
      aria-labelledby={titleId}
      aria-busy={m.status === "loading" || undefined}
      className={cn(diffReviewShellVariants({ theme: m.theme }), props.className)}
      {...nativeDivProps(props)}
    >
      <DiffHeader
        titleId={titleId}
        fileName={m.fileName}
        summary={m.settled?.summary}
        language={m.settled?.language}
        obsidian={m.obsidian}
        formatValue={m.formatValue}
        labels={m.labels}
        stats={m.headerStats}
      />
      <DataState
        status={m.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={m.labels}
      >
        <DiffReviewBody
          model={m}
          compact={Boolean(props.compact)}
          onReset={props.onReset}
          hasReject={Boolean(props.onRejectAll)}
          hasApply={Boolean(props.onApply)}
        />
      </DataState>
    </div>
  );
}
