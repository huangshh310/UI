"use client";

/**
 * AiChatAgentsScreen 点阵编排画布节点卡片与缩放控制栏。
 */
import { cn } from "@matt-ui/utils";
import { AlertTriangle, CheckCircle2, Circle, Cpu, LayoutGrid, Loader2 } from "lucide-react";
import { getAgentStatusLabel, type AgentsBoardSummary } from "./ai-chat-agents-screen.a-model.js";
import type {
  AgentBlockerPrompt,
  AgentRunRow,
  AgentTaskNode,
  AgentTaskNodeStatus,
  AiChatAgentsScreenLabels,
} from "./ai-chat-agents-screen.types.js";
import {
  agentDotNodeVariants,
  agentsBlockerFocusButtonClass,
  agentStatusBadgeVariants,
} from "./ai-chat-agents-screen.variants.js";

const AGENT_ICON_TONES = [
  "bg-palette-blue/14 text-palette-blue",
  "bg-palette-purple/14 text-palette-purple",
  "bg-palette-green/14 text-palette-green",
  "bg-palette-pink/14 text-palette-pink",
] as const;

const NodeStepIcon = ({ status }: { status: AgentTaskNodeStatus }) => {
  if (status === "done") {
    return <CheckCircle2 aria-hidden="true" className="size-3 shrink-0 text-success" />;
  }
  if (status === "running") {
    return <Loader2 aria-hidden="true" className="size-3 shrink-0 animate-spin text-signal" />;
  }
  if (status === "blocked") {
    return <AlertTriangle aria-hidden="true" className="size-3 shrink-0 text-warning" />;
  }
  return <Circle aria-hidden="true" className="size-3 shrink-0 text-muted-foreground/55" />;
};

export const OrchestratorRootCard = ({
  agentCount,
  summary,
  labels,
  formatValue,
}: {
  agentCount: number;
  summary: AgentsBoardSummary;
  labels: AiChatAgentsScreenLabels;
  formatValue: (v: number) => string;
}) => {
  const allDone = summary.totalNodes > 0 && summary.doneNodes === summary.totalNodes;
  return (
    <div className="w-[248px] rounded-xl bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_6px_rgba(0,0,0,0.03)]">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
          <LayoutGrid aria-hidden="true" className="size-3.5 text-signal" />
          <span>{labels.coordinatorRole}</span>
        </span>
        <span className={agentStatusBadgeVariants({ status: allDone ? "done" : "running" })}>
          {allDone ? labels.statusDone : labels.statusRunning}
        </span>
      </div>
      <p className="m-0 mt-1 text-[10.5px] text-muted-foreground tabular-nums">
        任务拆解与并行分发 · {formatValue(agentCount)} 路智能体 · {formatValue(summary.doneNodes)}/
        {formatValue(summary.totalNodes)}
      </p>
      <div className="mt-2 space-y-1 text-[11px]">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <CheckCircle2 aria-hidden="true" className="size-3 text-success" />
          <span>解析需求并生成执行图</span>
        </div>
        <div className="flex items-center gap-1.5 font-medium text-foreground">
          <Loader2
            aria-hidden="true"
            className={cn("size-3 text-signal", !allDone && "animate-spin")}
          />
          <span>{allDone ? "已完成全部节点汇总" : "实时监控各子智能体进度"}</span>
        </div>
      </div>
    </div>
  );
};

const CanvasBlockerAttachment = ({
  blocker,
  labels,
  onFocusBlocker,
}: {
  blocker: AgentBlockerPrompt;
  labels: AiChatAgentsScreenLabels;
  onFocusBlocker: (blockerId: string) => void;
}) => (
  <div className="flex w-full flex-col items-center">
    <div className="h-4 border-l border-dashed border-warning" aria-hidden="true" />
    <div className="w-full rounded-xl bg-card p-2.5 shadow-[0_0_0_1px_var(--ui-warning),0_2px_8px_rgba(245,158,11,0.08)]">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
        <AlertTriangle aria-hidden="true" className="size-3 shrink-0 text-warning" />
        <span className="truncate">{blocker.nodeLabel}</span>
      </div>
      <p className="m-0 mt-1 line-clamp-2 text-[10.5px] leading-snug text-muted-foreground">
        {blocker.question}
      </p>
      <button
        type="button"
        onClick={() => onFocusBlocker(blocker.id)}
        className={agentsBlockerFocusButtonClass}
      >
        {labels.locateBlockerAction}
      </button>
    </div>
  </div>
);

