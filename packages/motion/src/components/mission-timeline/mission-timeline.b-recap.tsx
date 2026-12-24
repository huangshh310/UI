import { Activity } from "lucide-react";
import { useId, useMemo, useState } from "react";
import {
  computeRecapCounts,
  formatClockHHMM,
  formatDurationBadge,
  type RecapCounts,
} from "./mission-timeline.a-model.js";
import type {
  MissionTimelineAgent,
  MissionTimelineEvent,
  MissionTimelineLabels,
  MissionTimelineSurface,
} from "./mission-timeline.types.js";
import { mtCardClass, mtRecapDotClass } from "./mission-timeline.variants.js";

const SAMPLES = 240;
const HEIGHT = 96;
const BASELINE = 88;
const GRID_Y = [20, 42, 64, 88] as const;

interface CurveDot {
  event: MissionTimelineEvent;
  leftPct: number;
  topPx: number;
}
interface CurveGeometry {
  linePath: string;
  areaPath: string;
  dots: CurveDot[];
}

function buildCurveGeometry(
  events: readonly MissionTimelineEvent[],
  since: number,
  now: number,
): CurveGeometry {
  const span = Math.max(1, now - since);
  const heights = new Float64Array(SAMPLES + 1);
  const clamped = events.map((event) => ({
    event,
    ratio: Math.min(1, Math.max(0, (event.at - since) / span)),
  }));
  for (const { event, ratio } of clamped) {
    const peak = Math.round(ratio * SAMPLES);
    const amp = 46 + Math.min(26, (event.weight ?? 1) * 14);
    for (let i = Math.max(0, peak - 24); i <= Math.min(SAMPLES, peak + 24); i += 1) {
      const d = (i - peak) / 7;
      heights[i] = heights[i]! + amp * Math.exp(-0.5 * d * d);
    }
  }
  const scale = 72 / Math.max(76, ...heights);
  let linePath = "";
  for (let i = 0; i <= SAMPLES; i += 1) {
    heights[i] = BASELINE - heights[i]! * scale;
    linePath += `${i === 0 ? "M" : "L"}${i} ${heights[i]!.toFixed(2)}`;
  }
  const dots = clamped.map(({ event, ratio }) => {
    const idx = Math.round(ratio * SAMPLES);
    return { event, leftPct: (idx / SAMPLES) * 100, topPx: heights[idx]! };
  });
  return { linePath, areaPath: `${linePath}L${SAMPLES} ${HEIGHT}L0 ${HEIGHT}Z`, dots };
}

interface RecapHeaderProps {
  since: number;
  now: number;
  counts: RecapCounts;
  labels: MissionTimelineLabels;
}

function RecapHeader({ since, now, counts, labels }: RecapHeaderProps) {
  const stats = [
    { key: "done", dot: "bg-success", label: labels.recapDone, value: counts.done },
    { key: "needs", dot: "bg-warning", label: labels.recapNeeds, value: counts.needs },
    { key: "failed", dot: "bg-destructive", label: labels.recapFailed, value: counts.failed },
  ];
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-foreground">
          <Activity size={14} aria-hidden="true" className="text-info" />
          {labels.recapTitle}
        </span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {labels.recapSince(formatClockHHMM(since))}
        </span>
        <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
          {formatDurationBadge(Math.max(0, now - since))}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
        {stats.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1.5 text-muted-foreground">
            <span aria-hidden="true" className={`size-1.5 rounded-full ${s.dot}`} />
            {s.label}
            <strong className="font-medium text-foreground">{s.value}</strong>
          </span>
        ))}
      </div>
    </div>
  );
}

interface RecapSvgProps {
  linePath: string;
  areaPath: string;
}

