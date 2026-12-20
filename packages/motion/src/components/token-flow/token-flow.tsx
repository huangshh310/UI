"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useId, useMemo, useState } from "react";
import { FlowColumnsGrid, FlowHeader } from "./token-flow.layout.js";
import {
  aggregateFlowData,
  DEFAULT_TOKEN_FLOW_LABELS,
  defaultFormatFlowValue,
  formatDeltaBadge,
} from "./token-flow.model.js";
import { FlowNodeDetail } from "./token-flow.parts.js";
import type {
  TokenFlowBaseProps,
  TokenFlowData,
  TokenFlowLabels,
  TokenFlowProps,
  TokenFlowUnit,
  TokenLink,
} from "./token-flow.types.js";
import { tflRoot } from "./token-flow.variants.js";

function stripFlowProps<TSource>(raw: TokenFlowProps<TSource>) {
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
    unit: _unit,
    defaultUnit: _defaultUnit,
    onUnitChange: _onUnitChange,
    selectedNodeId: _selectedNodeId,
    defaultSelectedNodeId: _defaultSelectedNodeId,
    onSelectedNodeIdChange: _onSelectedNodeIdChange,
    streaming: _streaming,
    surface: _surface,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = raw;
  return rest;
}

function collectConnected(selectedId: string | null, links: readonly TokenLink[]) {
  const set = new Set<string>();
  if (!selectedId) return set;
  set.add(selectedId);
  for (const l of links) {
    if (l.from === selectedId) set.add(l.to);
    if (l.to === selectedId) set.add(l.from);
  }
  return set;
}

function isTokenFlowEmpty(data: TokenFlowData | undefined): boolean {
  if (!data) return true;
  return data.sources.length === 0 && data.models.length === 0 && data.outcomes.length === 0;
}

function useTokenFlowModel(data: TokenFlowData | undefined, selectedId: string | null) {
  const aggregated = useMemo(
    () =>
      data ? aggregateFlowData(data.sources, data.models, data.outcomes, data.links) : undefined,
    [data],
  );
  const allNodes = useMemo(
    () =>
      aggregated
        ? [...aggregated.sourceNodes, ...aggregated.modelNodes, ...aggregated.outcomeNodes]
        : [],
    [aggregated],
  );
  const nameMap = useMemo(() => new Map(allNodes.map((n) => [n.id, n.label])), [allNodes]);
  const colorMap = useMemo(() => new Map(allNodes.map((n) => [n.id, n.color])), [allNodes]);
  const connectedIds = useMemo(
    () => collectConnected(selectedId, data?.links ?? []),
    [selectedId, data?.links],
  );
  const selectedNode = allNodes.find((n) => n.id === selectedId) ?? null;
  return { aggregated, nameMap, colorMap, connectedIds, selectedNode };
}

function useFlowControls(raw: TokenFlowBaseProps) {
  const [internalUnit, setInternalUnit] = useState<TokenFlowUnit>(raw.defaultUnit ?? "tokens");
  const [internalSelected, setInternalSelected] = useState<string | null>(
    raw.defaultSelectedNodeId ?? null,
  );
  const unit = raw.unit ?? internalUnit;
  const selectedId = raw.selectedNodeId !== undefined ? raw.selectedNodeId : internalSelected;

  const setUnit = (next: TokenFlowUnit) => {
    if (raw.unit === undefined) setInternalUnit(next);
    raw.onUnitChange?.(next);
  };
  const setSelectedId = (next: string | null) => {
    if (raw.selectedNodeId === undefined) setInternalSelected(next);
    raw.onSelectedNodeIdChange?.(next);
  };
  return { unit, setUnit, selectedId, setSelectedId };
}

function buildHeaderSummary(
  status: string,
  aggregated: ReturnType<typeof aggregateFlowData> | undefined,
  unit: TokenFlowUnit,
  labels: TokenFlowLabels,
  previous: TokenFlowData["previous"],
) {
  if (status !== "success" || !aggregated) return null;
  return {
    totalTokens: aggregated.totalTokens,
    totalCost: aggregated.totalCost,
    deltaBadge: formatDeltaBadge(
      unit,
      aggregated.totalTokens,
      aggregated.totalCost,
      labels,
      previous,
    ),
  };
}

