/**
 * AgentCheckpoints 的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type CheckpointStatus = "running" | "done" | "failed" | "stopped";

export interface Checkpoint {
  id: string;
  title: string;
  icon?: ReactNode;
  parent?: string;
  status?: CheckpointStatus;
  at?: number;
  files?: number;
  cost?: number;
}

export type AgentCheckpointsItem = Checkpoint;

export interface AgentCheckpointsLabels extends DataStateLabels {
  defaultTitle: string;
  checkpointCount: (count: number) => string;
  attemptCount: (attempts: number) => string;
  attemptBadge: (attempt: number) => string;
  fileCount: (count: number) => string;
  rewind: string;
  statuses: Record<CheckpointStatus, string>;
  currentPosition: string;
  currentPath: string;
  historyBranch: string;
  rowAnnouncement: (attempt: number, statusText: string | undefined, pathText: string) => string;
}

export interface AgentCheckpointsBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  head?: string;
  defaultHead?: string;
  onHeadChange?: (head: string) => void;
  title?: ReactNode;
  task?: ReactNode;
  onRewind?: (point: Checkpoint) => void;
  formatDate?: (ms: number) => string;
  formatValue?: (amount: number) => string;
  labels?: Partial<AgentCheckpointsLabels>;
}

export type AgentCheckpointsProps<TSource = readonly Checkpoint[]> = AgentCheckpointsBaseProps &
  DataSourceProps<readonly Checkpoint[], TSource>;
