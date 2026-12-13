// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const metroStates = {
  shell:
    "@container [--metro-blue:oklch(from_var(--ui-info,var(--primary))_l_c_248)] relative box-border flex w-full min-w-0 flex-col gap-4 rounded-2xl bg-card p-4 font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border/75 sm:p-5 [&_*]:box-border",
  title: "m-0 text-sm font-semibold tracking-[-0.01em] text-foreground",
  legend: "flex flex-wrap items-center gap-2",
  chip: "m-0 inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-card px-2.5 font-sans text-xs font-medium text-foreground shadow-2xs ring-1 ring-border/80 outline-none transition-[opacity,box-shadow] hover:ring-border focus-visible:ring-2 focus-visible:ring-ring",
  panel:
    "absolute z-20 m-0 flex w-[min(276px,calc(100%-16px))] flex-col gap-2.5 rounded-xl border-0 bg-popover p-3.5 text-xs leading-4 text-popover-foreground shadow-xl ring-1 ring-border outline-none",
  badge: "inline-flex h-5 items-center rounded-md px-1.5 text-[11px] font-medium",
  action:
    "m-0 inline-flex h-7 flex-1 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 px-3 font-sans text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
};
export type MetroLabelSide = "below" | "above" | "left" | "right";
export type MetroStationStatus = "waiting" | "failed";
export type MetroLineStatus = "running" | "done" | "idle";

export interface MetroTool {
  name: string;
  description?: string;
  logo?: ReactNode;
}

export interface MetroStation {
  id: string;
  label: string;
  col: number;
  row: number;
  labelSide?: MetroLabelSide;
  status?: MetroStationStatus;
  detail?: string;
  tools?: MetroTool[];
  duration?: string;
}

export interface MetroLine {
  id: string;
  name: string;
  stations: string[];
  at?: string;
  status?: MetroLineStatus;
  color?: string;
  model?: string;
  logo?: ReactNode;
}

export type MetroSelection = { station: MetroStation } | { line: MetroLine } | null;

export interface AgentMetroMapProps extends Omit<
  ComponentProps<"section">,
  "children" | "onSelect"
> {
  stations: MetroStation[];
  lines: MetroLine[];
  title?: string;
  onApprove?: (station: MetroStation) => void;
  onReject?: (station: MetroStation) => void;
  onSelect?: (selection: MetroSelection) => void;
}
function hashId(id: string): number {
  let seed = 5381;
  for (let i = 0; i < id.length; i++) seed = (seed * 33) ^ id.charCodeAt(i);
  return seed >>> 0;
}

function MetroPixelMark(props: { id: string; color: string; size?: number }) {
  const seed = hashId(props.id);
  const size = props.size ?? 14;
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 15 15"
      className="shrink-0 fill-current"
      style={{ color: props.color }}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={(i % 3) * 5 + 1}
          y={Math.floor(i / 3) * 5 + 1}
          width="3.4"
          height="3.4"
          rx="0.7"
          opacity={(seed >> i) & 1 ? 1 : 0.24}
        />
      ))}
    </svg>
  );
}

function MetroTrain(props: {
  id: string;
  x: number;
  y: number;
  color: string;
  dimmed: boolean;
  reduced: boolean;
}) {
  const seed = hashId(props.id);
  return (
    <motion.g
      initial={false}
      animate={{ x: props.x, y: props.y, opacity: props.dimmed ? 0.2 : 1 }}
      transition={props.reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 28 }}
    >
      <rect
        x={-9.5}
        y={-9.5}
        width={19}
        height={19}
        rx={5}
        fill="var(--ui-card)"
        stroke={props.color}
        strokeWidth={1.2}
        strokeOpacity={0.45}
      />
      <rect x={-9} y={-9} width={18} height={18} rx={4.5} fill={props.color} fillOpacity={0.14} />
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={-5.2 + (i % 3) * 3.8}
          y={-5.2 + Math.floor(i / 3) * 3.8}
          width={2.7}
          height={2.7}
          rx={0.55}
          fill={props.color}
          opacity={(seed >> i) & 1 ? 1 : 0.25}
        />
      ))}
    </motion.g>
  );
}
function labelCoords(p: Point, side: MetroLabelSide) {
  if (side === "above") return { x: p.x, y: p.y - 13, anchor: "middle" as const };
  if (side === "left") return { x: p.x - 12, y: p.y + 3.5, anchor: "end" as const };
  if (side === "right") return { x: p.x + 12, y: p.y + 3.5, anchor: "start" as const };
  return { x: p.x, y: p.y + 18, anchor: "middle" as const };
}

