"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { ContextMapFooter, ContextMapHeader } from "./context-map.parts.js";
import { ContextTreemap } from "./context-map.tiles.js";
import type { ContextMapData, ContextMapProps } from "./context-map.types.js";
import {
  DEFAULT_CONTEXT_MAP_LABELS,
  formatContextMapTokens,
  type ContextMapDisplay,
} from "./context-map.utils.js";
import { useContextMapState } from "./use-context-map.js";

const EMPTY_DATA: ContextMapData = { blocks: [], limit: 0 };

function nativeSectionProps<TSource>(props: ContextMapProps<TSource>) {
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
    modelIcon: _modelIcon,
    agentSelector: _agentSelector,
    view: _view,
    defaultView: _defaultView,
    onViewChange: _onViewChange,
    selectedId: _selectedId,
    defaultSelectedId: _defaultSelectedId,
    onSelectedIdChange: _onSelectedIdChange,
    onSelect: _onSelect,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useMapDisplay<TSource>(props: ContextMapProps<TSource>): ContextMapDisplay {
  const labels = useMemo(
    () => ({
      ...DEFAULT_CONTEXT_MAP_LABELS,
      ...props.labels,
      kinds: { ...DEFAULT_CONTEXT_MAP_LABELS.kinds, ...props.labels?.kinds },
    }),
    [props.labels],
  );
  return { labels, formatValue: props.formatValue ?? formatContextMapTokens };
}

function useMapDerived<TSource>(props: ContextMapProps<TSource>, display: ContextMapDisplay) {
  const adapted = useAdaptedData(props);
  const isEmpty = !adapted || (adapted.blocks.length === 0 && !adapted.compaction);
  const status = resolveDataStatus(props.status, isEmpty);
  const current = adapted ?? EMPTY_DATA;
  const state = useContextMapState({
    blocks: current.blocks,
    compaction: current.compaction,
    view: props.view,
    defaultView: props.defaultView ?? "after",
    onViewChange: props.onViewChange,
    selectedId: props.selectedId,
    defaultSelectedId: props.defaultSelectedId,
    onSelectedIdChange: props.onSelectedIdChange,
    onSelect: props.onSelect,
  });
  const title = props.title ?? display.labels.title;
  const ariaTitle = typeof title === "string" ? title : display.labels.title;
  return { status, settled: status === "success", current, state, title, ariaTitle };
}

const MapBody = ({
  derived: d,
  display,
}: {
  derived: ReturnType<typeof useMapDerived>;
  display: ContextMapDisplay;
}) => (
  <>
    <ContextTreemap
      blocks={d.state.activeBlocks}
      used={d.state.used}
      limit={d.current.limit}
      selectedId={d.state.selectedId}
      display={display}
      onSelect={d.state.selectBlock}
      compaction={d.state.activeView === "before" ? d.current.compaction : undefined}
    />
    {d.current.compaction !== undefined && (
      <ContextMapFooter compaction={d.current.compaction} saved={d.state.saved} display={display} />
    )}
  </>
);

export function ContextMap<TSource = ContextMapData>(props: ContextMapProps<TSource>) {
  const instance = useId();
  const display = useMapDisplay(props);
  const d = useMapDerived(props, display);

  return (
    <section
      aria-label={`${d.ariaTitle} ${instance}`}
      aria-busy={d.status === "loading" || undefined}
      data-slot="context-map"
      data-status={d.status}
      className={cn(
        "@container flex w-full min-w-0 flex-col font-sans text-foreground",
        props.className,
      )}
      {...nativeSectionProps(props)}
    >
      <ContextMapHeader
        title={d.title}
        model={props.model ?? d.current.model}
        modelIcon={props.modelIcon}
        agentSelector={props.agentSelector}
        limit={d.settled ? d.current.limit : undefined}
        used={d.settled ? d.state.used : undefined}
        view={d.settled && d.current.compaction ? d.state.activeView : undefined}
        display={display}
        onViewChange={d.state.changeView}
      />
      <DataState
        status={d.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={display.labels}
        skeletonRows={4}
        className="rounded-xl border border-solid border-border bg-card shadow-sm"
      >
        <MapBody derived={d} display={display} />
      </DataState>
    </section>
  );
}
