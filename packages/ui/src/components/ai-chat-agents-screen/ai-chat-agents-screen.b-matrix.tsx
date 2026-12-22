"use client";

/**
 * AiChatAgentsScreen 右侧多智能体点阵进度看板子部件。
 */
import { AlertTriangle, CheckCircle2, Cpu } from "lucide-react";
import { getAgentStatusLabel, type AgentsBoardSummary } from "./ai-chat-agents-screen.a-model.js";
import type {
  AgentRunRow,
  AgentStatusFilter,
  AgentTaskNode,
  AiChatAgentsScreenLabels,
} from "./ai-chat-agents-screen.types.js";
import {
  agentDotNodeVariants,
  agentsFilterButtonClass,
  agentsScrollAreaClass,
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
    className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3"
  >
    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <h2 className="truncate text-sm font-semibold text-foreground">{p.title}</h2>
        {p.runId && (
          <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
            {p.runId}
          </span>
        )}
      </div>
      {p.subtitle && <p className="mt-0.5 truncate text-xs text-muted-foreground">{p.subtitle}</p>}
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-foreground tabular-nums">
        {p.labels.progressPrefix} {p.formatValue(p.summary.doneNodes)}/
        {p.formatValue(p.summary.totalNodes)}
      </span>
      {p.summary.pendingBlockers > 0 && (
        <span
          data-slot="agents-blocked-counter"
          className="inline-flex items-center gap-1 rounded-full bg-warning/14 px-2.5 py-0.5 text-[11px] font-medium text-warning tabular-nums"
        >
          <AlertTriangle aria-hidden="true" className="size-3" />
          {p.formatValue(p.summary.pendingBlockers)} {p.labels.blockedBadgeSuffix}
        </span>
      )}
      <fieldset className="m-0 inline-flex items-center gap-0.5 rounded-lg border-0 bg-secondary p-0.5">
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

const AgentsMatrixLegend = ({ labels }: { labels: AiChatAgentsScreenLabels }) => (
  <div className="flex flex-wrap items-center gap-4 border-b border-border bg-background px-4 py-2 text-[11px] text-muted-foreground">
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-success" />
      {labels.statusDone}
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-primary" />
      {labels.statusRunning}
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-warning" />
      {labels.statusBlocked}
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className="size-2.5 rounded-[3px] border border-border shadow-xs bg-muted"
      />
      {labels.statusPending}
    </span>
  </div>
);

interface AgentRowCardProps {
  agent: AgentRunRow;
  selectedNodeId: string;
  labels: AiChatAgentsScreenLabels;
  formatValue: (v: number) => string;
  onSelectNode: (agent: AgentRunRow, node: AgentTaskNode) => void;
}

const AgentRowHeader = ({
  agent,
  doneCount,
  blockedNode,
  labels,
  formatValue,
  onSelectNode,
}: {
  agent: AgentRunRow;
  doneCount: number;
  blockedNode?: AgentTaskNode;
  labels: AiChatAgentsScreenLabels;
  formatValue: (v: number) => string;
  onSelectNode: (agent: AgentRunRow, node: AgentTaskNode) => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div className="flex min-w-0 items-center gap-2">
      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground">
        <Cpu aria-hidden="true" className="size-3.5" />
      </span>
      <div className="min-w-0">
        <div className="truncate text-xs font-semibold text-foreground">{agent.name}</div>
        <div className="truncate text-[11px] text-muted-foreground">{agent.role}</div>
      </div>
    </div>
    <div className="flex items-center gap-2">
      <span className="text-[11px] text-muted-foreground tabular-nums">
        {formatValue(doneCount)}/{formatValue(agent.nodes.length)}
      </span>
      <span className={agentStatusBadgeVariants({ status: agent.status })}>
        {getAgentStatusLabel(agent.status, labels)}
      </span>
      {blockedNode && (
        <button
          type="button"
          onClick={() => onSelectNode(agent, blockedNode)}
          className="box-border cursor-pointer appearance-none rounded-md border border-warning bg-warning/14 px-2 py-0.5 text-[11px] font-medium text-warning transition-colors duration-(--ui-duration-fast) outline-none hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          {labels.locateBlockerAction}
        </button>
      )}
    </div>
  </div>
);

const AgentDotGrid = ({
  agent,
  selectedNodeId,
  labels,
  onSelectNode,
}: Omit<AgentRowCardProps, "formatValue">) => (
  <div className="flex flex-wrap items-center gap-2" data-slot="agent-dot-grid">
    {agent.nodes.map((node) => {
      const selected = node.id === selectedNodeId;
      return (
        <button
          key={node.id}
          type="button"
          data-node-status={node.status}
          aria-pressed={selected}
          aria-label={`${agent.name} · ${node.label} (${getAgentStatusLabel(node.status, labels)})`}
          onClick={() => onSelectNode(agent, node)}
          className={agentDotNodeVariants({ status: node.status, selected })}
        />
      );
    })}
  </div>
);

const AgentDotRowCard = ({
  agent,
  selectedNodeId,
  labels,
  formatValue,
  onSelectNode,
}: AgentRowCardProps) => {
  const doneCount = agent.nodes.filter((n) => n.status === "done").length;
  const blockedNode = agent.nodes.find((n) => n.status === "blocked");

  return (
    <div
      data-slot="agent-matrix-row"
      data-agent-status={agent.status}
      className="flex flex-col gap-2.5 rounded-xl border border-border bg-card p-3"
    >
      <AgentRowHeader
        agent={agent}
        doneCount={doneCount}
        blockedNode={blockedNode}
        labels={labels}
        formatValue={formatValue}
        onSelectNode={onSelectNode}
      />
      <AgentDotGrid
        agent={agent}
        selectedNodeId={selectedNodeId}
        labels={labels}
        onSelectNode={onSelectNode}
      />
    </div>
  );
};

interface DetailBarProps {
  selectedInfo: { agent: AgentRunRow; node: AgentTaskNode } | null;
  labels: AiChatAgentsScreenLabels;
  onFocusBlocker: (blockerId: string) => void;
}

const AgentSelectedDetailBar = ({ selectedInfo, labels, onFocusBlocker }: DetailBarProps) => (
  <div
    data-slot="agent-node-detail"
    className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-card px-4 py-2.5 text-xs"
  >
    {selectedInfo ? (
      <>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="font-semibold text-foreground">
            {selectedInfo.agent.name} · {selectedInfo.node.label}
          </span>
          <span className={agentStatusBadgeVariants({ status: selectedInfo.node.status })}>
            {getAgentStatusLabel(selectedInfo.node.status, labels)}
          </span>
          {selectedInfo.node.duration && (
            <span className="font-mono text-[11px] text-muted-foreground">
              {selectedInfo.node.duration}
            </span>
          )}
          {selectedInfo.node.summary && (
            <span className="truncate text-muted-foreground">{selectedInfo.node.summary}</span>
          )}
        </div>
        {selectedInfo.node.status === "blocked" && selectedInfo.node.blockerId && (
          <button
            type="button"
            onClick={() => onFocusBlocker(selectedInfo.node.blockerId!)}
            className="box-border inline-flex shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground outline-none hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {labels.locateBlockerAction}
          </button>
        )}
        {selectedInfo.node.status === "done" && (
          <span className="inline-flex items-center gap-1 text-[11px] text-success">
            <CheckCircle2 aria-hidden="true" className="size-3.5" />
            {labels.statusDone}
          </span>
        )}
      </>
    ) : (
      <span className="text-muted-foreground">{labels.detailEmptyHint}</span>
    )}
  </div>
);

export interface AgentsMatrixBoardProps {
  uid: string;
  agents: readonly AgentRunRow[];
  selectedNodeId: string;
  selectedInfo: { agent: AgentRunRow; node: AgentTaskNode } | null;
  labels: AiChatAgentsScreenLabels;
  formatValue: (v: number) => string;
  onSelectNode: (agent: AgentRunRow, node: AgentTaskNode) => void;
  onFocusBlocker: (blockerId: string) => void;
}

export const AgentsMatrixBoard = (p: AgentsMatrixBoardProps) => (
  <section
    aria-label={`${p.labels.matrixPaneRegion} (${p.uid})`}
    data-slot="agents-matrix-board"
    className="flex min-h-0 flex-col bg-background"
  >
    <AgentsMatrixLegend labels={p.labels} />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={agentsScrollAreaClass}
    >
      <div className="flex flex-col gap-2.5">
        {p.agents.map((agent) => (
          <AgentDotRowCard
            key={agent.id}
            agent={agent}
            selectedNodeId={p.selectedNodeId}
            labels={p.labels}
            formatValue={p.formatValue}
            onSelectNode={p.onSelectNode}
          />
        ))}
      </div>
    </div>
    <AgentSelectedDetailBar
      selectedInfo={p.selectedInfo}
      labels={p.labels}
      onFocusBlocker={p.onFocusBlocker}
    />
  </section>
);
