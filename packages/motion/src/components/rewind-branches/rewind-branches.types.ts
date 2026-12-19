import type { ComponentProps } from "react";

export type RewindTone = "blue" | "purple" | "teal" | "orange" | "pink" | "green";
export type RewindSurface = "clean" | "classic";

export interface RewindTask {
  id: string;
  label: string;
  start: number;
  end: number;
  failed?: boolean;
  tokens?: number;
  detail?: string;
  error?: string;
}

export interface RewindCheckpoint {
  id: string;
  at: number;
  label: string;
  summary?: string;
  reason?: string;
  filesChanged?: number;
}

export interface RewindResult {
  ok: boolean;
  label: string;
}

export interface RewindBranch {
  id: string;
  name: string;
  parent?: string;
  checkpoint?: string;
  tone?: RewindTone;
  base?: number;
  costUsd?: number;
  tasks: readonly RewindTask[];
  checkpoints?: readonly RewindCheckpoint[];
  result?: RewindResult;
}

export interface RewindBranchesProps extends Omit<ComponentProps<"div">, "children"> {
  title: string;
  branches: readonly RewindBranch[];
  agentId?: string;
  contextLimit?: number;
  speed?: number;
  speeds?: readonly number[];
  autoPlay?: boolean;
  showCost?: boolean;
  onRewind?: (branchId: string, checkpointId: string) => void;
  surface?: RewindSurface;
}
