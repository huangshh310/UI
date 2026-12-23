"use client";

/**
 * AiChatAgentsScreen 右侧点阵画布多智能体编排树看板子部件。
 */
import { cn } from "@matt-ui/utils";
import { AlertTriangle, FileText, Maximize2, Minus, Plus, RotateCcw } from "lucide-react";
import { useState } from "react";
import { getAgentStatusLabel, type AgentsBoardSummary } from "./ai-chat-agents-screen.a-model.js";
import { AgentTreeColumnCard, OrchestratorRootCard } from "./ai-chat-agents-screen.b-canvas.js";
import type {
  AgentBlockerPrompt,
  AgentRunRow,
  AgentStatusFilter,
  AgentTaskNode,
  AiChatAgentsScreenLabels,
} from "./ai-chat-agents-screen.types.js";
import {
  agentsCanvasControlButtonClass,
  agentsCanvasDotBgClass,
  agentsFilterButtonClass,
  agentStatusBadgeVariants,
} from "./ai-chat-agents-screen.variants.js";

const FILTER_OPTIONS: readonly AgentStatusFilter[] = ["all", "blocked", "running", "done"];

const filterOptionLabel = (filter: AgentStatusFilter, labels: AiChatAgentsScreenLabels): string =>
  filter === "all" ? labels.filterAll : getAgentStatusLabel(filter, labels);

export interface AgentsBoardHeaderProps {
  title: string;
  subtitle?: string;
  runId?: string;
  summary: AgentsBoardSummary;
  statusFilter: AgentStatusFilter;
  labels: AiChatAgentsScreenLabels;
  formatValue: (v: number) => string;
  onStatusFilterChange: (filter: AgentStatusFilter) => void;
}

export const AgentsBoardHeader = (p: AgentsBoardHeaderProps) => (
  <header
    data-slot="agents-screen-header"
    className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-card/90 px-4 backdrop-blur-xs"
  >
    <div className="flex min-w-0 items-center gap-2">
      <FileText aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
      <h2 className="m-0 truncate text-[12.5px] font-medium text-foreground">{p.title}</h2>
      {p.runId && (
        <span className="hidden rounded bg-secondary/80 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground @[640px]:inline">
          {p.runId}
        </span>
      )}
    </div>
    <div className="flex shrink-0 items-center gap-1.5">
      <span className="rounded-full bg-secondary px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground tabular-nums">
        {p.labels.progressPrefix} {p.formatValue(p.summary.doneNodes)}/
        {p.formatValue(p.summary.totalNodes)}
      </span>
      {p.summary.pendingBlockers > 0 && (
        <span
          data-slot="agents-blocked-counter"
          className="inline-flex items-center gap-1 rounded-full bg-warning/16 px-2 py-0.5 text-[10.5px] font-medium text-warning tabular-nums"
        >
          <AlertTriangle aria-hidden="true" className="size-3" />
          {p.formatValue(p.summary.pendingBlockers)} {p.labels.blockedBadgeSuffix}
        </span>
      )}
      <fieldset className="m-0 hidden items-center gap-0.5 rounded-lg border-0 bg-secondary/80 p-0.5 @[560px]:inline-flex">
        <legend className="sr-only">{p.labels.filterGroupLabel}</legend>
        {FILTER_OPTIONS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={p.statusFilter === item}
            onClick={() => p.onStatusFilterChange(item)}
            className={agentsFilterButtonClass}
          >
            {filterOptionLabel(item, p.labels)}
          </button>
        ))}
      </fieldset>
    </div>
  </header>
);

const clampZoom = (next: number) => Math.min(1.15, Math.max(0.8, Number(next.toFixed(2))));

const SelectedNodePill = (p: {
  selectedInfo: { agent: AgentRunRow; node: AgentTaskNode };
  labels: AiChatAgentsScreenLabels;
}) => (
  <div
    data-slot="agent-node-detail"
    className="pointer-events-auto flex max-w-[360px] items-center gap-2 rounded-xl bg-card/95 px-3 py-1.5 text-[11px] shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_rgba(0,0,0,0.05)] backdrop-blur-xs"
  >
    <span className="truncate font-medium text-foreground">
      {p.selectedInfo.agent.name} · {p.selectedInfo.node.label}
    </span>
    <span className={agentStatusBadgeVariants({ status: p.selectedInfo.node.status })}>
      {getAgentStatusLabel(p.selectedInfo.node.status, p.labels)}
    </span>
  </div>
);

