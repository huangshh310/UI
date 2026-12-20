"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";
import { ForecastCoordItem, ForecastSvgDefs, ForecastSvgGrid } from "./token-forecast.kpi.js";
import {
  CHART_H,
  CHART_W,
  PAD_B,
  PAD_L,
  PAD_R,
  PAD_T,
  type ForecastGeometry,
} from "./token-forecast.model.js";
import {
  EventTooltip,
  ForecastEventPins,
  ForecastSvgPaths,
  PointTooltip,
} from "./token-forecast.parts.js";
import type { ForecastEvent, TokenForecastLabels } from "./token-forecast.types.js";

export interface ChartSvgProps {
  geo: ForecastGeometry;
  events: readonly ForecastEvent[];
  hoveredIdx: number | null;
  hoveredEvent: ForecastEvent | null;
  format: (n: number) => string;
  unit: string;
  labels: Pick<TokenForecastLabels, "likely" | "possible">;
  onHoverIdx: (idx: number | null) => void;
  onHoverEvent: (ev: ForecastEvent | null) => void;
  onSelectEvent?: (ev: ForecastEvent) => void;
}

const ForecastEventStems = ({
  geo,
  events,
  bottomY,
}: {
  geo: ForecastGeometry;
  events: readonly ForecastEvent[];
  bottomY: number;
}) => (
  <>
    {events.map((ev) => {
      const c = geo.coords[ev.at];
      if (!c) return null;
      return (
        <g key={`stem-${ev.at}-${ev.label}`}>
          <line
            x1={c.x}
            y1={PAD_T - 10}
            x2={c.x}
            y2={bottomY}
            stroke="var(--ui-muted-foreground)"
            strokeOpacity="0.35"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
          <circle
            cx={c.x}
            cy={c.y}
            r="3"
            fill="var(--ui-card)"
            stroke="var(--ui-context-user)"
            strokeWidth="1.6"
          />
        </g>
      );
    })}
  </>
);

const ForecastNowMarker = ({
  geo,
  bottomY,
  reducedMotion,
}: {
  geo: ForecastGeometry;
  bottomY: number;
  reducedMotion: boolean;
}) => {
  const nowCoord = geo.nowIdx >= 0 ? geo.coords[geo.nowIdx] : undefined;
  if (!nowCoord) return null;
  return (
    <g>
      <line
        x1={nowCoord.x}
        y1={PAD_T - 8}
        x2={nowCoord.x}
        y2={bottomY}
        stroke="var(--ui-context-file)"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      <polygon
        points={`${nowCoord.x - 4},${PAD_T - 14} ${nowCoord.x + 4},${PAD_T - 14} ${nowCoord.x},${PAD_T - 8}`}
        fill="var(--ui-card)"
        stroke="var(--ui-foreground)"
        strokeWidth="1.2"
      />
      {!reducedMotion && (
        <motion.circle
          cx={nowCoord.x}
          cy={nowCoord.y}
          r="5"
          fill="var(--ui-context-user)"
          animate={{ r: [4.5, 9], opacity: [0.35, 0] }}
          transition={{ duration: 1.8, repeat: Number.POSITIVE_INFINITY, ease: "easeOut" }}
        />
      )}
      <circle cx={nowCoord.x} cy={nowCoord.y} r="3.5" fill="var(--ui-context-user)" />
    </g>
  );
};

const ForecastHoverGuide = ({
  geo,
  hoveredIdx,
  bottomY,
}: {
  geo: ForecastGeometry;
  hoveredIdx: number | null;
  bottomY: number;
}) => {
  const coord = hoveredIdx !== null ? geo.coords[hoveredIdx] : undefined;
  if (!coord) return null;
  const stroke = hoveredIdx! > geo.nowIdx ? "var(--ui-context-file)" : "var(--ui-context-user)";
  return (
    <g className="pointer-events-none">
      <line
        x1={coord.x}
        y1={PAD_T}
        x2={coord.x}
        y2={bottomY}
        stroke="var(--ui-foreground)"
        strokeOpacity="0.32"
        strokeWidth="1"
        strokeDasharray="2 3"
      />
      <circle
        cx={coord.x}
        cy={coord.y}
        r="4.2"
        fill="var(--ui-card)"
        stroke={stroke}
        strokeWidth="2"
      />
    </g>
  );
};

