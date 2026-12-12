/**
 * AgentCheckpoints 的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";

export interface Checkpoint {
  id: string;
  title: string;
  icon?: ReactNode;
  parent?: string;
  status?: "running" | "done" | "failed" | "stopped";
  at?: number;
  files?: number;
  cost?: number;
}

export interface AgentCheckpointsProps extends Omit<ComponentProps<"div">, "children"> {
  checkpoints: readonly Checkpoint[];
  head?: string;
  task?: string;
  onRewind?: (point: Checkpoint) => void;
  formatTime?: (ms: number) => string;
  formatCost?: (amount: number) => string;
}
