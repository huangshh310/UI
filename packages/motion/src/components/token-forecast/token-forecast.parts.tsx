"use client";

import { Sparkles } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { CHART_W, type ForecastGeometry } from "./token-forecast.model.js";
import type {
  ForecastEvent,
  ForecastPeriodOption,
  TokenForecastLabels,
} from "./token-forecast.types.js";
import { tkfSwitchBtn } from "./token-forecast.variants.js";

const EASE = [0.22, 1, 0.36, 1] as const;

export const ForecastHeader = ({
  titleId,
  title,
  periodGroupLabel,
  periods,
  activePeriod,
  onPeriodChange,
}: {
  titleId: string;
  title: ReactNode;
  periodGroupLabel: string;
  periods?: readonly ForecastPeriodOption[];
  activePeriod: string;
  onPeriodChange: (id: string) => void;
}) => (
  <div
    data-slot="token-forecast-header"
    className="flex flex-wrap items-center justify-between gap-2 group-data-[surface=classic]/tkf:px-2.5 group-data-[surface=classic]/tkf:pt-1.5"
  >
    <p id={titleId} className="m-0 text-base font-medium text-foreground">
      {title}
    </p>
    {periods && periods.length > 1 && (
      <fieldset
        aria-label={periodGroupLabel}
        data-slot="token-forecast-periods"
        className="m-0 inline-flex items-center gap-1 border-0 p-0"
      >
        {periods.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === activePeriod}
            data-active={p.id === activePeriod}
            onClick={() => onPeriodChange(p.id)}
            className={tkfSwitchBtn}
          >
            {p.label}
          </button>
        ))}
      </fieldset>
    )}
  </div>
);

export const EventTooltip = ({ geo, ev }: { geo: ForecastGeometry; ev: ForecastEvent }) => {
  const c = geo.coords[ev.at];
  const base = c?.point.value ?? 0;
  const growth = base > 0 ? Math.round(((geo.usedNow - base) / base) * 100) : null;
  const xPct = c ? (c.x / CHART_W) * 100 : 50;
  return (
    <div
      data-slot="token-forecast-tooltip"
      style={{
        left: `${Math.max(8, Math.min(92, xPct))}%`,
        transform: xPct > 58 ? "translateX(-100%)" : "translateX(0%)",
      }}
      className="pointer-events-none absolute top-8 z-20 min-w-36 rounded-xl border border-border/80 bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md"
    >
      <p className="m-0 font-semibold text-foreground">{ev.label}</p>
      <p className="m-0 mt-0.5 text-muted-foreground">
        {c?.point.label}
        {growth !== null && <strong className="ms-1.5 text-foreground">+{growth}%</strong>}
      </p>
    </div>
  );
};

const PointBandsLegend = ({
  mid,
  low,
  high,
  format,
  labels,
}: {
  mid: number;
  low: number;
  high: number;
  format: (n: number) => string;
  labels: Pick<TokenForecastLabels, "likely" | "possible">;
}) => {
  const pLo = Math.max(0, mid - (mid - low) * 2);
  const pHi = mid + (high - mid) * 2;
  return (
    <div className="mt-1.5 grid gap-1 border-t border-border/70 pt-1.5 text-[11px] whitespace-nowrap text-muted-foreground">
      <span className="flex items-center gap-1.5">
        <span aria-hidden="true" className="size-2 rounded-[2px] bg-(--ui-context-file)/55" />
        <span>
          {labels.likely}：{format(low)} – {format(high)}
        </span>
      </span>
      <span className="flex items-center gap-1.5">
        <span aria-hidden="true" className="size-2 rounded-[2px] bg-(--ui-context-user)/35" />
        <span>
          {labels.possible}：{format(pLo)} – {format(pHi)}
        </span>
      </span>
    </div>
  );
};

export const PointTooltip = ({
  geo,
  idx,
  format,
  unit,
  labels,
}: {
  geo: ForecastGeometry;
  idx: number;
  format: (n: number) => string;
  unit: string;
  labels: Pick<TokenForecastLabels, "likely" | "possible">;
}) => {
  const coord = geo.coords[idx];
  const pt = coord?.point;
  if (!pt || !coord) return null;
  const mid = pt.forecast ?? pt.value ?? 0;
  const showBands = idx > geo.nowIdx && pt.low !== undefined && pt.high !== undefined;
  const xPct = (coord.x / CHART_W) * 100;

  return (
    <div
      data-slot="token-forecast-tooltip"
      style={{
        left: `${Math.max(6, Math.min(94, xPct))}%`,
        transform: xPct > 56 ? "translateX(calc(-100% - 8px))" : "translateX(8px)",
      }}
      className="pointer-events-none absolute top-9 z-20 min-w-40 rounded-xl border border-border/80 bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md"
    >
      <p className="m-0 font-semibold text-foreground">
        {pt.label} · {format(mid)} {unit}
      </p>
      {showBands && (
        <PointBandsLegend mid={mid} low={pt.low!} high={pt.high!} format={format} labels={labels} />
      )}
    </div>
  );
};

