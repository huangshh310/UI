import type { ComponentProps, ReactNode } from "react";

export type QueueJobKind = "llm" | "tool" | "agent" | "human";
export type QueueJobStatus = "queued" | "running" | "done" | "failed";
export type QueueJobPriority = "high" | "normal" | "low";

export interface QueueJob {
  id: string;
  name: string;
  kind: QueueJobKind;
  status: QueueJobStatus;
  enqueuedAt: number;
  priority?: QueueJobPriority;
  startedAt?: number;
  endedAt?: number;
  worker?: string;
  progress?: number;
  estimate?: number;
  attempt?: number;
  maxAttempts?: number;
  detail?: string;
  icon?: ReactNode;
  error?: string;
}

export interface QueueWorker {
  id: string;
  name: string;
  detail?: string;
  icon?: ReactNode;
}

export interface QueueRateLimit {
  from: number;
  until: number;
  label?: string;
}

export interface QueueTotals {
  done?: number;
  failed?: number;
}

export interface AgentQueueProps extends Omit<ComponentProps<"section">, "title"> {
  jobs: readonly QueueJob[];
  workers: readonly QueueWorker[];
  now?: number;
  rateLimits?: readonly QueueRateLimit[];
  paused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  onConcurrencyChange?: (workers: number) => void;
  minConcurrency?: number;
  maxConcurrency?: number;
  backpressure?: number;
  window?: number;
  totals?: QueueTotals;
  openId?: string | null;
  defaultOpenId?: string | null;
  onOpenChange?: (id: string | null, job?: QueueJob) => void;
  onPromote?: (job: QueueJob) => void;
  onCancel?: (job: QueueJob) => void;
  title?: string;
  name?: string;
}
