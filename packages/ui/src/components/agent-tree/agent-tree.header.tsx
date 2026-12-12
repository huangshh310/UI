"use client";

/**
 * AgentTree 面板头部：面包屑标题、状态计数 chips 与整棵树的总成本。
 */
import type { ReactNode } from "react";
import { TreePixelSparkle } from "./agent-tree.node-atoms.js";
import type { AgentTreeNode, AgentTreeStatus } from "./agent-tree.types.js";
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

const StatusCountChip = ({ counts }: { counts: Record<AgentTreeStatus, number> }) => (
  <>
    {counts.running > 0 && (
      <span
        className={`${CHIP_CLASS} bg-sky-500/12 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300`}
      >
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-sky-500 motion-safe:animate-pulse motion-reduce:animate-none"
        />
        {counts.running} 运行中
      </span>
    )}
    {counts.queued > 0 && (
      <span className={`${CHIP_CLASS} bg-muted text-muted-foreground`}>{counts.queued} 排队中</span>
    )}
    {counts.failed > 0 && (
      <span
        className={`${CHIP_CLASS} bg-red-500/10 text-red-700 dark:bg-red-500/15 dark:text-red-300`}
      >
        {counts.failed} 失败
      </span>
    )}
    {counts.done > 0 && (
      <span
        className={`${CHIP_CLASS} bg-emerald-500/12 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300`}
      >
        {counts.done} 已完成
      </span>
    )}
  </>
);

const HeaderTitle = ({ title, crumb }: { title: string; crumb: string }): ReactNode => (
  <h2 className="m-0 flex min-w-0 items-center gap-1.5 text-sm tracking-tight">
    <TreePixelSparkle className="text-sky-500" />
    <span className="shrink-0 font-normal text-muted-foreground">{crumb}</span>
    <span aria-hidden="true" className="shrink-0 font-normal text-muted-foreground/70">
      /
    </span>
    <span className="truncate font-medium text-foreground">{title}</span>
  </h2>
);

export const AgentTreeHeader = ({
  root,
  title,
  crumb,
  formatCost,
}: {
  root: AgentTreeNode;
  title: string;
  crumb: string;
  formatCost: (cost: number) => string;
}) => {
  const counts = countByStatus(root);
  return (
    <header className="flex flex-wrap items-center justify-between gap-2 px-1">
      <HeaderTitle title={title} crumb={crumb} />
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        <span className="font-mono text-muted-foreground tabular-nums">
          {countNodes(root)} 个代理
        </span>
        <StatusCountChip counts={counts} />
        <span className="rounded-full bg-muted px-2 py-0.5 font-medium font-mono text-foreground/80 tabular-nums">
          {formatCost(nodeCost(root))}
        </span>
      </div>
    </header>
  );
};
