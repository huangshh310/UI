"use client";

/**
 * AgentTree：编排代理与子代理的层级树。
 * 每个节点显示模型、任务、状态、成本与耗时；浅蓝圆角正交折线串起层级，
 * 分支可折叠为一行，运行中节点的耗时每秒递增。
 */
import { cn } from "@matt-ui/utils";
import { useId, useState } from "react";
import { AgentTreeHeader, AgentTreeNodeBranch } from "./agent-tree.parts.js";
import type { AgentTreeNode, AgentTreeProps } from "./agent-tree.types.js";
import { AGENT_TREE_FOCUS_RING } from "./agent-tree.variants.js";
import { useLiveNow } from "../live-clock/index.js";

const hasRunning = (node: AgentTreeNode): boolean =>
  node.status === "running" || (node.children ?? []).some(hasRunning);

const useCollapseState = (
  collapsed: string[] | undefined,
  defaultCollapsed: string[] | undefined,
  onCollapsedChange?: (ids: string[]) => void,
) => {
  const [innerCollapsed, setInnerCollapsed] = useState<string[]>(defaultCollapsed ?? []);
  const collapsedIds = collapsed ?? innerCollapsed;
  const toggle = (id: string) => {
    const next = collapsedIds.includes(id)
      ? collapsedIds.filter((item) => item !== id)
      : [...collapsedIds, id];
    if (collapsed === undefined) setInnerCollapsed(next);
    onCollapsedChange?.(next);
  };
  return { collapsedIds, toggle };
};

const useLogExpansion = () => {
  const [expandedLogs, setExpandedLogs] = useState<string[]>([]);
  const onToggleLog = (id: string) =>
    setExpandedLogs((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  return { expandedLogs, onToggleLog };
};

export const AgentTree = (p: AgentTreeProps) => {
  const {
    root,
    crumb = "Agents",
    collapsed,
    defaultCollapsed,
    onCollapsedChange,
    onSelect,
    now,
    formatCost = (cost) => `$${cost.toFixed(2)}`,
    title = "智能体树",
    className,
    ...rest
  } = p;
  const landmarkId = useId();
  const { collapsedIds, toggle } = useCollapseState(collapsed, defaultCollapsed, onCollapsedChange);
  const { expandedLogs, onToggleLog } = useLogExpansion();
  const liveNow = useLiveNow(now === undefined && hasRunning(root));

  return (
    <section
      data-slot="agent-tree"
      aria-label={`${title} ${landmarkId}`}
      className={cn(
        "flex w-full flex-col gap-3 rounded-2xl border border-solid border-border/70 bg-secondary/40 p-4 font-sans text-foreground dark:border-white/8 dark:bg-white/[0.03]",
        className,
      )}
      {...rest}
    >
      <AgentTreeHeader root={root} title={title} crumb={crumb} formatCost={formatCost} />
      {/* 宽树横向滚动；容器可聚焦以便键盘滚动,右缘渐隐提示右侧还有内容 */}
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- WCAG scrollable-region-focusable 要求横向滚动容器支持键盘聚焦
        tabIndex={0}
        className={cn("overflow-x-auto pb-1 [scrollbar-width:thin]", AGENT_TREE_FOCUS_RING)}
      >
        <AgentTreeNodeBranch
          node={root}
          collapsedIds={collapsedIds}
          onToggle={toggle}
          onSelect={onSelect}
          now={now ?? liveNow}
          formatCost={formatCost}
          expandedLogs={expandedLogs}
          onToggleLog={onToggleLog}
        />
      </div>
    </section>
  );
};