function stationStroke(state: DerivedStationState, interchange: boolean, lineColor: string) {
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
            className="transition-opacity duration-200"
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

function StationGlyph(props: {
  station: MetroStation;
  point: Point;
  metro: NormalizedMetro;
  points: Map<string, Point>;
  focusLines: Set<string> | null;
}) {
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
    <g style={{ opacity: dimmed ? 0.2 : 1 }} className="transition-opacity duration-200">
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
  selectedStationId?: string;
  onSelectStation: (station: MetroStation, trigger: HTMLElement) => void;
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
              "absolute z-1 m-0 size-7 -translate-1/2 cursor-pointer appearance-none rounded-full border-0 bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-ring",
              selected && "ring-2 ring-ring",
            )}
            onClick={(event) => props.onSelectStation(station, event.currentTarget)}
          >
            <span className="sr-only">
              {stationAriaText(station, passing, stationState(station, passing))}
            </span>
          </button>
        );
      })}
    </>
  );
}

function MetroCanvas(props: {
  metro: NormalizedMetro;
  focusLines: Set<string> | null;
  selectedStationId?: string;
  onSelectStation: (station: MetroStation, trigger: HTMLElement) => void;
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
        selectedStationId={props.selectedStationId}
        onSelectStation={props.onSelectStation}
      />
    </div>
  );
}
interface MetroAnchor {
  top: number;
  left: number;
}

const stateTones: Record<DerivedStationState, string> = {
  waiting: "bg-warning/15 text-warning",
  failed: "bg-destructive/15 text-destructive",
  current: "bg-(--metro-blue)/12 text-(--metro-blue)",
  passed: "bg-success/12 text-success",
  upcoming: "bg-muted text-muted-foreground",
};

function StationLinesList(props: { station: MetroStation; metro: NormalizedMetro }) {
  const passing = props.metro.stationLines.get(props.station.id) ?? [];
  if (passing.length === 0) return null;
  return (
    <div className="flex flex-col gap-1.5 border-t border-border/75 pt-2.5">
      {passing.map((line) => {
        const stopNo = line.stations.indexOf(props.station.id) + 1;
        const color = metroLineColor(line, props.metro.lines.indexOf(line));
        return (
          <div key={line.id} className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-2 font-medium text-foreground">
              <span
                aria-hidden="true"
                className="h-[3px] w-3 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span>{line.name}</span>
            </span>
            <span className="tabular-nums text-[11px] text-muted-foreground">
              第 {stopNo} / {line.stations.length} 站
            </span>
          </div>
        );
      })}
    </div>
  );
}

function StationToolsList({ tools }: { tools?: MetroTool[] }) {
  if (!tools?.length) return null;
  return (
    <div className="flex flex-col gap-1 border-t border-border/75 pt-2">
      {tools.map((tool) => (
        <div
          key={tool.name}
          className="flex items-center gap-1.5 text-[11px] text-muted-foreground"
        >
          {tool.logo ? <span className="shrink-0 [&_svg]:size-3.5">{tool.logo}</span> : null}
          <span className="font-medium text-foreground">{tool.name}</span>
          {tool.description ? <span className="truncate">– {tool.description}</span> : null}
        </div>
      ))}
    </div>
  );
}