const CanvasZoomToolbar = (p: {
  zoom: number;
  selectedInfo: { agent: AgentRunRow; node: AgentTaskNode } | null;
  labels: AiChatAgentsScreenLabels;
  onZoomChange: (next: number) => void;
}) => (
  <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
    <div
      role="toolbar"
      aria-label="画布缩放控制"
      className="pointer-events-auto inline-flex items-center gap-0.5 rounded-xl bg-card p-1 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_rgba(0,0,0,0.06)]"
    >
      <button
        type="button"
        aria-label="缩小画布"
        onClick={() => p.onZoomChange(clampZoom(p.zoom - 0.1))}
        className={agentsCanvasControlButtonClass}
      >
        <Minus aria-hidden="true" className="size-3.5" />
      </button>
      <button
        type="button"
        aria-label="放大画布"
        onClick={() => p.onZoomChange(clampZoom(p.zoom + 0.1))}
        className={agentsCanvasControlButtonClass}
      >
        <Plus aria-hidden="true" className="size-3.5" />
      </button>
      <button
        type="button"
        aria-label="适应视图"
        onClick={() => p.onZoomChange(0.95)}
        className={agentsCanvasControlButtonClass}
      >
        <Maximize2 aria-hidden="true" className="size-3" />
      </button>
      <button
        type="button"
        aria-label="重置视图"
        onClick={() => p.onZoomChange(1)}
        className={agentsCanvasControlButtonClass}
      >
        <RotateCcw aria-hidden="true" className="size-3" />
      </button>
    </div>
    {p.selectedInfo && <SelectedNodePill selectedInfo={p.selectedInfo} labels={p.labels} />}
  </div>
);

export interface AgentsMatrixBoardProps {
  uid: string;
  title: string;
  subtitle?: string;
  runId?: string;
  summary: AgentsBoardSummary;
  statusFilter: AgentStatusFilter;
  agents: readonly AgentRunRow[];
  blockers: readonly AgentBlockerPrompt[];
  selectedNodeId: string;
  selectedInfo: { agent: AgentRunRow; node: AgentTaskNode } | null;
  labels: AiChatAgentsScreenLabels;
  formatValue: (v: number) => string;
  onStatusFilterChange: (filter: AgentStatusFilter) => void;
  onSelectNode: (agent: AgentRunRow, node: AgentTaskNode) => void;
  onFocusBlocker: (blockerId: string) => void;
}

const AgentTreeBranches = ({ p }: { p: AgentsMatrixBoardProps }) => {
  if (p.agents.length === 0) return null;
  return (
    <>
      <div className="h-5 border-l border-border" aria-hidden="true" />
      <div className="relative flex items-start gap-3">
        {p.agents.length > 1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-[96px] left-[96px] h-px bg-border"
          />
        )}
        {p.agents.map((agent, index) => (
          <AgentTreeColumnCard
            key={agent.id}
            agent={agent}
            index={index}
            selectedNodeId={p.selectedNodeId}
            pendingBlocker={p.blockers.find((b) => b.agentId === agent.id && !b.resolvedReply)}
            labels={p.labels}
            formatValue={p.formatValue}
            onSelectNode={p.onSelectNode}
            onFocusBlocker={p.onFocusBlocker}
          />
        ))}
      </div>
    </>
  );
};

export const AgentsMatrixBoard = (p: AgentsMatrixBoardProps) => {
  const [zoom, setZoom] = useState(0.95);
  return (
    <section
      aria-label={`${p.labels.matrixPaneRegion} (${p.uid})`}
      data-slot="agents-matrix-board"
      className={cn("relative flex min-h-0 flex-col bg-background/55", agentsCanvasDotBgClass)}
    >
      <AgentsBoardHeader
        title={p.title}
        subtitle={p.subtitle}
        runId={p.runId}
        summary={p.summary}
        statusFilter={p.statusFilter}
        labels={p.labels}
        formatValue={p.formatValue}
        onStatusFilterChange={p.onStatusFilterChange}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="min-h-0 flex-1 overflow-auto px-5 py-6 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <div
          className="mx-auto flex w-fit origin-top flex-col items-center transition-transform duration-(--ui-duration-fast)"
          style={{ transform: `scale(${zoom})` }}
        >
          <OrchestratorRootCard
            agentCount={p.agents.length}
            summary={p.summary}
            labels={p.labels}
            formatValue={p.formatValue}
          />
          <AgentTreeBranches p={p} />
        </div>
      </div>
      <CanvasZoomToolbar
        zoom={zoom}
        selectedInfo={p.selectedInfo}
        labels={p.labels}
        onZoomChange={setZoom}
      />
    </section>
  );
};
