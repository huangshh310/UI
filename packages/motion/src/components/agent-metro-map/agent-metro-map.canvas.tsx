import { useMemo } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@matt-ui/utils";
import { MetroTrain } from "./agent-metro-map.art.js";
import {
  buildEdgeSlots,
  buildLinePaths,
  buildMetroLayout,
  type MetroLayout,
  type Point,
} from "./agent-metro-map.geometry.js";
import {
  lineStopIndex,
  metroLineColor,
  pickLabelSide,
  stationAriaText,
  stationState,
  type NormalizedMetro,
} from "./agent-metro-map.model.js";
import type {
  AgentMetroMapLabels,
  MetroLabelSide,
  MetroLine,
  MetroStation,
  MetroStationState,
} from "./agent-metro-map.types.js";

function labelCoords(p: Point, side: MetroLabelSide) {
  if (side === "above") return { x: p.x, y: p.y - 13, anchor: "middle" as const };
  if (side === "left") return { x: p.x - 12, y: p.y + 3.5, anchor: "end" as const };
  if (side === "right") return { x: p.x + 12, y: p.y + 3.5, anchor: "start" as const };
  return { x: p.x, y: p.y + 18, anchor: "middle" as const };
}

function stationStroke(state: MetroStationState, interchange: boolean, lineColor: string) {
  if (state === "failed")
    return { stroke: "var(--ui-destructive)", opacity: 1, halo: "var(--ui-destructive)" };
  if (state === "waiting")
    return { stroke: "var(--ui-warning)", opacity: 1, halo: "var(--ui-warning)" };
  if (interchange)
    return { stroke: "var(--ui-foreground)", opacity: state === "upcoming" ? 0.35 : 0.85 };
  return { stroke: lineColor, opacity: state === "upcoming" ? 0.35 : 1 };
}

function neighborsOf(station: MetroStation, lines: MetroLine[], points: Map<string, Point>) {
  const self = points.get(station.id);
  if (!self) return [];
  const list: Array<{ dx: number; dy: number }> = [];
  for (const line of lines) {
    const idx = line.stations.indexOf(station.id);
    if (idx < 0) continue;
    for (const nextId of [line.stations[idx - 1], line.stations[idx + 1]]) {
      const p = nextId ? points.get(nextId) : undefined;
      if (p) list.push({ dx: p.x - self.x, dy: p.y - self.y });
    }
  }
  return list;
}

function MetroTracks(props: {
  metro: NormalizedMetro;
  layout: MetroLayout;
  focusLines: Set<string> | null;
}) {
  const edgeSlots = useMemo(() => buildEdgeSlots(props.metro.lines), [props.metro.lines]);
  return (
    <g>
      {props.metro.lines.map((line, index) => {
        const color = metroLineColor(line, index);
        const paths = buildLinePaths(line, props.layout, edgeSlots);
        const dimmed = props.focusLines !== null && !props.focusLines.has(line.id);
        return (
          <g
            key={line.id}
            style={{ opacity: dimmed ? 0.16 : 1 }}
            className="transition-opacity duration-(--ui-duration-normal)"
          >
            {paths.upcoming.map((d, i) => (
              <path
                key={"u" + i}
                d={d}
                fill="none"
                stroke={color}
                strokeOpacity={0.22}
                strokeWidth={2.4}
                strokeLinecap="round"
              />
            ))}
            {paths.traveled.map((d, i) => (
              <path
                key={"t" + i}
                d={d}
                fill="none"
                stroke={color}
                strokeOpacity={1}
                strokeWidth={2.5}
                strokeLinecap="round"
              />
            ))}
          </g>
        );
      })}
    </g>
  );
}

interface StationGlyphProps {
  station: MetroStation;
  point: Point;
  metro: NormalizedMetro;
  points: Map<string, Point>;
  focusLines: Set<string> | null;
}

