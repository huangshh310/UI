"use client";

import { cn } from "@matt-ui/utils";
import { EyeOff, GitFork, Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import type { TreeSummary } from "./root-cause-tree.model.js";
import type { RootCauseTreeLabels, RootCauseTreeProps } from "./root-cause-tree.types.js";
import { rctFilterBtn, rctHeader } from "./root-cause-tree.variants.js";

function HeaderControls(props: {
  summary: TreeSummary | null;
  hideRuledOut: boolean;
  labels: RootCauseTreeLabels;
  onToggleHide: () => void;
}) {
  const { summary, labels } = props;
  if (!summary) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {summary.checkingCount > 0 && (
        <span className="inline-flex h-5 items-center gap-1 rounded-full bg-trail/12 px-2 text-[11px] font-medium text-trail-strong">
          <Loader2
            size={10}
            aria-hidden="true"
            className="animate-spin motion-reduce:animate-none"
          />
          {labels.checking}
        </span>
      )}
      {summary.ruledOutCount > 0 && (
        <button
          type="button"
          aria-pressed={props.hideRuledOut}
          onClick={props.onToggleHide}
          className={cn(
            rctFilterBtn,
            props.hideRuledOut && "bg-trail/14 text-trail-strong ring-1 ring-trail/35",
          )}
        >
          <EyeOff size={11} aria-hidden="true" />
          <span className="hidden @min-[30rem]/rct:inline">{labels.hideRuledOut}</span>
          <span className="@min-[30rem]/rct:hidden">{labels.filter}</span>
        </button>
      )}
      <span className="text-xs text-muted-foreground">
        <span className="hidden @min-[30rem]/rct:inline">
          {labels.summaryDesktop(summary.totalHypotheses, summary.ruledOutCount)}
        </span>
        <span className="@min-[30rem]/rct:hidden">
          {labels.summaryCompact(summary.totalHypotheses, summary.ruledOutCount)}
        </span>
      </span>
    </div>
  );
}

export function TreeHeader(props: {
  title: ReactNode;
  summary: TreeSummary | null;
  hideRuledOut: boolean;
  labels: RootCauseTreeLabels;
  onToggleHide: () => void;
}) {
  return (
    <div data-slot="root-cause-tree-header" className={rctHeader}>
      <div className="flex min-w-0 items-center gap-2">
        <GitFork size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />
        <span className="truncate text-[0.875rem] leading-5 font-semibold text-card-foreground">
          {props.title}
        </span>
      </div>
      <HeaderControls
        summary={props.summary}
        hideRuledOut={props.hideRuledOut}
        labels={props.labels}
        onToggleHide={props.onToggleHide}
      />
    </div>
  );
}

export function stripRootCauseProps<TSource>(raw: Omit<RootCauseTreeProps<TSource>, "ref">) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _t,
    surface: _s,
    selectedId: _sid,
    defaultSelectedId: _dsid,
    onSelectedIdChange: _osid,
    hideRuledOut: _hro,
    defaultHideRuledOut: _dhro,
    onHideRuledOutChange: _ohro,
    formatTime: _ft,
    labels: _labels,
    onAction: _oa,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}
