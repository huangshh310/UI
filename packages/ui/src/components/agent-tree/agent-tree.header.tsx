"use client";

/**
 * AgentTree 面板头部：面包屑标题、状态计数 chips 与整棵树的总成本。
 */
import type { ReactNode } from "react";
import { TreePixelSparkle } from "./agent-tree.node-atoms.js";
import type { AgentTreeLabels, AgentTreeNode, AgentTreeStatus } from "./agent-tree.types.js";
import { countNodes, nodeCost } from "./agent-tree.utils.js";

const countByStatus = (root: AgentTreeNode): Record<AgentTreeStatus, number> => {
  const counts: Record<AgentTreeStatus, number> = { running: 0, done: 0, failed: 0, queued: 0 };
  const walk = (node: AgentTreeNode) => {
    counts[node.status] += 1;
    (node.children ?? []).forEach(walk);
  };
  walk(root);
  return counts;
};

const CHIP_CLASS =
  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium font-mono tabular-nums";

const StatusCountChip = ({
  counts,
  labels,
}: {
  counts: Record<AgentTreeStatus, number>;
  labels: AgentTreeLabels;
}) => (
  <>
    {counts.running > 0 && (
      <span
        className={`${CHIP_CLASS} bg-sky-500/12 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300`}
      >
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-sky-500 motion-safe:animate-pulse motion-reduce:animate-none"
        />
        {counts.running} {labels.statusRunning}
      </span>
    )}
    {counts.queued > 0 && (
      <span className={`${CHIP_CLASS} bg-muted text-muted-foreground`}>
        {counts.queued} {labels.statusQueued}
      </span>
    )}
    {counts.failed > 0 && (
      <span
        className={`${CHIP_CLASS} bg-red-500/10 text-red-700 dark:bg-red-500/15 dark:text-red-300`}
      >
        {counts.failed} {labels.statusFailed}
      </span>
    )}
    {counts.done > 0 && (
      <span
        className={`${CHIP_CLASS} bg-emerald-500/12 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300`}
      >
        {counts.done} {labels.statusDone}
      </span>
    )}
  </>
);

const HeaderTitle = ({
  titleId,
  title,
  crumb,
}: {
  titleId: string;
  title: ReactNode;
  crumb: ReactNode;
}): ReactNode => (
  <h2 id={titleId} className="m-0 flex min-w-0 items-center gap-1.5 text-sm tracking-tight">
    <TreePixelSparkle className="text-sky-500" />
    <span className="shrink-0 font-normal text-muted-foreground">{crumb}</span>
    <span aria-hidden="true" className="shrink-0 font-normal text-muted-foreground/70">
      /
    </span>
    <span className="truncate font-medium text-foreground">{title}</span>
  </h2>
);

export const AgentTreeHeader = ({
  titleId,
  root,
  title,
  crumb,
  formatValue,
  labels,
}: {
  titleId: string;
  root?: AgentTreeNode;
  title: ReactNode;
  crumb: ReactNode;
  formatValue: (cost: number) => string;
  labels: AgentTreeLabels;
}) => {
  const counts = root ? countByStatus(root) : null;
  return (
    <header
      data-slot="agent-tree-header"
      className="flex flex-wrap items-center justify-between gap-2 px-1"
    >
      <HeaderTitle titleId={titleId} title={title} crumb={crumb} />
      {root && counts && (
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="font-mono text-muted-foreground tabular-nums">
            {labels.agentCount(countNodes(root))}
          </span>
          <StatusCountChip counts={counts} labels={labels} />
          <span className="rounded-full bg-muted px-2 py-0.5 font-medium font-mono text-foreground/80 tabular-nums">
            {formatValue(nodeCost(root))}
          </span>
        </div>
      )}
    </header>
  );
};