function TokenFlowContent(p: {
  adapted: TokenFlowData;
  model: ReturnType<typeof useTokenFlowModel>;
  classic: boolean;
  unit: TokenFlowUnit;
  selectedId: string | null;
  streaming: boolean;
  reduced: boolean;
  formatValue: (value: number, unit: TokenFlowUnit) => string;
  labels: TokenFlowLabels;
  onSelect: (id: string | null) => void;
}) {
  if (!p.model.aggregated) return null;
  return (
    <>
      <FlowColumnsGrid
        classic={p.classic}
        colorMap={p.model.colorMap}
        connectedIds={p.model.connectedIds}
        data={p.model.aggregated}
        formatValue={p.formatValue}
        labels={p.labels}
        links={p.adapted.links}
        onToggle={(id) => p.onSelect(p.selectedId === id ? null : id)}
        reduced={p.reduced}
        selectedId={p.selectedId}
        streaming={p.streaming}
        unit={p.unit}
      />
      {p.model.selectedNode && (
        <FlowNodeDetail
          formatValue={p.formatValue}
          labels={p.labels}
          links={p.adapted.links}
          nameMap={p.model.nameMap}
          node={p.model.selectedNode}
          onClose={() => p.onSelect(null)}
        />
      )}
    </>
  );
}

function TokenFlowDataRegion(p: {
  raw: TokenFlowBaseProps;
  adapted: TokenFlowData | undefined;
  status: ReturnType<typeof resolveDataStatus>;
  model: ReturnType<typeof useTokenFlowModel>;
  classic: boolean;
  unit: TokenFlowUnit;
  selectedId: string | null;
  reduced: boolean;
  formatValue: (value: number, unit: TokenFlowUnit) => string;
  labels: TokenFlowLabels;
  onSelect: (id: string | null) => void;
}) {
  return (
    <DataState
      status={p.status}
      error={p.raw.error}
      onRetry={p.raw.onRetry}
      loadingState={p.raw.loadingState}
      emptyState={p.raw.emptyState}
      errorState={p.raw.errorState}
      labels={p.labels}
      skeletonRows={4}
    >
      {p.adapted && (
        <TokenFlowContent
          adapted={p.adapted}
          model={p.model}
          classic={p.classic}
          unit={p.unit}
          selectedId={p.selectedId}
          streaming={Boolean(p.raw.streaming)}
          reduced={p.reduced}
          formatValue={p.formatValue}
          labels={p.labels}
          onSelect={p.onSelect}
        />
      )}
    </DataState>
  );
}

export function TokenFlow<TSource = TokenFlowData>(raw: TokenFlowProps<TSource>) {
  const adapted = useAdaptedData(raw);
  const status = resolveDataStatus(raw.status, isTokenFlowEmpty(adapted));
  const titleId = useId();
  const reduced = Boolean(useReducedMotion());
  const labels = useMemo(() => ({ ...DEFAULT_TOKEN_FLOW_LABELS, ...raw.labels }), [raw.labels]);
  const formatValue = raw.formatValue ?? defaultFormatFlowValue;
  const { unit, setUnit, selectedId, setSelectedId } = useFlowControls(raw);
  const surface = raw.surface ?? "clean";
  const classic = surface === "classic";
  const model = useTokenFlowModel(adapted, selectedId);
  const summary = buildHeaderSummary(status, model.aggregated, unit, labels, adapted?.previous);

  return (
    <article
      {...stripFlowProps(raw)}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="token-flow"
      data-surface={surface}
      data-status={status}
      className={cn(tflRoot, raw.className)}
    >
      <FlowHeader
        titleId={titleId}
        classic={classic}
        summary={summary}
        formatValue={formatValue}
        labels={labels}
        onUnitChange={setUnit}
        title={raw.title ?? labels.defaultTitle}
        unit={unit}
      />
      <TokenFlowDataRegion
        raw={raw}
        adapted={adapted}
        status={status}
        model={model}
        classic={classic}
        unit={unit}
        selectedId={selectedId}
        reduced={reduced}
        formatValue={formatValue}
        labels={labels}
        onSelect={setSelectedId}
      />
    </article>
  );
}