function StationApprovalBar(props: {
  station: MetroStation;
  onApprove?: (station: MetroStation) => void;
  onReject?: (station: MetroStation) => void;
  onClose: () => void;
}) {
  if (props.station.status !== "waiting" || (!props.onApprove && !props.onReject)) return null;
  return (
    <div className="flex items-center gap-2 border-t border-border/75 pt-2.5">
      {props.onApprove ? (
        <button
          type="button"
          data-metro-approve=""
          className={cn(metroStates.action, "bg-primary text-primary-foreground hover:opacity-90")}
          onClick={() => {
            props.onApprove?.(props.station);
            props.onClose();
          }}
        >
          批准
        </button>
      ) : null}
      {props.onReject ? (
        <button
          type="button"
          className={cn(metroStates.action, "bg-muted text-foreground hover:bg-accent")}
          onClick={() => {
            props.onReject?.(props.station);
            props.onClose();
          }}
        >
          拒绝
        </button>
      ) : null}
    </div>
  );
}

function StationCardBody(props: {
  station: MetroStation;
  metro: NormalizedMetro;
  onApprove?: (station: MetroStation) => void;
  onReject?: (station: MetroStation) => void;
  onClose: () => void;
}) {
  const { station, metro } = props;
  const passing = metro.stationLines.get(station.id) ?? [];
  const state = stationState(station, passing);
  return (
    <>
      <div className="flex flex-wrap items-center gap-1.5 pr-5">
        {passing.length > 1 ? (
          <span className={cn(metroStates.badge, "bg-muted text-foreground")}>换乘站</span>
        ) : null}
        <span className={cn(metroStates.badge, stateTones[state])}>{stationStateText(state)}</span>
        {station.duration ? (
          <span className="text-[11px] tabular-nums text-muted-foreground">{station.duration}</span>
        ) : null}
      </div>
      <span className="text-sm font-semibold text-foreground">{station.label}</span>
      {station.detail ? (
        <p className="m-0 text-xs leading-4 text-muted-foreground">{station.detail}</p>
      ) : null}
      <StationLinesList station={station} metro={metro} />
      <StationToolsList tools={station.tools} />
      <StationApprovalBar
        station={station}
        onApprove={props.onApprove}
        onReject={props.onReject}
        onClose={props.onClose}
      />
    </>
  );
}

function LineStopRow(props: {
  label: string;
  color: string;
  reached: boolean;
  passedTrack: boolean;
  isCurrent: boolean;
  last: boolean;
}) {
  return (
    <li className="relative flex items-center gap-2.5 py-1">
      {!props.last ? (
        <span
          aria-hidden="true"
          className="absolute top-3.5 left-[4.5px] h-full w-[1.5px]"
          style={{ backgroundColor: props.color, opacity: props.passedTrack ? 1 : 0.25 }}
        />
      ) : null}
      <span
        aria-hidden="true"
        className="relative z-1 size-2.5 shrink-0 rounded-full bg-popover"
        style={{ border: "2px solid " + props.color, opacity: props.reached ? 1 : 0.35 }}
      />
      <span
        className={cn(
          "truncate text-xs",
          props.reached ? "font-medium text-foreground" : "text-muted-foreground",
        )}
      >
        {props.label}
      </span>
      {props.isCurrent ? (
        <span className="rounded bg-(--metro-blue)/12 px-1.5 py-0.5 text-[10px] font-medium text-(--metro-blue)">
          当前
        </span>
      ) : null}
    </li>
  );
}

function LineCardBody(props: { line: MetroLine; metro: NormalizedMetro }) {
  const { line, metro } = props;
  const color = metroLineColor(line, Math.max(0, metro.lines.indexOf(line)));
  const currentIdx = lineStopIndex(line);
  return (
    <>
      <div className="flex items-center gap-2 pr-5">
        <MetroPixelMark id={line.id} color={color} size={14} />
        <span className="text-sm font-semibold text-foreground">{line.name}</span>
      </div>
      {line.model ? (
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          {line.logo ? <span className="shrink-0 [&_svg]:size-3.5">{line.logo}</span> : null}
          <span>{line.model}</span>
        </div>
      ) : null}
      <ol className="m-0 flex list-none flex-col gap-0 border-t border-border/75 pt-2.5 pl-0">
        {line.stations.map((stopId, idx) => (
          <LineStopRow
            key={stopId}
            label={metro.stationMap.get(stopId)?.label ?? stopId}
            color={color}
            reached={idx <= currentIdx}
            passedTrack={idx < currentIdx}
            isCurrent={(line.status ?? "running") === "running" && idx === currentIdx}
            last={idx === line.stations.length - 1}
          />
        ))}
      </ol>
    </>
  );
}

