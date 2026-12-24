import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatWmClock, wmPercent } from "./workflow-monitor.a-model.js";
import { WmAgentPixelMark } from "./workflow-monitor.b-page.js";
import type { MonitorPhaseKind, WorkflowMonitorLabels } from "./workflow-monitor.types.js";
import { wmPhaseDotColorClass } from "./workflow-monitor.variants.js";

export function WmTimeAxis({
  ticks,
  from,
  to,
  now,
}: {
  ticks: readonly number[];
  from: number;
  to: number;
  now: number;
}) {
  const nowPct = wmPercent(now, from, to);
  return (
    <div className="relative mb-3 flex h-8 items-center justify-between border-b border-border/50 text-[11px] text-muted-foreground tabular-nums select-none">
      {ticks.map((ts) => (
        <span key={ts}>{formatWmClock(ts)}</span>
      ))}
      <span
        data-wm-now-chip=""
        style={{ left: `${Math.min(92, Math.max(8, nowPct))}%` }}
        className="pointer-events-none absolute top-0.5 z-10 -translate-x-1/2 rounded-md bg-foreground px-2 py-0.5 text-[11px] leading-4 font-medium text-background shadow-xs transition-[left] duration-150 ease-linear motion-reduce:transition-none"
      >
        {formatWmClock(now)}
      </span>
    </div>
  );
}

export function WmTimelineGrid({ nowPct }: { nowPct: number }) {
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-6">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span key={i} className="border-l border-dashed border-border/55 first:border-l-0" />
        ))}
      </div>
      <span
        aria-hidden="true"
        style={{ left: `${nowPct}%` }}
        className="pointer-events-none absolute inset-y-0 w-px bg-palette-purple/45 transition-[left] duration-150 ease-linear motion-reduce:transition-none"
      />
    </>
  );
}

function WmRangeShiftButtons({
  labels,
  onShift,
}: {
  labels: WorkflowMonitorLabels;
  onShift: (dir: -1 | 1) => void;
}) {
  return (
    <div className="flex items-center gap-0.5">
      <button
        type="button"
        aria-label={labels.prevRangeLabel}
        onClick={() => onShift(-1)}
        className="inline-flex size-5 cursor-pointer items-center justify-center rounded border-0 bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground"
      >
        <ChevronLeft size={13} strokeWidth={1.8} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={labels.nextRangeLabel}
        onClick={() => onShift(1)}
        className="inline-flex size-5 cursor-pointer items-center justify-center rounded border-0 bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground"
      >
        <ChevronRight size={13} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </div>
  );
}

export function WmTimelineFooter({
  usedKinds,
  from,
  to,
  labels,
  onShift,
}: {
  usedKinds: readonly MonitorPhaseKind[];
  from: number;
  to: number;
  labels: WorkflowMonitorLabels;
  onShift?: (dir: -1 | 1) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-[11.5px] leading-4 text-muted-foreground">
      <div data-wm-legend="" className="flex flex-wrap items-center gap-3">
        {usedKinds.map((kind) => (
          <span key={kind} data-legend-kind={kind} className="inline-flex items-center gap-1.5">
            {kind === "agent" ? (
              <WmAgentPixelMark busy={false} reducedMotion />
            ) : (
              <span
                aria-hidden="true"
                className={cn("size-1.5 rounded-full", wmPhaseDotColorClass(kind))}
              />
            )}
            <span>{labels.phaseLabels[kind]}</span>
          </span>
        ))}
      </div>
      <div className="flex items-center gap-1.5 tabular-nums">
        <span>
          {formatWmClock(from)} – {formatWmClock(to)}
        </span>
        {onShift ? <WmRangeShiftButtons labels={labels} onShift={onShift} /> : null}
      </div>
    </div>
  );
}
