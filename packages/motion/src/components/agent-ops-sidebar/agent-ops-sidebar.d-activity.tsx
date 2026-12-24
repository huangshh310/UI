import { motion } from "motion/react";
import { type KeyboardEvent as ReactKeyboardEvent, useCallback, useRef, useState } from "react";
import {
  computeActivityMetrics,
  computeTooltipLeftPercent,
  formatBarAriaLabel,
  formatHourRange,
  nextHistogramBarIndex,
} from "./agent-ops-sidebar.a-model.js";
import type {
  AgentOpsActivitySummary,
  AgentOpsHourBucket,
  AgentOpsSidebarTextLabels,
} from "./agent-ops-sidebar.types.js";
import { barFillClass, healthDotClass } from "./agent-ops-sidebar.variants.js";

const AXIS_TICKS = ["00", "06", "12", "18", "23"] as const;

function ActivityBarTooltip({
  bucket,
  index,
  total,
  labels,
}: {
  bucket: AgentOpsHourBucket;
  index: number;
  total: number;
  labels: AgentOpsSidebarTextLabels;
}) {
  const leftPercent = computeTooltipLeftPercent(index, total);
  const rangeLabel = bucket.label ?? formatHourRange(bucket.hour);
  const heading = bucket.isCurrent ? `${rangeLabel} · ${labels.nowSuffix}` : rangeLabel;

  return (
    <div
      data-aos-tooltip=""
      style={{ left: `clamp(72px, ${leftPercent}%, calc(100% - 72px))` }}
      className="pointer-events-none absolute bottom-[calc(100%+8px)] z-20 w-36 -translate-x-1/2 rounded-lg bg-popover px-2.5 py-2 text-xs leading-4 text-popover-foreground shadow-md ring-1 ring-border transition-[left,opacity] duration-150"
    >
      <p className="m-0 font-medium text-popover-foreground tabular-nums">{heading}</p>
      <div className="mt-1.5 flex items-center gap-1.5 text-muted-foreground tabular-nums">
        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-[2px] bg-palette-blue" />
        <span>
          {bucket.runs} {labels.runsUnit}
        </span>
      </div>
      <div className="mt-1 flex items-center gap-1.5 text-muted-foreground">
        <span
          aria-hidden="true"
          className={
            bucket.hasRetry
              ? "size-1.5 shrink-0 rounded-[2px] bg-palette-pink"
              : "size-1.5 shrink-0 rounded-[2px] bg-foreground/20"
          }
        />
        <span>{bucket.hasRetry ? labels.withRetriesLabel : labels.noRetriesLabel}</span>
      </div>
    </div>
  );
}

