"use client";

import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { type ReactNode, useId, useMemo, useRef, useState } from "react";
import { ToolCallsDrawer } from "./tool-access-map.drawer.js";
import { HubConnectorLines } from "./tool-access-map.lines.js";
import {
  countAgentCalls,
  DEFAULT_TOOL_ACCESS_MAP_LABELS,
  defaultFormatDuration,
} from "./tool-access-map.model.js";
import { AgentTabs, CenterAgentCard, ToolNodeButton } from "./tool-access-map.parts.js";
import type {
  AccessTool,
  AgentToolAccess,
  MapAgent,
  ToolAccessMapBaseProps,
  ToolAccessMapData,
  ToolAccessMapLabels,
  ToolAccessMapProps,
} from "./tool-access-map.types.js";
import { tamFrame, tamRoot } from "./tool-access-map.variants.js";

function stripAccessProps<TSource>(raw: ToolAccessMapProps<TSource>) {
  const {
    data: _d,
    adapter: _ad,
    status: _st,
    error: _er,
    onRetry: _ory,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    agent: _ag,
    defaultAgent: _da,
    onAgentChange: _oa,
    openTool: _ot,
    defaultOpenTool: _dot,
    onOpenToolChange: _oot,
    onReplay: _or,
    formatValue: _fv,
    labels: _lb,
    title: _ti,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function ToolColumn(p: {
  tools: readonly AccessTool[];
  accessMap: Map<string, AgentToolAccess>;
  labels: ToolAccessMapLabels;
  formatValue: (ms: number) => string;
  onOpenTool: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {p.tools.map((tool) => (
        <ToolNodeButton
          key={tool.id}
          tool={tool}
          access={p.accessMap.get(tool.id)}
          formatValue={p.formatValue}
          labels={p.labels}
          onOpen={() => p.onOpenTool(tool.id)}
        />
      ))}
    </div>
  );
}

function AccessMapGrid(props: {
  tools: readonly AccessTool[];
  agent: MapAgent;
  accessMap: Map<string, AgentToolAccess>;
  labels: ToolAccessMapLabels;
  formatValue: (ms: number) => string;
  onOpenTool: (id: string) => void;
}) {
  const gridRef = useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());
  const half = Math.ceil(props.tools.length / 2);
  const allowedIds = useMemo(() => new Set(props.accessMap.keys()), [props.accessMap]);
  return (
    <div
      ref={gridRef}
      data-slot="tool-access-map-grid"
      className="relative grid grid-cols-1 gap-3 @min-[36rem]/tam:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)] @min-[36rem]/tam:items-center @min-[36rem]/tam:gap-10"
    >
      <HubConnectorLines
        agentId={props.agent.id}
        allowedIds={allowedIds}
        gridRef={gridRef}
        reduced={reduced}
      />
      <ToolColumn {...props} tools={props.tools.slice(0, half)} />
      <CenterAgentCard agent={props.agent} labels={props.labels} />
      <ToolColumn {...props} tools={props.tools.slice(half)} />
    </div>
  );
}

function AccessMapHeader({
  titleId,
  title,
  summary,
}: {
  titleId: string;
  title: ReactNode;
  summary: string | null;
}) {
  return (
    <div
      data-slot="tool-access-map-header"
      className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1"
    >
      <span id={titleId} className="text-sm font-semibold text-card-foreground">
        {title}
      </span>
      {summary && <span className="text-xs text-muted-foreground tabular-nums">{summary}</span>}
    </div>
  );
}

function useAccessSelection(raw: ToolAccessMapBaseProps, agents: readonly MapAgent[]) {
  const [internalAgent, setInternalAgent] = useState(() => raw.defaultAgent ?? agents[0]?.id ?? "");
  const [internalToolId, setInternalToolId] = useState<string | null>(
    () => raw.defaultOpenTool ?? null,
  );
  const activeAgent = agents.find((a) => a.id === (raw.agent ?? internalAgent)) ?? agents[0];
  const openToolId = raw.openTool !== undefined ? raw.openTool : internalToolId;

  const setOpenTool = (toolId: string | null) => {
    if (raw.openTool === undefined) setInternalToolId(toolId);
    raw.onOpenToolChange?.(toolId);
  };

  const selectAgent = (id: string) => {
    if (raw.agent === undefined) setInternalAgent(id);
    setOpenTool(null);
    raw.onAgentChange?.(id);
  };

  return { activeAgent, openToolId, setOpenTool, selectAgent };
}

interface AccessMapContentProps {
  data: ToolAccessMapData;
  activeAgent: MapAgent;
  openToolId: string | null;
  labels: ToolAccessMapLabels;
  formatValue: (ms: number) => string;
  onSelectAgent: (id: string) => void;
  onOpenTool: (id: string | null) => void;
  onReplay?: ToolAccessMapBaseProps["onReplay"];
}

function AccessMapContent(p: AccessMapContentProps) {
  const accessMap = useMemo(
    () => new Map(p.activeAgent.tools.map((t) => [t.id, t])),
    [p.activeAgent],
  );
  const openedTool = p.openToolId
    ? (p.data.tools.find((t) => t.id === p.openToolId) ?? null)
    : null;
  const openedCalls = openedTool ? (accessMap.get(openedTool.id)?.calls ?? []) : [];

  return (
    <>
      <AgentTabs
        activeId={p.activeAgent.id}
        agents={p.data.agents}
        legendLabel={p.labels.selectAgent}
        onChange={p.onSelectAgent}
      />
      {openedTool ? (
        <ToolCallsDrawer
          agent={p.activeAgent}
          calls={openedCalls}
          formatValue={p.formatValue}
          labels={p.labels}
          onBack={() => p.onOpenTool(null)}
          onReplay={p.onReplay}
          tool={openedTool}
        />
      ) : (
        <AccessMapGrid
          accessMap={accessMap}
          agent={p.activeAgent}
          formatValue={p.formatValue}
          labels={p.labels}
          onOpenTool={p.onOpenTool}
          tools={p.data.tools}
        />
      )}
    </>
  );
}

function computeAccessSummary(
  status: DataStatus,
  data: ToolAccessMapData | undefined,
  activeAgent: MapAgent | undefined,
  labels: ToolAccessMapLabels,
): string | null {
  if (status !== "success" || !data || !activeAgent) return null;
  return labels.summary(activeAgent.tools.length, data.tools.length, countAgentCalls(activeAgent));
}

function AccessMapBody({
  raw,
  data,
  activeAgent,
  openToolId,
  status,
  labels,
  onSelectAgent,
  onOpenTool,
}: {
  raw: ToolAccessMapBaseProps;
  data: ToolAccessMapData | undefined;
  activeAgent: MapAgent | undefined;
  openToolId: string | null;
  status: DataStatus;
  labels: ToolAccessMapLabels;
  onSelectAgent: (id: string) => void;
  onOpenTool: (id: string | null) => void;
}) {
  return (
    <div
      data-slot="tool-access-map-body"
      className="flex flex-col gap-3 rounded-xl group-data-[surface=classic]/tam:bg-card group-data-[surface=classic]/tam:p-3 group-data-[surface=classic]/tam:ring-1 group-data-[surface=classic]/tam:ring-border/80"
    >
      <DataState
        status={status}
        error={raw.error}
        onRetry={raw.onRetry}
        loadingState={raw.loadingState}
        emptyState={raw.emptyState}
        errorState={raw.errorState}
        labels={labels}
        skeletonRows={3}
      >
        {data && activeAgent && (
          <AccessMapContent
            data={data}
            activeAgent={activeAgent}
            openToolId={openToolId}
            labels={labels}
            formatValue={raw.formatValue ?? defaultFormatDuration}
            onSelectAgent={onSelectAgent}
            onOpenTool={onOpenTool}
            onReplay={raw.onReplay}
          />
        )}
      </DataState>
    </div>
  );
}

export function ToolAccessMap<TSource = ToolAccessMapData>(raw: ToolAccessMapProps<TSource>) {
  const data = useAdaptedData(raw);
  const status = resolveDataStatus(raw.status, !data || data.agents.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_TOOL_ACCESS_MAP_LABELS, ...raw.labels }),
    [raw.labels],
  );
  const titleId = useId();
  const sel = useAccessSelection(raw, data?.agents ?? []);
  const summary = computeAccessSummary(status, data, sel.activeAgent, labels);

  return (
    <article
      {...stripAccessProps(raw)}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="tool-access-map"
      data-surface={raw.surface ?? "clean"}
      data-status={status}
      className={cn(tamRoot, raw.className)}
    >
      <div className={tamFrame}>
        <AccessMapHeader titleId={titleId} title={raw.title ?? labels.title} summary={summary} />
        <AccessMapBody
          raw={raw}
          data={data}
          activeAgent={sel.activeAgent}
          openToolId={sel.openToolId}
          status={status}
          labels={labels}
          onSelectAgent={sel.selectAgent}
          onOpenTool={sel.setOpenTool}
        />
      </div>
    </article>
  );
}