const AgentColumnHeader = ({
  agent,
  index,
  doneCount,
  labels,
  formatValue,
}: {
  agent: AgentRunRow;
  index: number;
  doneCount: number;
  labels: AiChatAgentsScreenLabels;
  formatValue: (v: number) => string;
}) => (
  <>
    <div className="flex items-start justify-between gap-1.5">
      <div className="flex min-w-0 items-center gap-1.5">
        <span
          className={cn(
            "inline-flex size-5 shrink-0 items-center justify-center rounded-md",
            AGENT_ICON_TONES[index % AGENT_ICON_TONES.length],
          )}
        >
          <Cpu aria-hidden="true" className="size-3" />
        </span>
        <span className="truncate text-[12px] font-semibold text-foreground">{agent.name}</span>
      </div>
      <span className={agentStatusBadgeVariants({ status: agent.status })}>
        {getAgentStatusLabel(agent.status, labels)}
      </span>
    </div>
    <p className="m-0 truncate text-[10.5px] text-muted-foreground tabular-nums">
      {agent.role} · {formatValue(doneCount)}/{formatValue(agent.nodes.length)}
    </p>
  </>
);

const AgentStepList = ({
  agent,
  selectedNodeId,
  labels,
  onSelectNode,
}: {
  agent: AgentRunRow;
  selectedNodeId: string;
  labels: AiChatAgentsScreenLabels;
  onSelectNode: (agent: AgentRunRow, node: AgentTaskNode) => void;
}) => (
  <div className="flex flex-col gap-0.5" data-slot="agent-dot-grid">
    {agent.nodes.map((node) => (
      <button
        key={node.id}
        type="button"
        data-node-status={node.status}
        aria-pressed={node.id === selectedNodeId}
        aria-label={`${agent.name} · ${node.label} (${getAgentStatusLabel(node.status, labels)})`}
        onClick={() => onSelectNode(agent, node)}
        className={agentDotNodeVariants({
          status: node.status,
          selected: node.id === selectedNodeId,
        })}
      >
        <NodeStepIcon status={node.status} />
        <span className="truncate">{node.label}</span>
      </button>
    ))}
  </div>
);

export interface AgentTreeColumnProps {
  agent: AgentRunRow;
  index: number;
  selectedNodeId: string;
  pendingBlocker?: AgentBlockerPrompt;
  labels: AiChatAgentsScreenLabels;
  formatValue: (v: number) => string;
  onSelectNode: (agent: AgentRunRow, node: AgentTaskNode) => void;
  onFocusBlocker: (blockerId: string) => void;
}

export const AgentTreeColumnCard = (p: AgentTreeColumnProps) => {
  const doneCount = p.agent.nodes.filter((n) => n.status === "done").length;
  const isBlocked = p.agent.status === "blocked";
  return (
    <div className="flex w-[192px] shrink-0 flex-col items-center">
      <div
        aria-hidden="true"
        className={cn(
          "h-5",
          isBlocked ? "border-l border-dashed border-warning" : "border-l border-border",
        )}
      />
      <div
        data-slot="agent-matrix-row"
        data-agent-status={p.agent.status}
        className={cn(
          "flex w-full flex-col gap-2 rounded-xl bg-card p-2.5",
          isBlocked
            ? "shadow-[0_0_0_1px_var(--ui-warning),0_4px_14px_rgba(245,158,11,0.12)]"
            : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)]",
        )}
      >
        <AgentColumnHeader
          agent={p.agent}
          index={p.index}
          doneCount={doneCount}
          labels={p.labels}
          formatValue={p.formatValue}
        />
        <AgentStepList
          agent={p.agent}
          selectedNodeId={p.selectedNodeId}
          labels={p.labels}
          onSelectNode={p.onSelectNode}
        />
      </div>
      {p.pendingBlocker && (
        <CanvasBlockerAttachment
          blocker={p.pendingBlocker}
          labels={p.labels}
          onFocusBlocker={p.onFocusBlocker}
        />
      )}
    </div>
  );
};