function useDetailDismiss(
  panelRef: React.RefObject<HTMLDialogElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    const approve = panelRef.current?.querySelector<HTMLButtonElement>("[data-metro-approve]");
    if (approve) approve.focus();
    else panelRef.current?.focus();
    const onOutside = (event: PointerEvent) => {
      if (!panelRef.current?.contains(event.target as Node)) onClose();
    };
    document.addEventListener("pointerdown", onOutside);
    return () => document.removeEventListener("pointerdown", onOutside);
  }, [panelRef, onClose]);
}

function detailTitle(selection: Exclude<MetroSelection, null>): string {
  return "station" in selection
    ? selection.station.label + " 站点详情"
    : selection.line.name + " 线路详情";
}

function MetroDetail(props: {
  selection: Exclude<MetroSelection, null>;
  anchor: MetroAnchor;
  metro: NormalizedMetro;
  onApprove?: (station: MetroStation) => void;
  onReject?: (station: MetroStation) => void;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDialogElement>(null);
  useDetailDismiss(panelRef, props.onClose);
  function keyDown(event: ReactKeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    props.onClose();
  }
  return (
    <dialog
      open
      ref={panelRef}
      tabIndex={-1}
      aria-label={detailTitle(props.selection)}
      style={{ top: props.anchor.top, left: props.anchor.left }}
      className={metroStates.panel}
      onKeyDown={keyDown}
    >
      <button
        type="button"
        aria-label="关闭详情"
        className="absolute top-2.5 right-2.5 inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        onClick={props.onClose}
      >
        <X aria-hidden="true" size={14} />
      </button>
      {"station" in props.selection ? (
        <StationCardBody
          station={props.selection.station}
          metro={props.metro}
          onApprove={props.onApprove}
          onReject={props.onReject}
          onClose={props.onClose}
        />
      ) : (
        <LineCardBody line={props.selection.line} metro={props.metro} />
      )}
    </dialog>
  );
}
interface Point {
  x: number;
  y: number;
}

interface MetroLayout {
  width: number;
  height: number;
  points: Map<string, Point>;
}

const PAD_X = 68;
const PAD_Y = 54;
const STEP_X = 96;
const STEP_Y = 74;

function buildMetroLayout(stations: MetroStation[]): MetroLayout {
  if (stations.length === 0) return { width: 320, height: 160, points: new Map() };
  let minC = Infinity;
  let maxC = -Infinity;
  let minR = Infinity;
  let maxR = -Infinity;
  for (const s of stations) {
    if (s.col < minC) minC = s.col;
    if (s.col > maxC) maxC = s.col;
    if (s.row < minR) minR = s.row;
    if (s.row > maxR) maxR = s.row;
  }
  const points = new Map<string, Point>();
  for (const s of stations) {
    points.set(s.id, {
      x: PAD_X + (s.col - minC) * STEP_X,
      y: PAD_Y + (s.row - minR) * STEP_Y,
    });
  }
  return {
    width: PAD_X * 2 + Math.max(1, maxC - minC) * STEP_X,
    height: PAD_Y * 2 + Math.max(1, maxR - minR) * STEP_Y,
    points,
  };
}

function edgeKey(a: string, b: string): string {
  return a < b ? a + "|" + b : b + "|" + a;
}

function buildEdgeSlots(lines: MetroLine[]): Map<string, string[]> {
  const slots = new Map<string, string[]>();
  for (const line of lines) {
    for (let i = 0; i < line.stations.length - 1; i++) {
      const key = edgeKey(line.stations[i]!, line.stations[i + 1]!);
      const list = slots.get(key) ?? [];
      if (!list.includes(line.id)) list.push(line.id);
      slots.set(key, list);
    }
  }
  return slots;
}

function octilinearPoints(a: Point, b: Point, offset: number): Point[] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * offset;
  const ny = (dx / len) * offset;
  const p1 = { x: a.x + nx, y: a.y + ny };
  const p2 = { x: b.x + nx, y: b.y + ny };
  const adx = Math.abs(dx);
  const ady = Math.abs(dy);
  if (adx < 1 || ady < 1 || Math.abs(adx - ady) < 1) return [p1, p2];
  const sx = dx >= 0 ? 1 : -1;
  const sy = dy >= 0 ? 1 : -1;
  const bend = adx > ady ? { x: p1.x + sx * ady, y: p2.y } : { x: p2.x, y: p1.y + sy * adx };
  return [p1, bend, p2];
}