function StationGlyph(props: StationGlyphProps) {
  const { station, point: p, metro } = props;
  const passing = metro.stationLines.get(station.id) ?? [];
  const state = stationState(station, passing);
  const firstColor = passing[0]
    ? metroLineColor(passing[0], metro.lines.indexOf(passing[0]))
    : "var(--metro-blue)";
  const interchange = passing.length > 1;
  const style = stationStroke(state, interchange, firstColor);
  const dimmed = props.focusLines !== null && !passing.some((l) => props.focusLines!.has(l.id));
  const pos = labelCoords(p, pickLabelSide(station, neighborsOf(station, passing, props.points)));
  const reached = state !== "upcoming";
  return (
    <g
      style={{ opacity: dimmed ? 0.2 : 1 }}
      className="transition-opacity duration-(--ui-duration-normal)"
    >
      {style.halo ? (
        <circle cx={p.x} cy={p.y} r={9.5} fill={style.halo} fillOpacity={0.18} />
      ) : null}
      <circle
        cx={p.x}
        cy={p.y}
        r={interchange ? 5.4 : 4.3}
        fill="var(--ui-card)"
        stroke={style.stroke}
        strokeOpacity={style.opacity}
        strokeWidth={interchange ? 2.2 : 2}
      />
      <text
        x={pos.x}
        y={pos.y}
        textAnchor={pos.anchor}
        fontSize={11}
        fontWeight={reached ? 600 : 400}
        fill={reached ? "var(--ui-foreground)" : "var(--ui-muted-foreground)"}
        stroke="var(--ui-card)"
        strokeWidth={4}
        paintOrder="stroke"
      >
        {station.label}
      </text>
    </g>
  );
}

function MetroTrainsLayer(props: {
  metro: NormalizedMetro;
  layout: MetroLayout;
  focusLines: Set<string> | null;
  reduced: boolean;
}) {
  return (
    <g>
      {props.metro.lines.map((line, index) => {
        if ((line.status ?? "running") !== "running") return null;
        const p = props.layout.points.get(line.stations[lineStopIndex(line)]!);
        if (!p) return null;
        return (
          <MetroTrain
            key={line.id}
            id={line.id}
            x={p.x}
            y={p.y}
            color={metroLineColor(line, index)}
            dimmed={props.focusLines !== null && !props.focusLines.has(line.id)}
            reduced={props.reduced}
          />
        );
      })}
    </g>
  );
}

function MetroHitButtons(props: {
  metro: NormalizedMetro;
  layout: MetroLayout;
  labels: AgentMetroMapLabels;
  selectedStationId?: string;
  onSelectStation: (station: MetroStation) => void;
}) {
  return (
    <>
      {props.metro.stations.map((station) => {
        const p = props.layout.points.get(station.id);
        if (!p) return null;
        const passing = props.metro.stationLines.get(station.id) ?? [];
        const selected = props.selectedStationId === station.id;
        return (
          <button
            key={station.id}
            type="button"
            aria-expanded={selected}
            data-metro-station={station.id}
            style={{
              left: (p.x / props.layout.width) * 100 + "%",
              top: (p.y / props.layout.height) * 100 + "%",
            }}
            className={cn(
              "absolute z-1 m-0 size-7 -translate-1/2 cursor-pointer appearance-none rounded-full border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
              selected && "ring-2 ring-ring",
            )}
            onClick={() => props.onSelectStation(station)}
          >
            <span className="sr-only">
              {stationAriaText(station, passing, stationState(station, passing), props.labels)}
            </span>
          </button>
        );
      })}
    </>
  );
}

export function MetroCanvas(props: {
  metro: NormalizedMetro;
  labels: AgentMetroMapLabels;
  focusLines: Set<string> | null;
  selectedStationId?: string;
  onSelectStation: (station: MetroStation) => void;
}) {
  const reduced = Boolean(useReducedMotion());
  const layout = useMemo(() => buildMetroLayout(props.metro.stations), [props.metro.stations]);
  return (
    <div className="relative w-full">
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        className="block h-auto w-full select-none"
      >
        <MetroTracks metro={props.metro} layout={layout} focusLines={props.focusLines} />
        <g>
          {props.metro.stations.map((station) => {
            const point = layout.points.get(station.id);
            return point ? (
              <StationGlyph
                key={station.id}
                station={station}
                point={point}
                metro={props.metro}
                points={layout.points}
                focusLines={props.focusLines}
              />
            ) : null;
          })}
        </g>
        <MetroTrainsLayer
          metro={props.metro}
          layout={layout}
          focusLines={props.focusLines}
          reduced={reduced}
        />
      </svg>
      <MetroHitButtons
        metro={props.metro}
        layout={layout}
        labels={props.labels}
        selectedStationId={props.selectedStationId}
        onSelectStation={props.onSelectStation}
      />
    </div>
  );
}
