/**
 * AgentTree 的节点状态与连接线样式。
 */
import type { AgentTreeStatus } from "./agent-tree.types.js";

export interface AgentTreeStatusStyle {
  /** 徽章底色与文字 */
  chip: string;
  /** 状态圆点 */
  dot: string;
}

export const AGENT_TREE_STATUS_STYLE: Record<AgentTreeStatus, AgentTreeStatusStyle> = {
  running: {
    chip: "bg-sky-500/12 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
    dot: "bg-sky-500 animate-pulse motion-reduce:animate-none",
  },
  done: {
    chip: "bg-emerald-500/12 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  failed: {
    chip: "bg-red-500/10 text-red-700 dark:bg-red-500/15 dark:text-red-300",
    dot: "bg-red-500",
  },
  queued: {
    chip: "bg-muted text-muted-foreground",
    dot: "bg-muted-foreground/70",
  },
};

/** 连接线的描边颜色（浅蓝，圆角正交折线） */
export const AGENT_TREE_CONNECTOR_STROKE = "stroke-sky-300 dark:stroke-sky-500/60";

export const AGENT_TREE_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