function roundedPolyline(pts: Point[]): string {
  if (pts.length < 2) return "";
  if (pts.length === 2) return `M ${pts[0]!.x} ${pts[0]!.y} L ${pts[1]!.x} ${pts[1]!.y}`;
  const [p0, p1, p2] = pts as [Point, Point, Point];
  const d1 = Math.hypot(p1.x - p0.x, p1.y - p0.y) || 1;
  const d2 = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
  const r = Math.min(8, d1 / 3, d2 / 3);
  const b1 = { x: p1.x - ((p1.x - p0.x) / d1) * r, y: p1.y - ((p1.y - p0.y) / d1) * r };
  const b2 = { x: p1.x + ((p2.x - p1.x) / d2) * r, y: p1.y + ((p2.y - p1.y) / d2) * r };
  return `M ${p0.x} ${p0.y} L ${b1.x} ${b1.y} Q ${p1.x} ${p1.y} ${b2.x} ${b2.y} L ${p2.x} ${p2.y}`;
}

interface LinePaths {
  traveled: string[];
  upcoming: string[];
}

function buildLinePaths(
  line: MetroLine,
  layout: MetroLayout,
  edgeSlots: Map<string, string[]>,
): LinePaths {
  const stopIdx = lineStopIndex(line);
  const traveled: string[] = [];
  const upcoming: string[] = [];
  for (let i = 0; i < line.stations.length - 1; i++) {
    const aId = line.stations[i]!;
    const bId = line.stations[i + 1]!;
    const a = layout.points.get(aId);
    const b = layout.points.get(bId);
    if (!a || !b) continue;
    const list = edgeSlots.get(edgeKey(aId, bId)) ?? [line.id];
    const slot = list.indexOf(line.id);
    const offset = (slot - (list.length - 1) / 2) * 5;
    const d = roundedPolyline(octilinearPoints(a, b, offset));
    if (i < stopIdx) traveled.push(d);
    else upcoming.push(d);
  }
  return { traveled, upcoming };
}
const lineHues = [248, 292, 165, 55, 350, 270];

function metroLineColor(line: MetroLine, index: number): string {
  if (line.color) return line.color;
  const hue = lineHues[index % lineHues.length]!;
  return `oklch(from var(--ui-info, var(--primary)) l c ${hue})`;
}

interface NormalizedMetro {
  stations: MetroStation[];
  stationMap: Map<string, MetroStation>;
  lines: MetroLine[];
  stationLines: Map<string, MetroLine[]>;
}

function collectStations(rawStations: MetroStation[]) {
  const stations: MetroStation[] = [];
  const stationMap = new Map<string, MetroStation>();
  for (const s of rawStations) {
    if (!Number.isFinite(s.col) || !Number.isFinite(s.row) || stationMap.has(s.id)) continue;
    stations.push(s);
    stationMap.set(s.id, s);
  }
  return { stations, stationMap };
}

