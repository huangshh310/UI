"use client";

/**
 * AgentTree 节点卡：头像、名称、模型、状态徽章、任务描述、成本耗时与折叠行。
 */
import { cn } from "@matt-ui/utils";
import { ChevronDown, Clock } from "lucide-react";
import type { ReactNode } from "react";
import { NodeAvatar, NodeTitleRow } from "./agent-tree.node-atoms.js";
import type { AgentTreeLabels, AgentTreeNode } from "./agent-tree.types.js";
import { nodeCost, nodeElapsed } from "./agent-tree.utils.js";
import { AGENT_TREE_FOCUS_RING } from "./agent-tree.variants.js";

export interface AgentTreeNodeViewProps {
  node: AgentTreeNode;
  collapsedIds: string[];
  onToggle: (id: string) => void;
  onSelect?: (id: string, node: AgentTreeNode) => void;
  now?: number;
  formatValue: (cost: number) => string;
  formatDuration: (ms: number) => string;
  labels: AgentTreeLabels;
  depth?: number;
  expandedLogs: string[];
  onToggleLog: (id: string) => void;
}

const NodeMeta = ({
  node,
  now,
  formatValue,
  formatDuration,
  childCount,
}: {
  node: AgentTreeNode;
  now?: number;
  formatValue: (cost: number) => string;
  formatDuration: (ms: number) => string;
  childCount: number;
}) => {
  const elapsed = nodeElapsed(node, now, formatDuration);
  return (
    <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
      <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
        <span className="font-medium text-foreground/80">{formatValue(node.cost ?? 0)}</span>
        {elapsed && (
          <>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock aria-hidden="true" className="size-3.5" />
              {elapsed}
            </span>
          </>
        )}
      </span>
      {childCount > 0 && (
        <span aria-hidden="true" className="font-mono tabular-nums">
          {childCount}
        </span>
      )}
    </div>
  );
};

const NodeLogCollapse = ({ log, open }: { log: string; open: boolean }) => (
  <div
    data-slot="agent-tree-log"
    className="grid transition-[grid-template-rows] duration-(--ui-duration-normal) motion-reduce:transition-none"
    style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
  >
    <div className="overflow-hidden" inert={!open}>
      <p className="m-0 mt-2 rounded-lg bg-muted/60 px-2 py-1.5 font-mono text-[10px] leading-relaxed text-muted-foreground dark:bg-white/5">
        {log}
      </p>
    </div>
  </div>
);

const NodeFoldRow = ({
  childCount,
  branchCost,
  collapsed,
  onToggle,
  formatValue,
  labels,
}: {
  childCount: number;
  branchCost: number;
  collapsed: boolean;
  onToggle: () => void;
  formatValue: (cost: number) => string;
  labels: AgentTreeLabels;
}) => (
  <div
    data-slot="agent-tree-fold"
    className="mt-2 flex items-center justify-between gap-2 border-t border-solid border-border/55 pt-2 dark:border-white/8"
  >
    <button
      type="button"
      aria-expanded={!collapsed}
      onClick={onToggle}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-0 py-0 text-[11px] font-medium text-sky-700 transition-colors hover:text-sky-800 dark:text-sky-300 dark:hover:text-sky-200",
        AGENT_TREE_FOCUS_RING,
      )}
    >
      {collapsed ? labels.expandChildren(childCount) : labels.collapseChildren(childCount)}
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3 transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
          collapsed && "-rotate-90",
        )}
      />
    </button>
    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
      {formatValue(branchCost)}
    </span>
  </div>
);

const CARD_CLASS =
  "min-w-0 rounded-xl border border-solid border-border/80 bg-card p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[box-shadow,transform] duration-(--ui-duration-fast) hover:-translate-y-px hover:shadow-sm motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-white/10 dark:shadow-none";

interface NodeHeaderProps {
  node: AgentTreeNode;
  logOpen: boolean;
  labels: AgentTreeLabels;
  onSelect?: (id: string, node: AgentTreeNode) => void;
  onToggleLog: (id: string) => void;
}

const NodeHeader = ({ node, logOpen, labels, onSelect, onToggleLog }: NodeHeaderProps) => (
  <div className="flex items-start gap-2.5">
    <NodeAvatar node={node} />
    <div className="min-w-0 flex-1">
      <NodeTitleRow
        node={node}
        logOpen={logOpen}
        labels={labels}
        onSelect={onSelect}
        onToggleLog={onToggleLog}
      />
      {node.log && <NodeLogCollapse log={node.log} open={logOpen} />}
    </div>
  </div>
);

const NodeChildrenFold = ({
  node,
  collapsed,
  onToggle,
  formatValue,
  labels,
}: {
  node: AgentTreeNode;
  collapsed: boolean;
  onToggle: (id: string) => void;
  formatValue: (cost: number) => string;
  labels: AgentTreeLabels;
}): ReactNode => {
  const children = node.children ?? [];
  if (children.length === 0) return null;
  return (
    <NodeFoldRow
      childCount={children.length}
      branchCost={nodeCost(node)}
      collapsed={collapsed}
      onToggle={() => onToggle(node.id)}
      formatValue={formatValue}
      labels={labels}
    />
  );
};

export const NodeCard = ({
  node,
  collapsedIds,
  onToggle,
  onSelect,
  now,
  formatValue,
  formatDuration,
  labels,
  expandedLogs,
  onToggleLog,
}: AgentTreeNodeViewProps) => {
  const logOpen = expandedLogs.includes(node.id);
  return (
    <article data-slot="agent-tree-node" data-status={node.status} className={CARD_CLASS}>
      <NodeHeader
        node={node}
        logOpen={logOpen}
        labels={labels}
        onSelect={onSelect}
        onToggleLog={onToggleLog}
      />
      <NodeMeta
        node={node}
        now={now}
        formatValue={formatValue}
        formatDuration={formatDuration}
        childCount={(node.children ?? []).length}
      />
      <NodeChildrenFold
        node={node}
        collapsed={collapsedIds.includes(node.id)}
        onToggle={onToggle}
        formatValue={formatValue}
        labels={labels}
      />
    </article>
  );
};