function BarVisualFill({
  bucket,
  maxRuns,
  dimmed,
  reducedMotion,
}: {
  bucket: AgentOpsHourBucket;
  maxRuns: number;
  dimmed: boolean;
  reducedMotion: boolean;
}) {
  const empty = bucket.runs <= 0;
  const ratio = empty ? 1 : Math.max(0.14, bucket.runs / maxRuns);
  const pulse = Boolean(bucket.isCurrent && !empty && !reducedMotion);

  return (
    <span
      style={{ transform: `scaleY(${ratio})` }}
      className={barFillClass(empty, Boolean(bucket.hasRetry), dimmed, Boolean(bucket.isCurrent))}
    >
      {pulse ? (
        <motion.span
          aria-hidden="true"
          className="block size-full rounded-[2px] bg-primary-foreground/35"
          animate={{ opacity: [0.15, 0.55, 0.15] }}
          transition={{ duration: 1.6, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
        />
      ) : null}
    </span>
  );
}

interface HistogramBarButtonProps {
  bucket: AgentOpsHourBucket;
  index: number;
  maxRuns: number;
  activeIndex: number | null;
  rovingIndex: number;
  reducedMotion: boolean;
  labels: AgentOpsSidebarTextLabels;
  onMountButton: (el: HTMLButtonElement | null) => void;
  onActivate: () => void;
  onClear: () => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}

function HistogramBarButton({
  bucket,
  index,
  maxRuns,
  activeIndex,
  rovingIndex,
  reducedMotion,
  labels,
  onMountButton,
  onActivate,
  onClear,
  onKeyDown,
}: HistogramBarButtonProps) {
  const isActive = activeIndex === index;
  const dimmed = activeIndex !== null && !isActive;

  return (
    <button
      ref={onMountButton}
      type="button"
      tabIndex={index === rovingIndex ? 0 : -1}
      aria-label={formatBarAriaLabel(bucket, labels)}
      data-bar-index={index}
      data-retry={bucket.hasRetry ? "true" : undefined}
      data-now={bucket.isCurrent ? "true" : undefined}
      data-on={isActive ? "true" : undefined}
      onMouseEnter={onActivate}
      onMouseLeave={onClear}
      onFocus={onActivate}
      onBlur={onClear}
      onKeyDown={onKeyDown}
      className="relative flex h-12 min-w-0 flex-1 cursor-pointer items-end border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
    >
      <BarVisualFill
        bucket={bucket}
        maxRuns={maxRuns}
        dimmed={dimmed}
        reducedMotion={reducedMotion}
      />
    </button>
  );
}

function ActivityHeader({
  title,
  healthLabel,
  healthTone,
}: {
  title: string;
  healthLabel?: string;
  healthTone: "ok" | "warn" | "bad";
}) {
  return (
    <div className="flex items-center justify-between px-1">
      <span className="text-xs leading-4 font-medium text-muted-foreground">{title}</span>
      {healthLabel ? (
        <span className="flex items-center gap-1.5 text-xs leading-4 font-medium text-foreground">
          <span aria-hidden="true" className={healthDotClass(healthTone)} />
          <span>{healthLabel}</span>
        </span>
      ) : null}
    </div>
  );
}

function ActivitySummaryFooter({
  totalRuns,
  retryCount,
  labels,
}: {
  totalRuns: number;
  retryCount: number;
  labels: AgentOpsSidebarTextLabels;
}) {
  return (
    <>
      <div className="flex items-center justify-between px-1 text-[10px] leading-3 text-muted-foreground tabular-nums">
        {AXIS_TICKS.map((tick) => (
          <span key={tick}>{tick}</span>
        ))}
      </div>
      <div className="flex items-center justify-between px-1 text-xs leading-4 tabular-nums">
        <span className="font-medium text-foreground">
          {totalRuns} {labels.runsUnit}
        </span>
        <span className="text-muted-foreground">
          {retryCount} {labels.retriesUnit}
        </span>
      </div>
    </>
  );
}

interface HistogramFieldsetProps {
  buckets: readonly AgentOpsHourBucket[];
  maxRuns: number;
  reducedMotion: boolean;
  labels: AgentOpsSidebarTextLabels;
}

function useHistogramNavigation(count: number) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [rovingIndex, setRovingIndex] = useState(() => Math.max(0, count - 1));
  const barRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = useCallback(
    (index: number, event: ReactKeyboardEvent<HTMLButtonElement>) => {
      if (event.key === "Escape") {
        setActiveIndex(null);
        return;
      }
      const next = nextHistogramBarIndex(event.key, index, count);
      if (next === null) return;
      event.preventDefault();
      setRovingIndex(next);
      setActiveIndex(next);
      barRefs.current[next]?.focus();
    },
    [count],
  );

  const registerButton = useCallback((idx: number, el: HTMLButtonElement | null) => {
    barRefs.current[idx] = el;
  }, []);

  return {
    activeIndex,
    rovingIndex,
    setActiveIndex,
    setRovingIndex,
    handleKeyDown,
    registerButton,
  };
}

function HistogramFieldset({ buckets, maxRuns, reducedMotion, labels }: HistogramFieldsetProps) {
  const nav = useHistogramNavigation(buckets.length);
  const activeBucket = nav.activeIndex === null ? undefined : buckets[nav.activeIndex];

  return (
    <fieldset aria-label={labels.histogramLabel} className="relative m-0 border-0 p-0 px-1">
      {activeBucket && nav.activeIndex !== null ? (
        <ActivityBarTooltip
          bucket={activeBucket}
          index={nav.activeIndex}
          total={buckets.length}
          labels={labels}
        />
      ) : null}
      <div className="flex h-12 w-full items-end gap-[2px]">
        {buckets.map((bucket, idx) => (
          <HistogramBarButton
            key={bucket.hour}
            bucket={bucket}
            index={idx}
            maxRuns={maxRuns}
            activeIndex={nav.activeIndex}
            rovingIndex={nav.rovingIndex}
            reducedMotion={reducedMotion}
            labels={labels}
            onMountButton={(el) => nav.registerButton(idx, el)}
            onActivate={() => {
              nav.setRovingIndex(idx);
              nav.setActiveIndex(idx);
            }}
            onClear={() => nav.setActiveIndex((prev) => (prev === idx ? null : prev))}
            onKeyDown={(event) => nav.handleKeyDown(idx, event)}
          />
        ))}
      </div>
    </fieldset>
  );
}

export interface ActivityHistogramSectionProps {
  activity: AgentOpsActivitySummary;
  extraRuns: number;
  reducedMotion: boolean;
  labels: AgentOpsSidebarTextLabels;
}

export function ActivityHistogramSection({
  activity,
  extraRuns,
  reducedMotion,
  labels,
}: ActivityHistogramSectionProps) {
  const metrics = computeActivityMetrics(activity, extraRuns);
  const title = activity.title ?? labels.activityGroupLabel;

  return (
    <section aria-label={title} className="flex shrink-0 flex-col gap-1.5">
      <ActivityHeader
        title={title}
        healthLabel={activity.healthLabel}
        healthTone={activity.healthTone ?? "ok"}
      />
      <HistogramFieldset
        buckets={metrics.buckets}
        maxRuns={metrics.maxRuns}
        reducedMotion={reducedMotion}
        labels={labels}
      />
      <ActivitySummaryFooter
        totalRuns={metrics.totalRuns}
        retryCount={metrics.retryCount}
        labels={labels}
      />
    </section>
  );
}
