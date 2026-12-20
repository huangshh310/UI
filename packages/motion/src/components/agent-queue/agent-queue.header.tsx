import { cn } from "@matt-ui/utils";
import { Minus, Pause, Play, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { QueueBarsIcon } from "./agent-queue.art.js";
import { formatQueueCount, formatQueueDuration, type QueueSnapshot } from "./agent-queue.model.js";
import type { AgentQueueLabels, QueueRateLimit } from "./agent-queue.types.js";
import { queueStyles } from "./agent-queue.variants.js";

function StatusBadge({
  paused,
  rateLimit,
  now,
  labels,
}: {
  paused: boolean;
  rateLimit: QueueRateLimit | null;
  now: number;
  labels: AgentQueueLabels;
}) {
  if (rateLimit) {
    const left = Math.max(1, Math.ceil((rateLimit.until - now) / 1000));
    return (
      <span className="inline-flex h-6 items-center gap-1.5 rounded-md bg-warning/15 px-2 text-xs font-medium tabular-nums text-warning">
        <span className="size-1.5 rounded-full bg-warning" aria-hidden="true" />
        <span>{labels.rateLimitCountdown(rateLimit.label ?? labels.statusRateLimited, left)}</span>
      </span>
    );
  }
  if (paused) {
    return (
      <span className="inline-flex h-6 items-center gap-1.5 rounded-md bg-muted px-2 text-xs font-medium text-muted-foreground">
        <span className="size-1.5 rounded-full bg-muted-foreground" aria-hidden="true" />
        <span>{labels.statusPaused}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex h-6 items-center gap-1.5 rounded-md bg-(--q-blue)/12 px-2 text-xs font-medium text-(--q-blue)">
      <span className="size-1.5 rounded-full bg-(--q-blue)" aria-hidden="true" />
      <span>{labels.statusLive}</span>
    </span>
  );
}

function ConcurrencyStepper({
  count,
  min,
  max,
  labels,
  formatValue,
  onChange,
}: {
  count: number;
  min: number;
  max: number;
  labels: AgentQueueLabels;
  formatValue?: (value: number) => string;
  onChange: (next: number) => void;
}) {
  return (
    <div className={queueStyles.stepper}>
      <button
        type="button"
        aria-label={labels.decreaseWorker}
        disabled={count <= min}
        onClick={() => onChange(Math.max(min, count - 1))}
        className={queueStyles.stepBtn}
      >
        <Minus className="size-3.5" aria-hidden="true" />
      </button>
      <span
        aria-live="polite"
        className="min-w-6 text-center text-xs font-semibold tabular-nums text-foreground"
      >
        {formatQueueCount(count, formatValue)}
      </span>
      <button
        type="button"
        aria-label={labels.increaseWorker}
        disabled={count >= max}
        onClick={() => onChange(Math.min(max, count + 1))}
        className={queueStyles.stepBtn}
      >
        <Plus className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

interface HeaderProps {
  titleId: string;
  title: ReactNode;
  name?: ReactNode;
  showControls: boolean;
  paused: boolean;
  rateLimit: QueueRateLimit | null;
  now: number;
  workerCount: number;
  minConcurrency: number;
  maxConcurrency: number;
  labels: AgentQueueLabels;
  formatValue?: (value: number) => string;
  onTogglePaused?: () => void;
  onConcurrencyChange?: (workers: number) => void;
}

function QueueControls(p: HeaderProps) {
  if (!p.showControls || (!p.onTogglePaused && !p.onConcurrencyChange)) return null;
  return (
    <div className={queueStyles.controls}>
      {p.onTogglePaused ? (
        <button
          type="button"
          aria-pressed={p.paused}
          aria-label={p.paused ? p.labels.resumeQueue : p.labels.pauseQueue}
          onClick={p.onTogglePaused}
          className={queueStyles.controlBtn}
        >
          {p.paused ? (
            <Play className="size-3 fill-current" aria-hidden="true" />
          ) : (
            <Pause className="size-3" aria-hidden="true" />
          )}
          <span>{p.paused ? p.labels.resume : p.labels.pause}</span>
        </button>
      ) : null}
      {p.onConcurrencyChange ? (
        <ConcurrencyStepper
          count={p.workerCount}
          min={p.minConcurrency}
          max={p.maxConcurrency}
          labels={p.labels}
          formatValue={p.formatValue}
          onChange={p.onConcurrencyChange}
        />
      ) : null}
    </div>
  );
}

export function QueueHeader(p: HeaderProps) {
  return (
    <header data-slot="agent-queue-header" className={queueStyles.header}>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <QueueBarsIcon />
        <h2 id={p.titleId} className="m-0 text-sm font-semibold text-foreground">
          {p.title}
        </h2>
        {p.name ? <span className="truncate text-xs text-muted-foreground">{p.name}</span> : null}
        {p.showControls ? (
          <StatusBadge paused={p.paused} rateLimit={p.rateLimit} now={p.now} labels={p.labels} />
        ) : null}
      </div>
      <QueueControls {...p} />
    </header>
  );
}

export function QueueMetrics({
  snap,
  workerCount,
  labels,
  formatValue,
  formatDuration,
}: {
  snap: QueueSnapshot;
  workerCount: number;
  labels: AgentQueueLabels;
  formatValue?: (value: number) => string;
  formatDuration?: (ms: number) => string;
}) {
  const fmtDur = formatDuration ?? formatQueueDuration;
  return (
    <div data-slot="agent-queue-metrics" className={queueStyles.metrics}>
      <div>
        <div className={queueStyles.metricLabel}>{labels.metricWaiting}</div>
        <div className={cn(queueStyles.metricValue, snap.overBackpressure && "text-warning")}>
          {formatQueueCount(snap.queued.length, formatValue)}
        </div>
      </div>
      <div>
        <div className={queueStyles.metricLabel}>{labels.metricRunning}</div>
        <div className={queueStyles.metricValue}>
          {formatQueueCount(snap.runningOrdered.length, formatValue)}
          <span className="text-sm font-normal text-muted-foreground">
            /{formatQueueCount(workerCount, formatValue)}
          </span>
        </div>
      </div>
      <div>
        <div className={queueStyles.metricLabel}>{labels.metricThroughput}</div>
        <div className={queueStyles.metricValue}>
          {formatQueueCount(snap.throughputPerMin, formatValue)}
          <span className="text-xs font-normal text-muted-foreground">{labels.metricPerMin}</span>
        </div>
      </div>
      <div>
        <div className={queueStyles.metricLabel}>{labels.metricWaitP95}</div>
        <div className={queueStyles.metricValue}>{fmtDur(snap.waitP95Ms)}</div>
      </div>
    </div>
  );
}