function normalizeMetro(rawStations: MetroStation[], rawLines: MetroLine[]): NormalizedMetro {
  const { stations, stationMap } = collectStations(rawStations);
  const lines: MetroLine[] = [];
  const seenLines = new Set<string>();
  const stationLines = new Map<string, MetroLine[]>(stations.map((s) => [s.id, []]));

  for (const line of rawLines) {
    if (seenLines.has(line.id)) continue;
    const stops = line.stations.filter((id) => stationMap.has(id));
    if (stops.length === 0) continue;
    seenLines.add(line.id);
    const validAt = line.at && stops.includes(line.at) ? line.at : stops[0];
    const clean: MetroLine = { ...line, stations: stops, at: validAt };
    lines.push(clean);
    for (const stopId of new Set(stops)) stationLines.get(stopId)?.push(clean);
  }
  return { stations, stationMap, lines, stationLines };
}

function lineStopIndex(line: MetroLine): number {
  const status = line.status ?? "running";
  if (status === "idle") return -1;
  if (status === "done") return line.stations.length - 1;
  return Math.max(0, line.stations.indexOf(line.at ?? line.stations[0]!));
}

type DerivedStationState = "waiting" | "failed" | "current" | "passed" | "upcoming";

function stationState(station: MetroStation, passing: MetroLine[]): DerivedStationState {
  if (station.status === "failed") return "failed";
  if (station.status === "waiting") return "waiting";
  let passed = false;
  for (const line of passing) {
    const idx = lineStopIndex(line);
    const stopIdx = line.stations.indexOf(station.id);
    if (line.status !== "done" && line.status !== "idle" && idx === stopIdx) return "current";
    if (idx >= stopIdx && stopIdx >= 0) passed = true;
  }
  return passed ? "passed" : "upcoming";
}

function stationStateText(state: DerivedStationState): string {
  return {
    waiting: "待审批",
    failed: "失败",
    current: "列车在站",
    passed: "已通过",
    upcoming: "未到达",
  }[state];
}

function stationAriaText(
  station: MetroStation,
  passing: MetroLine[],
  state: DerivedStationState,
): string {
  const parts = [station.label];
  if (passing.length > 1) parts.push("换乘站");
  if (passing.length > 0) parts.push(passing.map((l) => l.name).join("、") + "线路");
  parts.push(stationStateText(state));
  return parts.join("，");
}

function lineExtraText(line: MetroLine, stationMap: Map<string, MetroStation>): string {
  const idx = lineStopIndex(line);
  const stopName = idx >= 0 ? stationMap.get(line.stations[idx]!)?.label : undefined;
  const status = line.status ?? "running";
  const where =
    status === "idle"
      ? "未出发"
      : status === "done"
        ? "已到达终点"
        : "位于 " + (stopName ?? "") + "，第 " + (idx + 1) + " / " + line.stations.length + " 站";
  return [line.model, where].filter(Boolean).join("，");
}

function pickLabelSide(
  station: MetroStation,
  neighbors: Array<{ dx: number; dy: number }>,
): MetroLabelSide {
  if (station.labelSide) return station.labelSide;
  const blocked = new Set<MetroLabelSide>();
  for (const { dx, dy } of neighbors) {
    if (Math.abs(dx) >= Math.abs(dy)) blocked.add(dx > 0 ? "right" : "left");
    if (Math.abs(dy) >= Math.abs(dx)) blocked.add(dy > 0 ? "below" : "above");
  }
  const order: MetroLabelSide[] = ["below", "above", "right", "left"];
  return order.find((side) => !blocked.has(side)) ?? "below";
}
interface OpenedMetro {
  selection: Exclude<MetroSelection, null>;
  anchor: MetroAnchor;
  trigger: HTMLElement;
}

function activeLineIds(
  opened: OpenedMetro | null,
  hoveredLine: string | null,
  metro: NormalizedMetro,
): Set<string> | null {
  if (opened) {
    if ("line" in opened.selection) return new Set([opened.selection.line.id]);
    const list = metro.stationLines.get(opened.selection.station.id) ?? [];
    return new Set(list.map((l) => l.id));
  }
  return hoveredLine ? new Set([hoveredLine]) : null;
}

