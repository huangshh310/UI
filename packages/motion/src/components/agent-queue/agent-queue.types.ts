import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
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

export interface AgentQueueData {
  jobs: readonly QueueJob[];
  workers: readonly QueueWorker[];
  now?: number;
  rateLimits?: readonly QueueRateLimit[];
  totals?: QueueTotals;
}

export interface AgentQueueLabels extends DataStateLabels {
  defaultTitle: string;
  statusLive: string;
  statusPaused: string;
  statusRateLimited: string;
  rateLimitCountdown: (label: string, seconds: number) => string;
  pauseQueue: string;
  resumeQueue: string;
  pause: string;
  resume: string;
  decreaseWorker: string;
  increaseWorker: string;
  metricWaiting: string;
  metricRunning: string;
  metricThroughput: string;
  metricPerMin: string;
  metricWaitP95: string;
  sectionQueued: string;
  sectionWorkers: string;
  queuedEmpty: string;
  workerIdle: string;
  workerPaused: string;
  outcomeDone: string;
  outcomeFailed: string;
  chartTitle: string;
  chartAgo: (seconds: number) => string;
  chartNow: string;
  chartSummary: (waiting: number, peak: number, avg: number, bands: number) => string;
  kindLlm: string;
  kindTool: string;
  kindAgent: string;
  kindHuman: string;
  jobStatusQueued: string;
  jobStatusRunning: string;
  jobStatusDone: string;
  jobStatusFailed: string;
  priorityHigh: string;
  priorityNormal: string;
  priorityLow: string;
  srRateLimited: string;
  srPosition: (pos: number, total: number) => string;
  srPriority: (label: string) => string;
  srRetryAttempt: (attempt: number) => string;
  detailClose: string;
  detailWaited: string;
  detailRan: string;
  detailWorker: string;
  detailPriority: string;
  detailAttempts: string;
  detailAttemptValue: (attempt: number, max?: number) => string;
  actionPromote: string;
  actionCancel: string;
  announceRateLimited: string;
  announceRateLimitEnded: string;
  announceBackpressure: (count: number) => string;
  announceFailed: (count: number) => string;
  announceRequeued: string;
}

export interface AgentQueueBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  paused?: boolean;
  defaultPaused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  onConcurrencyChange?: (workers: number) => void;
  minConcurrency?: number;
  maxConcurrency?: number;
  backpressure?: number;
  window?: number;
  openId?: string | null;
  defaultOpenId?: string | null;
  onOpenChange?: (id: string | null, job?: QueueJob) => void;
  onPromote?: (job: QueueJob) => void;
  onCancel?: (job: QueueJob) => void;
  title?: ReactNode;
  name?: ReactNode;
  formatValue?: (value: number) => string;
  formatDuration?: (ms: number) => string;
  labels?: Partial<AgentQueueLabels>;
}

export type AgentQueueProps<TSource = AgentQueueData> = AgentQueueBaseProps &
  DataSourceProps<AgentQueueData, TSource>;
