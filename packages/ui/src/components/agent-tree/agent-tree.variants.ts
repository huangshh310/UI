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
    chip: "bg-info-soft text-info",
    dot: "bg-palette-blue animate-pulse motion-reduce:animate-none",
  },
  done: {
    chip: "bg-success-soft text-success",
    dot: "bg-palette-green",
  },
  failed: {
    chip: "bg-destructive-soft text-destructive",
    dot: "bg-palette-red",
  },
  queued: {
    chip: "bg-muted text-muted-foreground",
    dot: "bg-muted-foreground/70",
  },
};

/** 连接线的描边颜色（浅蓝，圆角正交折线） */
export const AGENT_TREE_CONNECTOR_STROKE = "stroke-sky-300 dark:stroke-sky-500/60";

export const AGENT_TREE_FOCUS_RING =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