const ForecastAreaFill = ({
  geo,
  gradId,
  stripeId,
  fanMaskId,
  animKey,
  reducedMotion,
}: {
  geo: ForecastGeometry;
  gradId: string;
  stripeId: string;
  fanMaskId: string;
  animKey: string;
  reducedMotion: boolean;
}) => (
  <>
    {geo.baseAreaPath && (
      <g>
        <path d={geo.baseAreaPath} fill={`url(#${gradId})`} />
        <path d={geo.baseAreaPath} fill={`url(#${stripeId})`} />
      </g>
    )}
    {geo.accentAreaPath && (
      <g>
        <path d={geo.accentAreaPath} fill={`url(#${gradId})`} />
        <path d={geo.accentAreaPath} fill={`url(#${stripeId})`} />
      </g>
    )}
    <motion.g
      key={`fans-${animKey}`}
      mask={`url(#${fanMaskId})`}
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.55, delay: 0.25 }}
    >
      {geo.possibleFanPath && (
        <path d={geo.possibleFanPath} fill="var(--ui-context-user)" fillOpacity="0.11" />
      )}
      {geo.likelyFanPath && (
        <path d={geo.likelyFanPath} fill="var(--ui-context-file)" fillOpacity="0.2" />
      )}
    </motion.g>
  </>
);

const AnimatedStroke = ({
  pathKey,
  d,
  stroke,
  width,
  dashed,
  delay,
  reducedMotion,
}: {
  pathKey: string;
  d: string;
  stroke: string;
  width: number;
  dashed?: boolean;
  delay: number;
  reducedMotion: boolean;
}) => (
  <>
    {!dashed && <path d={d} fill="none" stroke="var(--ui-card)" strokeWidth="5" />}
    <motion.path
      key={pathKey}
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeDasharray={dashed ? "4 3" : undefined}
      strokeLinecap="round"
      initial={reducedMotion ? false : { pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.65, delay, ease: EASE }}
    />
  </>
);

export const ForecastSvgPaths = (p: {
  geo: ForecastGeometry;
  gradId: string;
  stripeId: string;
  fanMaskId: string;
  animKey: string;
  reducedMotion: boolean;
}) => (
  <>
    <ForecastAreaFill {...p} />
    {p.geo.baseHistPath && (
      <AnimatedStroke
        pathKey={`base-${p.animKey}`}
        d={p.geo.baseHistPath}
        stroke="var(--ui-muted-foreground)"
        width={2}
        delay={0}
        reducedMotion={p.reducedMotion}
      />
    )}
    {p.geo.accentHistPath && (
      <AnimatedStroke
        pathKey={`acc-${p.animKey}`}
        d={p.geo.accentHistPath}
        stroke="var(--ui-context-user)"
        width={2}
        delay={0.3}
        reducedMotion={p.reducedMotion}
      />
    )}
    {p.geo.forecastLinePath && (
      <AnimatedStroke
        pathKey={`fc-${p.animKey}`}
        d={p.geo.forecastLinePath}
        stroke="var(--ui-context-file)"
        width={1.6}
        dashed
        delay={0.45}
        reducedMotion={p.reducedMotion}
      />
    )}
  </>
);

export const ForecastEventPins = ({
  geo,
  events,
  onHover,
  onSelect,
}: {
  geo: ForecastGeometry;
  events: readonly ForecastEvent[];
  onHover: (ev: ForecastEvent) => void;
  onSelect?: (ev: ForecastEvent) => void;
}) => (
  <>
    {events.map((ev) => {
      const c = geo.coords[ev.at];
      if (!c) return null;
      return (
        <button
          key={`${ev.at}-${ev.label}`}
          type="button"
          data-slot="token-forecast-event-pin"
          aria-label={ev.label}
          onMouseEnter={() => onHover(ev)}
          onFocus={() => onHover(ev)}
          onClick={() => onSelect?.(ev)}
          style={{ left: `${(c.x / CHART_W) * 100}%` }}
          className="absolute top-0 z-10 inline-flex size-6 -translate-x-1/2 cursor-pointer items-center justify-center rounded-md border border-border bg-card text-foreground shadow-xs transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring group-data-[surface=classic]/tkf:rounded-full"
        >
          {ev.logo ?? <Sparkles className="size-3.5 text-(--ui-context-user)" aria-hidden="true" />}
        </button>
      );
    })}
  </>
);