function useMetroSelection(
  root: RefObject<HTMLElement | null>,
  onSelect: AgentMetroMapProps["onSelect"],
) {
  const [opened, setOpened] = useState<OpenedMetro | null>(null);
  const [hoveredLine, setHoveredLine] = useState<string | null>(null);
  function open(selection: Exclude<MetroSelection, null>, trigger: HTMLElement) {
    const host = root.current?.getBoundingClientRect();
    if (!host) return;
    const rect = trigger.getBoundingClientRect();
    const below = rect.bottom - host.top + 8;
    const top = below + 210 > host.height ? Math.max(8, rect.top - host.top - 210) : below;
    const left = Math.max(8, Math.min(rect.left - host.left, Math.max(8, host.width - 288)));
    setOpened({ selection, anchor: { top, left }, trigger });
    onSelect?.(selection);
  }
  function close() {
    opened?.trigger.focus();
    setOpened(null);
    onSelect?.(null);
  }
  const lineId = opened && "line" in opened.selection ? opened.selection.line.id : undefined;
  const stationId =
    opened && "station" in opened.selection ? opened.selection.station.id : undefined;
  return { opened, hoveredLine, setHoveredLine, lineId, stationId, open, close };
}

function MetroLegend(props: {
  metro: NormalizedMetro;
  focusLines: Set<string> | null;
  selectedLineId?: string;
  onHover: (id: string | null) => void;
  onSelect: (line: MetroLine, trigger: HTMLElement) => void;
}) {
  return (
    <div className={metroStates.legend}>
      {props.metro.lines.map((line, index) => {
        const color = metroLineColor(line, index);
        const dimmed = props.focusLines !== null && !props.focusLines.has(line.id);
        const selected = props.selectedLineId === line.id;
        return (
          <button
            key={line.id}
            type="button"
            aria-expanded={selected}
            className={cn(metroStates.chip, dimmed && "opacity-35", selected && "ring-2 ring-ring")}
            onMouseEnter={() => props.onHover(line.id)}
            onMouseLeave={() => props.onHover(null)}
            onClick={(event) => props.onSelect(line, event.currentTarget)}
          >
            <span
              aria-hidden="true"
              className="h-[3px] w-2.5 rounded-full"
              style={{ backgroundColor: color }}
            />
            <span>{line.name}</span>
            {line.logo ? (
              <span aria-hidden="true" className="inline-flex shrink-0 [&_svg]:size-3.5">
                {line.logo}
              </span>
            ) : null}
            <span className="sr-only">，{lineExtraText(line, props.metro.stationMap)}</span>
          </button>
        );
      })}
    </div>
  );
}

export function AgentMetroMap({
  stations,
  lines,
  title = "智能体运行线路图",
  onApprove,
  onReject,
  onSelect,
  className,
  ...rest
}: AgentMetroMapProps) {
  const root = useRef<HTMLElement>(null);
  const instanceId = useId();
  const sel = useMetroSelection(root, onSelect);
  const metro = useMemo(() => normalizeMetro(stations, lines), [stations, lines]);
  const focusLines = activeLineIds(sel.opened, sel.hoveredLine, metro);
  return (
    <section
      ref={root}
      aria-label={`${title} ${instanceId}`}
      data-slot="agent-metro-map"
      className={cn(metroStates.shell, className)}
      {...rest}
    >
      <h2 className={metroStates.title}>{title}</h2>
      <MetroLegend
        metro={metro}
        focusLines={focusLines}
        selectedLineId={sel.lineId}
        onHover={sel.setHoveredLine}
        onSelect={(line, trigger) => sel.open({ line }, trigger)}
      />
      <MetroCanvas
        metro={metro}
        focusLines={focusLines}
        selectedStationId={sel.stationId}
        onSelectStation={(station, trigger) => sel.open({ station }, trigger)}
      />
      {sel.opened ? (
        <MetroDetail
          selection={sel.opened.selection}
          anchor={sel.opened.anchor}
          metro={metro}
          onApprove={onApprove}
          onReject={onReject}
          onClose={sel.close}
        />
      ) : null}
    </section>
  );
}
