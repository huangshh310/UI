"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useMemo, useRef } from "react";
import { DetailPane } from "./review-center.detail.js";
import { DEFAULT_REVIEW_CENTER_LABELS, formatWaitAge } from "./review-center.model.js";
import { ReviewHeader, ReviewQueue } from "./review-center.queue.js";
import { oldestInfo, useClock, useWorkspaceShortcuts } from "./review-center.shortcuts.js";
import { useReviewState, type ReviewState } from "./review-center.state.js";
import type {
  ReviewCenterBaseProps,
  ReviewCenterData,
  ReviewCenterLabels,
  ReviewCenterProps,
} from "./review-center.types.js";
import { rvcLayout, rvcRoot } from "./review-center.variants.js";

function nativeDivProps<TSource>(props: Omit<ReviewCenterProps<TSource>, "ref">) {
  const {
    data: _data,
    adapter: _adapter,
    items: _items,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    reviewed: _reviewed,
    total: _total,
    sla: _sla,
    now: _now,
    lowConfidence: _lowConfidence,
    reasons: _reasons,
    order: _order,
    filter: _filter,
    defaultFilter: _defaultFilter,
    selectedId: _selectedId,
    defaultSelectedId: _defaultSelectedId,
    search: _search,
    defaultSearch: _defaultSearch,
    searchable: _searchable,
    surface: _surface,
    formatDate: _formatDate,
    labels: _labels,
    onFilterChange: _onFilterChange,
    onSelectedIdChange: _onSelectedIdChange,
    onSearchChange: _onSearchChange,
    onDecide: _onDecide,
    onUndo: _onUndo,
    onSkip: _onSkip,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface WorkspaceBodyProps {
  props: ReviewCenterBaseProps;
  state: ReviewState;
  now: number;
  sla: number;
  reasons: readonly string[];
  labels: ReviewCenterLabels;
  formatDate: (createdAt: number, now: number) => string;
}

function ReviewWorkspaceBody({
  props,
  state,
  status,
  now,
  sla,
  reasons,
  labels,
  formatDate,
}: WorkspaceBodyProps & { status: "loading" | "empty" | "error" | "success" }) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={5}
      className="min-h-64 p-6"
    >
      <div data-slot="review-center-layout" className={rvcLayout}>
        <ReviewQueue
          items={state.visible}
          selectedId={state.current?.id ?? null}
          skippedIds={state.skippedIds}
          filter={state.filter}
          counts={state.counts}
          searchable={Boolean(props.searchable)}
          search={state.search}
          now={now}
          sla={sla}
          labels={labels}
          formatDate={formatDate}
          onFilterChange={state.setFilter}
          onSearchChange={state.setSearch}
          onSelect={state.select}
        />
        <DetailPane
          state={state}
          reasons={reasons}
          labels={labels}
          canDecide={Boolean(props.onDecide)}
          canSkip={Boolean(props.onSkip)}
        />
      </div>
    </DataState>
  );
}

function useReviewView<TSource>(props: ReviewCenterProps<TSource>) {
  const { ref, ...restProps } = props;
  const adapted = useAdaptedData(restProps);
  const items = adapted ?? restProps.items ?? [];
  const status = resolveDataStatus(restProps.status, items.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_REVIEW_CENTER_LABELS, ...restProps.labels }),
    [restProps.labels],
  );
  const formatDate = useMemo(
    () =>
      restProps.formatDate ??
      ((createdAt: number, nowMs: number) => formatWaitAge(createdAt, nowMs, labels.justNow)),
    [restProps.formatDate, labels.justNow],
  );
  const state = useReviewState(items, restProps, ref);
  const now = useClock(restProps.now);
  const sla = restProps.sla ?? 1_800_000;
  const reasons = restProps.reasons ?? labels.defaultReasons;
  const oldest = oldestInfo(state.pending, now, sla, formatDate);
  return { restProps, status, labels, formatDate, state, now, sla, reasons, oldest };
}

export function ReviewCenter<TSource = ReviewCenterData>(props: ReviewCenterProps<TSource>) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const v = useReviewView(props);
  useWorkspaceShortcuts(rootRef, v.state, v.reasons, Boolean(v.restProps.onDecide));

  return (
    <div
      {...nativeDivProps(v.restProps)}
      ref={rootRef}
      aria-busy={v.status === "loading" || undefined}
      data-slot="review-center"
      data-surface={v.restProps.surface ?? "clean"}
      data-status={v.status}
      className={cn(rvcRoot, v.restProps.className)}
    >
      <ReviewHeader
        title={v.restProps.title ?? v.labels.title}
        reviewedCount={v.state.reviewedCount}
        totalCount={v.state.totalCount}
        oldestAge={v.oldest.age}
        oldestTone={v.oldest.tone}
        last={v.state.last}
        labels={v.labels}
        showProgress={v.status === "success"}
        onUndo={v.restProps.onUndo ? v.state.undo : undefined}
      />
      <ReviewWorkspaceBody
        props={v.restProps}
        state={v.state}
        status={v.status}
        now={v.now}
        sla={v.sla}
        reasons={v.reasons}
        labels={v.labels}
        formatDate={v.formatDate}
      />
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {v.state.last
          ? v.labels.announcedDecision(v.state.last.decision, v.state.pending.length)
          : ""}
      </output>
    </div>
  );
}