function RecapSvg({ linePath, areaPath }: RecapSvgProps) {
  const gradientId = useId();
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${SAMPLES} ${HEIGHT}`}
      preserveAspectRatio="none"
      className="block size-full overflow-visible"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.16" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.01" />
        </linearGradient>
      </defs>
      {GRID_Y.map((y) => (
        <line
          key={y}
          x1="0"
          x2={SAMPLES}
          y1={y}
          y2={y}
          className="stroke-border/80"
          strokeWidth="1"
          strokeDasharray="2 3"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      <path d={areaPath} fill={`url(#${gradientId})`} className="text-info" />
      <path
        d={linePath}
        fill="none"
        className="stroke-info"
        strokeWidth="1.5"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

interface RecapTooltipProps {
  dot: CurveDot;
  agentName?: string;
}

function RecapTooltip({ dot, agentName }: RecapTooltipProps) {
  return (
    <span
      data-slot="mission-timeline-recap-tooltip"
      className="pointer-events-none absolute z-10 max-w-[min(92%,20rem)] -translate-x-1/2 -translate-y-full truncate rounded-md bg-foreground px-2.5 py-1 text-[11px] leading-4 text-background shadow-md"
      style={{
        left: `clamp(5.5rem, ${dot.leftPct.toFixed(2)}%, calc(100% - 5.5rem))`,
        top: Math.max(26, dot.topPx - 10),
      }}
    >
      {formatClockHHMM(dot.event.at)}
      {agentName ? ` · ${agentName}` : ""} · {dot.event.title}
    </span>
  );
}

interface RecapCanvasProps {
  geometry: CurveGeometry;
  activeId: string | null;
  hoveredAgentId: string | null;
  agentNames: ReadonlyMap<string, string>;
  onActivate: (event: MissionTimelineEvent) => void;
  onDeactivate: () => void;
}

function RecapCanvas(props: RecapCanvasProps) {
  const { geometry, activeId, hoveredAgentId, agentNames, onActivate, onDeactivate } = props;
  const activeDot = activeId ? geometry.dots.find((d) => d.event.id === activeId) : undefined;
  return (
    <div className="relative mt-3 h-24 w-full">
      <RecapSvg linePath={geometry.linePath} areaPath={geometry.areaPath} />
      {geometry.dots.map((dot) => {
        const isMatch = hoveredAgentId !== null && dot.event.agent === hoveredAgentId;
        const isDimmed = hoveredAgentId !== null && dot.event.agent !== hoveredAgentId;
        return (
          <button
            key={dot.event.id}
            type="button"
            data-slot="mission-timeline-recap-dot"
            data-event-kind={dot.event.kind}
            aria-label={`${formatClockHHMM(dot.event.at)} ${dot.event.title}`}
            className="absolute m-0 inline-flex size-5 -translate-x-1/2 -translate-y-1/2 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:outline-ring"
            style={{ left: `${dot.leftPct.toFixed(2)}%`, top: dot.topPx }}
            onMouseEnter={() => onActivate(dot.event)}
            onMouseLeave={onDeactivate}
            onFocus={() => onActivate(dot.event)}
            onBlur={onDeactivate}
          >
            <span
              className={mtRecapDotClass(
                dot.event.kind,
                activeId === dot.event.id || isMatch,
                isDimmed,
              )}
            />
          </button>
        );
      })}
      {activeDot ? (
        <RecapTooltip
          dot={activeDot}
          agentName={activeDot.event.agent ? agentNames.get(activeDot.event.agent) : undefined}
        />
      ) : null}
    </div>
  );
}

export interface TimelineRecapStripProps {
  surface: MissionTimelineSurface;
  since: number;
  now: number;
  events: readonly MissionTimelineEvent[];
  agents: readonly MissionTimelineAgent[];
  hoveredAgentId: string | null;
  onHoverAgent: (agentId: string | null) => void;
  labels: MissionTimelineLabels;
}

export function TimelineRecapStrip(props: TimelineRecapStripProps) {
  const { surface, since, now, events, agents, hoveredAgentId, onHoverAgent, labels } = props;
  const [activeId, setActiveId] = useState<string | null>(null);
  const counts = useMemo(() => computeRecapCounts(events), [events]);
  const geometry = useMemo(() => buildCurveGeometry(events, since, now), [events, since, now]);
  const agentNames = useMemo(() => new Map(agents.map((a) => [a.id, a.name])), [agents]);
  const midTime = since + Math.round((now - since) / 2);

  return (
    <section
      aria-label={labels.recapTitle}
      data-slot="mission-timeline-recap"
      className={mtCardClass(surface, "px-4 py-3")}
    >
      <RecapHeader since={since} now={now} counts={counts} labels={labels} />
      <RecapCanvas
        geometry={geometry}
        activeId={activeId}
        hoveredAgentId={hoveredAgentId}
        agentNames={agentNames}
        onActivate={(event) => {
          setActiveId(event.id);
          onHoverAgent(event.agent ?? null);
        }}
        onDeactivate={() => {
          setActiveId(null);
          onHoverAgent(null);
        }}
      />
      <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
        <span>{formatClockHHMM(since)}</span>
        <span>{formatClockHHMM(midTime)}</span>
        <span>{formatClockHHMM(now)}</span>
      </div>
    </section>
  );
}