interface SvgNodesProps {
  geo: ForecastGeometry;
  bottomY: number;
  hoveredIdx: number | null;
  reducedMotion: boolean;
  onSelectIdx: (idx: number) => void;
}

const ForecastSvgNodes = ({
  geo,
  bottomY,
  hoveredIdx,
  reducedMotion,
  onSelectIdx,
}: SvgNodesProps) => {
  const hitW = geo.coords.length > 1 ? (CHART_W - PAD_L - PAD_R) / (geo.coords.length - 1) : 24;
  return (
    <>
      <ForecastNowMarker geo={geo} bottomY={bottomY} reducedMotion={reducedMotion} />
      <ForecastHoverGuide geo={geo} hoveredIdx={hoveredIdx} bottomY={bottomY} />
      {geo.coords.map((c) => (
        <ForecastCoordItem
          key={c.index}
          c={c}
          accent={geo.lastEventIdx >= 0 && c.index > geo.lastEventIdx && c.index < geo.nowIdx}
          hitW={hitW}
          bottomY={bottomY}
          onSelectIdx={onSelectIdx}
        />
      ))}
    </>
  );
};

const ForecastTooltipHost = ({ p }: { p: ChartSvgProps }) => {
  if (p.hoveredEvent) return <EventTooltip geo={p.geo} ev={p.hoveredEvent} />;
  if (p.hoveredIdx === null) return null;
  return (
    <PointTooltip
      geo={p.geo}
      idx={p.hoveredIdx}
      format={p.format}
      unit={p.unit}
      labels={p.labels}
    />
  );
};

const ForecastChartCanvas = ({
  p,
  uid,
  reducedMotion,
  selectIdx,
}: {
  p: ChartSvgProps;
  uid: string;
  reducedMotion: boolean;
  selectIdx: (i: number) => void;
}) => {
  const bottomY = CHART_H - PAD_B;
  const animKey = `${p.geo.coords.length}-${p.geo.maxY}`;
  return (
    <svg
      viewBox={`0 0 ${CHART_W} ${CHART_H}`}
      className="block h-56 w-full overflow-visible"
      aria-hidden="true"
    >
      <ForecastSvgDefs
        gradId={`g-${uid}`}
        stripeId={`s-${uid}`}
        fanMaskId={`m-${uid}`}
        fanGradId={`fg-${uid}`}
      />
      <ForecastSvgGrid geo={p.geo} format={p.format} />
      <ForecastSvgPaths
        geo={p.geo}
        gradId={`g-${uid}`}
        stripeId={`s-${uid}`}
        fanMaskId={`m-${uid}`}
        animKey={animKey}
        reducedMotion={reducedMotion}
      />
      <ForecastEventStems geo={p.geo} events={p.events} bottomY={bottomY} />
      <ForecastSvgNodes
        geo={p.geo}
        bottomY={bottomY}
        hoveredIdx={p.hoveredIdx}
        reducedMotion={reducedMotion}
        onSelectIdx={selectIdx}
      />
    </svg>
  );
};

export const ForecastSvgChart = (p: ChartSvgProps) => {
  const uid = useId();
  const reducedMotion = Boolean(useReducedMotion());
  const selectIdx = (idx: number) => {
    p.onHoverEvent(null);
    p.onHoverIdx(idx);
  };
  const hoverEvent = (ev: ForecastEvent | null) => {
    p.onHoverIdx(null);
    p.onHoverEvent(ev);
  };
  return (
    <div
      data-slot="token-forecast-chart"
      className="relative w-full"
      onMouseLeave={() => {
        p.onHoverIdx(null);
        p.onHoverEvent(null);
      }}
    >
      <ForecastChartCanvas p={p} uid={uid} reducedMotion={reducedMotion} selectIdx={selectIdx} />
      <ForecastEventPins
        geo={p.geo}
        events={p.events}
        onHover={hoverEvent}
        onSelect={p.onSelectEvent}
      />
      <ForecastTooltipHost p={p} />
    </div>
  );
};
