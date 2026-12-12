"use client";

/**
 * AgentTree 节点卡：头像、名称、模型、状态徽章、任务描述、成本耗时与折叠行。
 * 有日志的节点内容区充当展开按钮，嵌套操作按钮不参与卡片切换。
 */
import { cn } from "@matt-ui/utils";
import { ChevronDown, Clock } from "lucide-react";
import type { ReactNode } from "react";
import { NodeAvatar, NodeTitleRow } from "./agent-tree.node-atoms.js";
import type { AgentTreeNode } from "./agent-tree.types.js";
import { nodeCost, nodeElapsed } from "./agent-tree.utils.js";
import { AGENT_TREE_FOCUS_RING } from "./agent-tree.variants.js";

export interface AgentTreeNodeViewProps {
  node: AgentTreeNode;
  collapsedIds: string[];
  onToggle: (id: string) => void;
  onSelect?: (id: string) => void;
  now?: number;
  formatCost: (cost: number) => string;
  depth?: number;
  expandedLogs: string[];
  onToggleLog: (id: string) => void;
}

const NodeMeta = ({
  node,
  now,
  formatCost,
  childCount,
}: {
  node: AgentTreeNode;
  now?: number;
  formatCost: (cost: number) => string;
  childCount: number;
}) => {
  const elapsed = nodeElapsed(node, now);
  return (
    <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
      <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
        <span className="font-medium text-foreground/80">{formatCost(node.cost ?? 0)}</span>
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
  formatCost,
}: {
  childCount: number;
  branchCost: number;
  collapsed: boolean;
  onToggle: () => void;
  formatCost: (cost: number) => string;
}) => (
  <div className="mt-2 flex items-center justify-between gap-2 border-t border-solid border-border/55 pt-2 dark:border-white/8">
    <button
      type="button"
      aria-expanded={!collapsed}
      onClick={onToggle}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-0 py-0 text-[11px] font-medium text-sky-700 transition-colors hover:text-sky-800 dark:text-sky-300 dark:hover:text-sky-200",
        AGENT_TREE_FOCUS_RING,
      )}
    >
      {collapsed ? `+${childCount} 个子代理` : `收起 ${childCount} 个子代理`}
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3 transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
          collapsed && "-rotate-90",
        )}
      />
    </button>
    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
      {formatCost(branchCost)}
    </span>
  </div>
);

const CARD_CLASS =
  "min-w-0 rounded-xl border border-solid border-border/80 bg-card p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[box-shadow,transform] duration-(--ui-duration-fast) hover:-translate-y-px hover:shadow-sm motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-white/10 dark:shadow-none";

interface NodeHeaderProps {
  node: AgentTreeNode;
  logOpen: boolean;
  onSelect?: (id: string) => void;
  onToggleLog: (id: string) => void;
  expandedLogs: string[];
}

/** 头像 + 标题行 + 可折叠日志，点击交互由外层决定 */
const NodeHeader = ({ node, logOpen, onSelect, onToggleLog }: NodeHeaderProps) => (
  <div className="flex items-start gap-2.5">
    <NodeAvatar node={node} />
    <div className="min-w-0 flex-1">
      <NodeTitleRow node={node} logOpen={logOpen} onSelect={onSelect} onToggleLog={onToggleLog} />
      {node.log && <NodeLogCollapse log={node.log} open={logOpen} />}
    </div>
  </div>
);

const NodeChildrenFold = ({
  node,
  collapsed,
  onToggle,
  formatCost,
}: {
  node: AgentTreeNode;
  collapsed: boolean;
  onToggle: (id: string) => void;
  formatCost: (cost: number) => string;
}): ReactNode => {
  const children = node.children ?? [];
  if (children.length === 0) return null;
  return (
    <NodeFoldRow
      childCount={children.length}
      branchCost={nodeCost(node)}
      collapsed={collapsed}
      onToggle={() => onToggle(node.id)}
      formatCost={formatCost}
    />
  );
};

export const NodeCard = ({
  node,
  collapsedIds,
  onToggle,
  onSelect,
  now,
  formatCost,
  expandedLogs,
  onToggleLog,
}: AgentTreeNodeViewProps) => {
  const logOpen = expandedLogs.includes(node.id);
  const header = (
    <NodeHeader
      node={node}
      logOpen={logOpen}
      onSelect={onSelect}
      onToggleLog={onToggleLog}
      expandedLogs={expandedLogs}
    />
  );
  const meta = (
    <NodeMeta
      node={node}
      now={now}
      formatCost={formatCost}
      childCount={(node.children ?? []).length}
    />
  );
  const fold = (
    <NodeChildrenFold
      node={node}
      collapsed={collapsedIds.includes(node.id)}
      onToggle={onToggle}
      formatCost={formatCost}
    />
  );

  return <NodeCardFrame node={node} header={header} meta={meta} fold={fold} />;
};

/** 节点卡片外壳：无日志的节点直接排三段；有日志的节点头部与元信息包进可点击展开区 */
const NodeCardFrame = ({
  node,
  header,
  meta,
  fold,
}: {
  node: AgentTreeNode;
  header: ReactNode;
  meta: ReactNode;
  fold: ReactNode;
}) => (
  <article data-slot="agent-tree-node" data-status={node.status} className={CARD_CLASS}>
    {header}
    {meta}
    {fold}
  </article>
);
