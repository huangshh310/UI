"use client";

import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { CompactFooter, EntryList } from "./context-compaction.list.js";
import { CompactionHeading, CompactionMeter } from "./context-compaction.meter.js";
import type { ContextCompactionData, ContextCompactionProps } from "./context-compaction.types.js";
import {
  DEFAULT_CONTEXT_COMPACTION_LABELS,
  formatCompactionTokens,
  type CompactionView,
} from "./context-compaction.utils.js";
import { compactionMotion, compactionShell } from "./context-compaction.variants.js";
import { useContextCompaction } from "./use-context-compaction.js";

const EMPTY_DATA: ContextCompactionData = { entries: [], limit: 1 };

function nativeDivProps<TSource>(props: ContextCompactionProps<TSource>) {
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
    model: _model,
    threshold: _threshold,
    compactDisabled: _compactDisabled,
    rows: _rows,
    pinnedEntryId: _pinnedEntryId,
    defaultPinnedEntryId: _defaultPinnedEntryId,
    onPinnedEntryChange: _onPinnedEntryChange,
    onEntrySelect: _onEntrySelect,
    onCompact: _onCompact,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useCompactionView<TSource>(props: ContextCompactionProps<TSource>): CompactionView {
  const labels = useMemo(
    () => ({
      ...DEFAULT_CONTEXT_COMPACTION_LABELS,
      ...props.labels,
      kinds: { ...DEFAULT_CONTEXT_COMPACTION_LABELS.kinds, ...props.labels?.kinds },
      legend: { ...DEFAULT_CONTEXT_COMPACTION_LABELS.legend, ...props.labels?.legend },
    }),
    [props.labels],
  );
  return { labels, formatValue: props.formatValue ?? formatCompactionTokens };
}

function useCompactionDerived<TSource>(
  props: ContextCompactionProps<TSource>,
  view: CompactionView,
) {
  const adapted = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !adapted || adapted.entries.length === 0);
  const current = adapted ?? EMPTY_DATA;
  const busy = useMemo(() => new Set(current.compacting), [current.compacting]);
  const limit = Math.max(1, current.limit);
  const threshold = Math.max(0, Math.min(1, props.threshold ?? 0.8));
  const used = useMemo(
    () => current.entries.reduce((sum, entry) => sum + entry.tokens, 0),
    [current.entries],
  );
  const title = props.title ?? view.labels.title;
  const ariaTitle = typeof title === "string" ? title : view.labels.title;
  const state = useContextCompaction(current.entries, {
    pinnedEntryId: props.pinnedEntryId,
    defaultPinnedEntryId: props.defaultPinnedEntryId,
    onPinnedEntryChange: props.onPinnedEntryChange,
    onEntrySelect: props.onEntrySelect,
  });
  return {
    status,
    settled: status === "success",
    current,
    busy,
    limit,
    threshold,
    used,
    title,
    ariaTitle,
    state,
  };
}

const CompactionBody = ({
  derived: d,
  rows,
  view,
}: {
  derived: ReturnType<typeof useCompactionDerived>;
  rows: number;
  view: CompactionView;
}) => (
  <>
    <CompactionMeter
      entries={d.current.entries}
      limit={d.limit}
      threshold={d.threshold}
      busy={d.busy}
      state={d.state}
      view={view}
    />
    <EntryList
      entries={d.current.entries}
      state={d.state}
      view={view}
      busy={d.busy}
      ariaTitle={d.ariaTitle}
      rows={rows}
    />
  </>
);

export function ContextCompaction<TSource = ContextCompactionData>(
  props: ContextCompactionProps<TSource>,
) {
  const view = useCompactionView(props);
  const d = useCompactionDerived(props, view);

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={d.status === "loading" || undefined}
      data-slot="context-compaction"
      data-status={d.status}
      className={cn(compactionShell, props.className)}
    >
      <style>{compactionMotion}</style>
      <div className="px-4 pt-3.5 pb-1">
        <CompactionHeading
          title={d.title}
          model={props.model ?? d.current.model}
          busySize={d.settled ? d.busy.size : 0}
          share={d.settled ? d.used / d.limit : undefined}
          threshold={d.threshold}
          view={view}
        />
      </div>
      <DataState
        status={d.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={view.labels}
        skeletonRows={4}
      >
        <CompactionBody derived={d} rows={props.rows ?? 7} view={view} />
      </DataState>
      {props.onCompact && (
        <CompactFooter
          state={d.state}
          view={view}
          disabled={!d.settled || Boolean(props.compactDisabled) || d.busy.size > 0}
          onCompact={() => props.onCompact?.(d.current.entries)}
        />
      )}
    </div>
  );
}
