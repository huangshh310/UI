import { cn } from "@matt-ui/utils";
import { Minus, Pause, Play, Plus } from "lucide-react";
import { QueueBarsIcon } from "./agent-queue.art.js";
import { formatQueueDuration, type QueueSnapshot } from "./agent-queue.model.js";
import type { QueueRateLimit } from "./agent-queue.types.js";
import { queueStyles } from "./agent-queue.variants.js";

function StatusBadge({
  paused,
  rateLimit,
  now,
}: {
  paused: boolean;
  rateLimit: QueueRateLimit | null;
  now: number;
}) {
  if (rateLimit) {
    const left = Math.max(1, Math.ceil((rateLimit.until - now) / 1000));
    return (
      <span className="inline-flex h-6 items-center gap-1.5 rounded-md bg-warning/15 px-2 text-xs font-medium tabular-nums text-warning">
        <span className="size-1.5 rounded-full bg-warning" aria-hidden="true" />
        <span>
          {rateLimit.label ?? "触发限流"} · {left}s
        </span>
      </span>
    );
  }
  if (paused) {
    return (
      <span className="inline-flex h-6 items-center gap-1.5 rounded-md bg-muted px-2 text-xs font-medium text-muted-foreground">
        <span className="size-1.5 rounded-full bg-muted-foreground" aria-hidden="true" />
        <span>已暂停</span>
      </span>
    );
  }
  return (
    <span className="inline-flex h-6 items-center gap-1.5 rounded-md bg-(--q-blue)/12 px-2 text-xs font-medium text-(--q-blue)">
      <span className="size-1.5 rounded-full bg-(--q-blue)" aria-hidden="true" />
      <span>实时</span>
    </span>
  );
}

function ConcurrencyStepper({
  count,
  min,
  max,
  onChange,
}: {
  count: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className={queueStyles.stepper}>
      <button
        type="button"
        aria-label="减少一个工作槽"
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
        {count}
      </span>
      <button
        type="button"
        aria-label="增加一个工作槽"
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
  title: string;
  name?: string;
  paused: boolean;
  rateLimit: QueueRateLimit | null;
  now: number;
  workerCount: number;
  minConcurrency: number;
  maxConcurrency: number;
  onPausedChange?: (paused: boolean) => void;
  onConcurrencyChange?: (workers: number) => void;
}

function QueueControls(p: HeaderProps) {
  if (!p.onPausedChange && !p.onConcurrencyChange) return null;
  return (
    <div className={queueStyles.controls}>
      {p.onPausedChange ? (
        <button
          type="button"
          aria-pressed={p.paused}
          aria-label={p.paused ? "继续队列" : "暂停队列"}
          onClick={() => p.onPausedChange?.(!p.paused)}
          className={queueStyles.controlBtn}
        >
          {p.paused ? (
            <Play className="size-3 fill-current" aria-hidden="true" />
          ) : (
            <Pause className="size-3" aria-hidden="true" />
          )}
          <span>{p.paused ? "继续" : "暂停"}</span>
        </button>
      ) : null}
      {p.onConcurrencyChange ? (
        <ConcurrencyStepper
          count={p.workerCount}
          min={p.minConcurrency}
          max={p.maxConcurrency}
          onChange={p.onConcurrencyChange}
        />
      ) : null}
    </div>
  );
}

export function QueueHeader(p: HeaderProps) {
  return (
    <header className={queueStyles.header}>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <QueueBarsIcon />
        <h2 className="m-0 text-sm font-semibold text-foreground">{p.title}</h2>
        {p.name ? <span className="truncate text-xs text-muted-foreground">{p.name}</span> : null}
        <StatusBadge paused={p.paused} rateLimit={p.rateLimit} now={p.now} />
      </div>
      <QueueControls {...p} />
    </header>
  );
}

export function QueueMetrics({ snap, workerCount }: { snap: QueueSnapshot; workerCount: number }) {
  return (
    <div className={queueStyles.metrics}>
      <div>
        <div className={queueStyles.metricLabel}>等待中</div>
        <div className={cn(queueStyles.metricValue, snap.overBackpressure && "text-warning")}>
          {snap.queued.length}
        </div>
      </div>
      <div>
        <div className={queueStyles.metricLabel}>运行中</div>
        <div className={queueStyles.metricValue}>
          {snap.runningOrdered.length}
          <span className="text-sm font-normal text-muted-foreground">/{workerCount}</span>
        </div>
      </div>
      <div>
        <div className={queueStyles.metricLabel}>吞吐量</div>
        <div className={queueStyles.metricValue}>
          {snap.throughputPerMin}
          <span className="text-xs font-normal text-muted-foreground">/分钟</span>
        </div>
      </div>
      <div>
        <div className={queueStyles.metricLabel}>等待 P95</div>
        <div className={queueStyles.metricValue}>{formatQueueDuration(snap.waitP95Ms)}</div>
      </div>
    </div>
  );
}
