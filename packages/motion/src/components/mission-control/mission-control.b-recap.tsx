"use client";

import { cn } from "@matt-ui/utils";
import { CheckCircle2, Clock3, XCircle } from "lucide-react";
import { useId, useMemo, useState } from "react";
import {
  buildRecapCurve,
  countEventKinds,
  formatClockHHMM,
  RECAP_SAMPLES,
  type RecapDotPoint,
  type RecapKindTotals,
} from "./mission-control.a-model.js";
import type {
  MissionControlEvent,
  MissionControlLabels,
  MissionControlSurface,
} from "./mission-control.types.js";
import {
  MISSION_FOCUS_RING,
  MISSION_RECAP_DOT_TONE,
  missionPanelClass,
  missionTrayClass,
} from "./mission-control.variants.js";

const GRID_Y = [24, 48, 72] as const;

interface RecapHeaderProps {
  sinceText: string;
  durationMinutes: number;
  totals: RecapKindTotals;
  labels: MissionControlLabels;
}

function RecapHeader({ sinceText, durationMinutes, totals, labels }: RecapHeaderProps) {
  return (
    <div
      data-slot="mission-recap-header"
      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[13px] font-medium text-foreground">{labels.recapTitle}</span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {labels.recapSince(sinceText)}
        </span>
        <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
          {labels.recapDuration(durationMinutes)}
        </span>
      </div>
      <div className="flex items-center gap-3 text-xs tabular-nums">
        <span className="inline-flex items-center gap-1 text-muted-foreground">
          <CheckCircle2 aria-hidden="true" className="size-3.5 text-success" />
          <span>{labels.recapDone}</span>
          <strong className="font-medium text-foreground">{totals.done}</strong>
        </span>
        <span className="inline-flex items-center gap-1 text-muted-foreground">
          <Clock3 aria-hidden="true" className="size-3.5 text-warning" />
          <span>{labels.recapNeeds}</span>
          <strong className="font-medium text-foreground">{totals.needs}</strong>
        </span>
        <span className="inline-flex items-center gap-1 text-muted-foreground">
          <XCircle aria-hidden="true" className="size-3.5 text-destructive" />
          <span>{labels.recapFailed}</span>
          <strong className="font-medium text-foreground">{totals.failed}</strong>
        </span>
      </div>
    </div>
  );
}

interface RecapSvgLayerProps {
  linePath: string;
  nowPercent: number;
}

function RecapGridLines() {
  return (
    <>
      {GRID_Y.map((y) => (
        <line
          key={y}
          x1="0"
          x2={RECAP_SAMPLES}
          y1={y}
          y2={y}
          stroke="currentColor"
          strokeOpacity="0.12"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </>
  );
}

function RecapSvgLayer({ linePath, nowPercent }: RecapSvgLayerProps) {
  const gradId = useId();
  const nowX = (nowPercent / 100) * RECAP_SAMPLES;
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${RECAP_SAMPLES} 96`}
      preserveAspectRatio="none"
      className="block size-full overflow-visible"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.14" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.01" />
        </linearGradient>
      </defs>
      <RecapGridLines />
      <path d={`${linePath}V96H0Z`} fill={`url(#${gradId})`} className="text-foreground" />
      <path
        d={linePath}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.5"
        strokeWidth="1.5"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className="text-foreground"
      />
      <line
        x1={nowX}
        x2={nowX}
        y1="6"
        y2="94"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeDasharray="3 2"
        vectorEffect="non-scaling-stroke"
        className="text-info"
      />
    </svg>
  );
}

interface RecapDotButtonProps {
  dot: RecapDotPoint;
  active: boolean;
  onActivate: (dot: RecapDotPoint | null) => void;
}

function RecapDotButton({ dot, active, onActivate }: RecapDotButtonProps) {
  return (
    <button
      type="button"
      data-slot="mission-recap-dot"
      data-kind={dot.event.kind}
      aria-label={`${dot.time} · ${dot.event.title}`}
      onMouseEnter={() => onActivate(dot)}
      onMouseLeave={() => onActivate(null)}
      onFocus={() => onActivate(dot)}
      onBlur={() => onActivate(null)}
      style={{ left: `${dot.leftPercent}%`, top: `${dot.topPx}px` }}
      className={cn(
        "absolute m-0 inline-flex size-5 -translate-x-1/2 -translate-y-1/2 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-transparent p-0",
        MISSION_FOCUS_RING,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "block size-2 rounded-full ring-2 ring-card transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
          MISSION_RECAP_DOT_TONE[dot.event.kind],
          active && "scale-[1.6]",
        )}
      />
    </button>
  );
}

interface RecapDotsProps {
  dots: readonly RecapDotPoint[];
  activeId: string | null;
  onActivate: (dot: RecapDotPoint | null) => void;
}

function RecapEventDots({ dots, activeId, onActivate }: RecapDotsProps) {
  const activeDot = activeId ? dots.find((d) => d.event.id === activeId) : undefined;
  return (
    <>
      {dots.map((dot) => (
        <RecapDotButton
          key={dot.event.id}
          dot={dot}
          active={dot.event.id === activeId}
          onActivate={onActivate}
        />
      ))}
      {activeDot ? (
        <span
          data-slot="mission-recap-tooltip"
          style={{
            left: `clamp(6.5rem, ${activeDot.leftPercent}%, calc(100% - 6.5rem))`,
            top: `${Math.max(12, activeDot.topPx - 14)}px`,
          }}
          className="pointer-events-none absolute z-10 max-w-[min(90%,16rem)] -translate-x-1/2 -translate-y-full truncate rounded-md bg-foreground px-2 py-1 text-[11px] leading-3.5 font-medium text-background shadow-sm tabular-nums"
        >
          {activeDot.time} · {activeDot.event.title}
        </span>
      ) : null}
    </>
  );
}

export interface MissionRecapStripProps {
  since: number;
  until: number;
  clockNow: number;
  events: readonly MissionControlEvent[];
  surface: MissionControlSurface;
  labels: MissionControlLabels;
  onHoverAgent: (agentId: string | null) => void;
}

export function MissionRecapStrip(props: MissionRecapStripProps) {
  const { since, until, clockNow, events, surface, labels, onHoverAgent } = props;
  const [activeId, setActiveId] = useState<string | null>(null);
  const { linePath, dots } = useMemo(
    () => buildRecapCurve(events, since, until),
    [events, since, until],
  );
  const totals = useMemo(() => countEventKinds(events), [events]);
  const durationMinutes = Math.max(1, Math.round((until - since) / 60_000));
  const nowRatio = Math.max(0.02, Math.min(0.98, (clockNow - since) / Math.max(1, until - since)));

  function handleActivate(dot: RecapDotPoint | null) {
    setActiveId(dot?.event.id ?? null);
    onHoverAgent(dot?.event.agent ?? null);
  }

  return (
    <div data-slot="mission-recap" className={missionTrayClass(surface)}>
      <RecapHeader
        sinceText={formatClockHHMM(since)}
        durationMinutes={durationMinutes}
        totals={totals}
        labels={labels}
      />
      <div className={missionPanelClass(surface, "px-3 pt-2 pb-2.5")}>
        <div className="relative h-24 w-full text-muted-foreground">
          <RecapSvgLayer linePath={linePath} nowPercent={nowRatio * 100} />
          <RecapEventDots dots={dots} activeId={activeId} onActivate={handleActivate} />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
          <span>{formatClockHHMM(since)}</span>
          <span className="inline-flex items-center gap-1 text-info">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-info" />
            {labels.recapNow} · {formatClockHHMM(until)}
          </span>
        </div>
      </div>
    </div>
  );
}
