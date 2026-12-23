"use client";

/**
 * AiChatWorkflowScreen 工作流画布节点卡片与水平连线组件。
 */
import { cn } from "@matt-ui/utils";
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  GitBranch,
  Play,
  SlidersHorizontal,
  XCircle,
  Zap,
} from "lucide-react";
import {
  formatWorkflowNumber,
  getWorkflowNodeKindLabel,
  getWorkflowStatusLabel,
  type ResolvedWorkflowNode,
} from "./ai-chat-workflow-screen.a-model.js";
import type {
  AiChatWorkflowLabels,
  AiWorkflowNodeKind,
  AiWorkflowNodeStatus,
} from "./ai-chat-workflow-screen.types.js";
import {
  workflowNodeCardClass,
  workflowNodeGroupTagVariants,
  workflowNodeIconTileVariants,
} from "./ai-chat-workflow-screen.variants.js";

const NodeKindIcon = ({ kind }: { kind: AiWorkflowNodeKind }) => {
  if (kind === "trigger") return <Zap className="size-3.5" aria-hidden="true" />;
  if (kind === "condition") return <GitBranch className="size-3.5" aria-hidden="true" />;
  if (kind === "transform") return <SlidersHorizontal className="size-3.5" aria-hidden="true" />;
  return <Play className="size-3.5" aria-hidden="true" />;
};

const NodeStatusGlyph = ({ status }: { status: AiWorkflowNodeStatus }) => {
  if (status === "passed") {
    return <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "failed") {
    return <XCircle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
  }
  if (status === "warning") {
    return <AlertTriangle className="size-3.5 shrink-0 text-warning" aria-hidden="true" />;
  }
  return <Circle className="size-3.5 shrink-0 text-muted-foreground/50" aria-hidden="true" />;
};

const resolveNodeRing = (selected: boolean, status: AiWorkflowNodeStatus): string => {
  if (selected) return "shadow-[0_0_0_1.5px_var(--ui-signal),0_4px_12px_rgba(0,112,214,0.1)]";
  if (status === "failed") {
    return "shadow-[0_0_0_1px_var(--ui-destructive),0_2px_10px_rgba(179,38,5,0.08)]";
  }
  if (status === "warning") {
    return "shadow-[0_0_0_1px_var(--ui-warning),0_2px_10px_rgba(245,158,11,0.08)]";
  }
  return "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.04)]";
};

const NodeCardHeader = ({ node }: { node: ResolvedWorkflowNode }) => (
  <div className="flex w-full items-start justify-between gap-2">
    <div className="flex min-w-0 items-center gap-2">
      <span className={workflowNodeIconTileVariants({ kind: node.kind })}>
        <NodeKindIcon kind={node.kind} />
      </span>
      <div className="min-w-0">
        <div className="truncate text-[12px] font-semibold text-foreground">{node.title}</div>
        {node.connector && (
          <div className="truncate text-[10.5px] text-muted-foreground">{node.connector}</div>
        )}
      </div>
    </div>
    <NodeStatusGlyph status={node.effectiveStatus} />
  </div>
);

export const WorkflowFlowNodeCard = (p: {
  node: ResolvedWorkflowNode;
  selected: boolean;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelect: (id: string) => void;
}) => (
  <div className="flex flex-col items-start gap-1.5">
    <span className={workflowNodeGroupTagVariants({ kind: p.node.kind })}>
      {getWorkflowNodeKindLabel(p.node.kind, p.labels)}
    </span>
    <button
      type="button"
      aria-pressed={p.selected}
      data-slot="workflow-node-card"
      data-node-id={p.node.id}
      data-status={p.node.effectiveStatus}
      onClick={() => p.onSelect(p.node.id)}
      className={cn(workflowNodeCardClass, resolveNodeRing(p.selected, p.node.effectiveStatus))}
    >
      <NodeCardHeader node={p.node} />
      {p.node.summary && (
        <p className="m-0 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
          {p.node.summary}
        </p>
      )}
      <div className="flex w-full items-center justify-between gap-1.5 pt-1 text-[10.5px] text-muted-foreground tabular-nums">
        <span>{getWorkflowStatusLabel(p.node.effectiveStatus, p.labels)}</span>
        {p.node.latencyMs !== undefined && (
          <span className="font-mono">
            {p.labels.latencyUnit(formatWorkflowNumber(p.node.latencyMs, p.formatValue))}
          </span>
        )}
      </div>
    </button>
  </div>
);

export const WorkflowHorizontalEdge = (p: { label?: string; dashed: boolean }) => (
  <div className="mt-6 flex w-16 shrink-0 flex-col items-center justify-center" aria-hidden="true">
    <div className="relative flex w-full items-center justify-center">
      <div
        className={cn(
          "w-full border-t",
          p.dashed ? "border-dashed border-warning" : "border-border",
        )}
      />
      {p.label && (
        <span className="absolute max-w-[74px] truncate rounded-md bg-card px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
          {p.label}
        </span>
      )}
    </div>
  </div>
);
