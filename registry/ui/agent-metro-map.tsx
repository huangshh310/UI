// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentMetroMap：多智能体运行地铁线路图。站点与线路由使用者提供（data，可经 adapter 转换），
 * 组件负责渲染线路图、详情卡、审批回调与加载 / 空 / 错误状态；详情选择支持受控与非受控。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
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
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const metroStates = {
  shell:
    "@container [--metro-blue:var(--ui-palette-blue)] relative box-border flex w-full min-w-0 flex-col gap-4 rounded-2xl bg-card p-4 font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border/75 sm:p-5 [&_*]:box-border",
  title: "m-0 text-sm font-semibold tracking-[-0.01em] text-foreground",
  legend: "flex flex-wrap items-center gap-2",
  chip: "m-0 inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-card px-2.5 font-sans text-xs font-medium text-foreground shadow-2xs ring-1 ring-border/80 outline-none transition-[opacity,box-shadow] hover:ring-border focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  panel:
    "absolute z-20 m-0 flex w-[min(276px,calc(100%-16px))] flex-col gap-2.5 rounded-xl border-0 bg-popover p-3.5 text-xs leading-4 text-popover-foreground shadow-xl ring-1 ring-border outline-none",
  badge: "inline-flex h-5 items-center rounded-md px-1.5 text-[11px] font-medium",
  action:
    "m-0 inline-flex h-7 flex-1 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 px-3 font-sans text-xs font-medium outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
};
export type MetroLabelSide = "below" | "above" | "left" | "right";
export type MetroStationStatus = "waiting" | "failed";
export type MetroLineStatus = "running" | "done" | "idle";

/** 站点的派生展示状态：显式 status 优先，否则按经过线路的列车位置推导 */
export type MetroStationState = "waiting" | "failed" | "current" | "passed" | "upcoming";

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

/** 组件数据模型：站点网格与线路列表 */
export interface AgentMetroMapData {
  stations: MetroStation[];
  lines: MetroLine[];
}

export type MetroSelection = { station: MetroStation } | { line: MetroLine } | null;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentMetroMapLabels extends DataStateLabels {
  stateWaiting: string;
  stateFailed: string;
  stateCurrent: string;
  statePassed: string;
  stateUpcoming: string;
  /** 换乘站徽标与读屏文案 */
  interchange: string;
  /** 站点读屏文案中的经过线路，names 已按顿号拼接 */
  passingLines: (names: string) => string;
  lineIdle: string;
  lineDone: string;
  linePosition: (station: string, stop: number, total: number) => string;
  /** 站点详情中线路的站序 */
  stopOf: (stop: number, total: number) => string;
  /** 线路详情中当前站的徽标 */
  currentStop: string;
  approve: string;
  reject: string;
  closeDetail: string;
  stationDetail: (label: string) => string;
  lineDetail: (name: string) => string;
}

export interface AgentMetroMapBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 卡片标题，同时作为区域的可访问名称 */
  title?: ReactNode;
  /** 受控的当前详情选择；null 表示关闭 */
  selection?: MetroSelection;
  /** 非受控的初始详情选择 */
  defaultSelection?: MetroSelection;
  /** 打开或关闭站点与线路详情时触发，关闭时为 null */
  onSelectionChange?: (selection: MetroSelection) => void;
  /** 提供时待审批站点详情渲染「批准」按钮 */
  onApprove?: (station: MetroStation) => void;
  /** 提供时待审批站点详情渲染「拒绝」按钮 */
  onReject?: (station: MetroStation) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentMetroMapLabels>;
}

export type AgentMetroMapProps<TSource = AgentMetroMapData> = AgentMetroMapBaseProps &
  DataSourceProps<AgentMetroMapData, TSource>;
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

function MetroCanvas(props: {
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
function LineStopRow(props: {
  label: string;
  color: string;
  reached: boolean;
  passedTrack: boolean;
  currentLabel?: string;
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
      {props.currentLabel ? (
        <span className="rounded bg-(--metro-blue)/12 px-1.5 py-0.5 text-[10px] font-medium text-(--metro-blue)">
          {props.currentLabel}
        </span>
      ) : null}
    </li>
  );
}

function LineCardBody(props: {
  line: MetroLine;
  metro: NormalizedMetro;
  labels: AgentMetroMapLabels;
}) {
  const { line, metro } = props;
  const color = metroLineColor(line, Math.max(0, metro.lines.indexOf(line)));
  const currentIdx = lineStopIndex(line);
  const running = (line.status ?? "running") === "running";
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
            currentLabel={running && idx === currentIdx ? props.labels.currentStop : undefined}
            last={idx === line.stations.length - 1}
          />
        ))}
      </ol>
    </>
  );
}

/** 详情卡相对根节点的位置：优先放在触发按钮下方，空间不足时翻到上方 */
function placePanel(panel: HTMLElement, host: HTMLElement, trigger: Element) {
  const box = host.getBoundingClientRect();
  const rect = trigger.getBoundingClientRect();
  const below = rect.bottom - box.top + 8;
  const top = below + 210 > box.height ? Math.max(8, rect.top - box.top - 210) : below;
  const left = Math.max(8, Math.min(rect.left - box.left, Math.max(8, box.width - 288)));
  panel.style.top = `${top}px`;
  panel.style.left = `${left}px`;
}

function useDetailPanel(
  panelRef: RefObject<HTMLDialogElement | null>,
  host: HTMLElement | null,
  triggerSelector: string,
  onClose: () => void,
) {
  const closeRef = useRef(onClose);
  useLayoutEffect(() => {
    closeRef.current = onClose;
  });
  useLayoutEffect(() => {
    const trigger = host?.querySelector(triggerSelector);
    if (panelRef.current && host && trigger) placePanel(panelRef.current, host, trigger);
  }, [panelRef, host, triggerSelector]);
  // 只在打开时聚焦一次；关闭回调经 ref 读取，避免父组件重渲染时反复抢占焦点
  useEffect(() => {
    const approve = panelRef.current?.querySelector<HTMLButtonElement>("[data-metro-approve]");
    if (approve) approve.focus();
    else panelRef.current?.focus();
    const onOutside = (event: PointerEvent) => {
      if (!panelRef.current?.contains(event.target as Node)) closeRef.current();
    };
    document.addEventListener("pointerdown", onOutside);
    return () => document.removeEventListener("pointerdown", onOutside);
  }, [panelRef]);
}

function detailTitle(
  selection: Exclude<MetroSelection, null>,
  labels: AgentMetroMapLabels,
): string {
  return "station" in selection
    ? labels.stationDetail(selection.station.label)
    : labels.lineDetail(selection.line.name);
}

const CloseButton = ({ label, onClose }: { label: string; onClose: () => void }) => (
  <button
    type="button"
    aria-label={label}
    className="absolute top-2.5 right-2.5 inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    onClick={onClose}
  >
    <X aria-hidden="true" size={14} />
  </button>
);

function MetroDetail(props: {
  selection: Exclude<MetroSelection, null>;
  /** 根节点元素与触发按钮选择器：用于把详情卡定位到触发按钮旁 */
  host: HTMLElement | null;
  triggerSelector: string;
  metro: NormalizedMetro;
  labels: AgentMetroMapLabels;
  onApprove?: (station: MetroStation) => void;
  onReject?: (station: MetroStation) => void;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDialogElement>(null);
  useDetailPanel(panelRef, props.host, props.triggerSelector, props.onClose);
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
      data-slot="agent-metro-map-detail"
      aria-label={detailTitle(props.selection, props.labels)}
      className={metroStates.panel}
      onKeyDown={keyDown}
    >
      <CloseButton label={props.labels.closeDetail} onClose={props.onClose} />
      {"station" in props.selection ? (
        <StationCardBody
          station={props.selection.station}
          metro={props.metro}
          labels={props.labels}
          onApprove={props.onApprove}
          onReject={props.onReject}
          onClose={props.onClose}
        />
      ) : (
        <LineCardBody line={props.selection.line} metro={props.metro} labels={props.labels} />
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
export const DEFAULT_AGENT_METRO_MAP_LABELS: AgentMetroMapLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无线路数据",
  stateWaiting: "待审批",
  stateFailed: "失败",
  stateCurrent: "列车在站",
  statePassed: "已通过",
  stateUpcoming: "未到达",
  interchange: "换乘站",
  passingLines: (names) => `${names}线路`,
  lineIdle: "未出发",
  lineDone: "已到达终点",
  linePosition: (station, stop, total) => `位于 ${station}，第 ${stop} / ${total} 站`,
  stopOf: (stop, total) => `第 ${stop} / ${total} 站`,
  currentStop: "当前",
  approve: "批准",
  reject: "拒绝",
  closeDetail: "关闭详情",
  stationDetail: (label) => `${label} 站点详情`,
  lineDetail: (name) => `${name} 线路详情`,
};

const linePalette = [
  "var(--ui-palette-blue)",
  "var(--ui-palette-purple)",
  "var(--ui-palette-teal)",
  "var(--ui-palette-amber)",
  "var(--ui-palette-pink)",
  "var(--ui-palette-cyan)",
];

function metroLineColor(line: MetroLine, index: number): string {
  if (line.color) return line.color;
  return linePalette[index % linePalette.length]!;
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

function stationState(station: MetroStation, passing: MetroLine[]): MetroStationState {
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

function stationStateText(state: MetroStationState, labels: AgentMetroMapLabels): string {
  return {
    waiting: labels.stateWaiting,
    failed: labels.stateFailed,
    current: labels.stateCurrent,
    passed: labels.statePassed,
    upcoming: labels.stateUpcoming,
  }[state];
}

function stationAriaText(
  station: MetroStation,
  passing: MetroLine[],
  state: MetroStationState,
  labels: AgentMetroMapLabels,
): string {
  const parts = [station.label];
  if (passing.length > 1) parts.push(labels.interchange);
  if (passing.length > 0) parts.push(labels.passingLines(passing.map((l) => l.name).join("、")));
  parts.push(stationStateText(state, labels));
  return parts.join("，");
}

function lineExtraText(
  line: MetroLine,
  stationMap: Map<string, MetroStation>,
  labels: AgentMetroMapLabels,
): string {
  const idx = lineStopIndex(line);
  const stopName = idx >= 0 ? stationMap.get(line.stations[idx]!)?.label : undefined;
  const status = line.status ?? "running";
  const where =
    status === "idle"
      ? labels.lineIdle
      : status === "done"
        ? labels.lineDone
        : labels.linePosition(stopName ?? "", idx + 1, line.stations.length);
  return [line.model, where].filter(Boolean).join("，");
}

/** 属性选择器的引号内转义；渲染期调用，不依赖浏览器的 CSS.escape */
const quoteAttr = (value: string) => value.replace(/["\\]/g, "\\$&");

/** 选择对应的触发按钮选择器，用于定位详情卡与归还焦点 */
function selectionTriggerSelector(selection: Exclude<MetroSelection, null>): string {
  return "station" in selection
    ? `[data-metro-station="${quoteAttr(selection.station.id)}"]`
    : `[data-metro-line="${quoteAttr(selection.line.id)}"]`;
}

/** 把外部传入的选择解析为规范化后的站点或线路；不存在时视为未选择 */
function resolveSelection(
  selection: MetroSelection | undefined,
  metro: NormalizedMetro,
): Exclude<MetroSelection, null> | null {
  if (!selection) return null;
  if ("station" in selection) {
    const station = metro.stationMap.get(selection.station.id);
    return station ? { station } : null;
  }
  const line = metro.lines.find((item) => item.id === selection.line.id);
  return line ? { line } : null;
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
const stateTones: Record<MetroStationState, string> = {
  waiting: "bg-warning/15 text-warning",
  failed: "bg-destructive/15 text-destructive",
  current: "bg-(--metro-blue)/12 text-(--metro-blue)",
  passed: "bg-success/12 text-success",
  upcoming: "bg-muted text-muted-foreground",
};

function StationLinesList(props: {
  station: MetroStation;
  metro: NormalizedMetro;
  labels: AgentMetroMapLabels;
}) {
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
              {props.labels.stopOf(stopNo, line.stations.length)}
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
  labels: AgentMetroMapLabels;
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
          {props.labels.approve}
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
          {props.labels.reject}
        </button>
      ) : null}
    </div>
  );
}

function StationCardBody(props: {
  station: MetroStation;
  metro: NormalizedMetro;
  labels: AgentMetroMapLabels;
  onApprove?: (station: MetroStation) => void;
  onReject?: (station: MetroStation) => void;
  onClose: () => void;
}) {
  const { station, metro, labels } = props;
  const passing = metro.stationLines.get(station.id) ?? [];
  const state = stationState(station, passing);
  return (
    <>
      <div className="flex flex-wrap items-center gap-1.5 pr-5">
        {passing.length > 1 ? (
          <span className={cn(metroStates.badge, "bg-muted text-foreground")}>
            {labels.interchange}
          </span>
        ) : null}
        <span className={cn(metroStates.badge, stateTones[state])}>
          {stationStateText(state, labels)}
        </span>
        {station.duration ? (
          <span className="text-[11px] tabular-nums text-muted-foreground">{station.duration}</span>
        ) : null}
      </div>
      <span className="text-sm font-semibold text-foreground">{station.label}</span>
      {station.detail ? (
        <p className="m-0 text-xs leading-4 text-muted-foreground">{station.detail}</p>
      ) : null}
      <StationLinesList station={station} metro={metro} labels={labels} />
      <StationToolsList tools={station.tools} />
      <StationApprovalBar
        station={station}
        labels={labels}
        onApprove={props.onApprove}
        onReject={props.onReject}
        onClose={props.onClose}
      />
    </>
  );
}
type OpenSelection = Exclude<MetroSelection, null>;

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeArticleProps<TSource>(props: AgentMetroMapProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    selection: _selection,
    defaultSelection: _defaultSelection,
    onSelectionChange: _onSelectionChange,
    onApprove: _onApprove,
    onReject: _onReject,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function activeLineIds(
  opened: OpenSelection | null,
  hoveredLine: string | null,
  metro: NormalizedMetro,
): Set<string> | null {
  if (opened) {
    if ("line" in opened) return new Set([opened.line.id]);
    const list = metro.stationLines.get(opened.station.id) ?? [];
    return new Set(list.map((l) => l.id));
  }
  return hoveredLine ? new Set([hoveredLine]) : null;
}

function useMetroSelection(
  host: HTMLElement | null,
  metro: NormalizedMetro,
  props: Pick<AgentMetroMapBaseProps, "selection" | "defaultSelection" | "onSelectionChange">,
) {
  const [inner, setInner] = useState<MetroSelection>(props.defaultSelection ?? null);
  const controlled = props.selection !== undefined;
  const opened = resolveSelection(controlled ? props.selection : inner, metro);
  const triggerKey = opened ? selectionTriggerSelector(opened) : null;
  const change = (next: MetroSelection) => {
    if (!controlled) setInner(next);
    props.onSelectionChange?.(next);
  };
  const close = () => {
    if (triggerKey) host?.querySelector<HTMLElement>(triggerKey)?.focus();
    change(null);
  };
  return { opened, triggerKey, change, close };
}

function MetroLegend(props: {
  metro: NormalizedMetro;
  labels: AgentMetroMapLabels;
  focusLines: Set<string> | null;
  selectedLineId?: string;
  onHover: (id: string | null) => void;
  onSelect: (line: MetroLine) => void;
}) {
  return (
    <div data-slot="agent-metro-map-legend" className={metroStates.legend}>
      {props.metro.lines.map((line, index) => {
        const dimmed = props.focusLines !== null && !props.focusLines.has(line.id);
        const selected = props.selectedLineId === line.id;
        return (
          <button
            key={line.id}
            type="button"
            aria-expanded={selected}
            data-metro-line={line.id}
            className={cn(metroStates.chip, dimmed && "opacity-35", selected && "ring-2 ring-ring")}
            onMouseEnter={() => props.onHover(line.id)}
            onMouseLeave={() => props.onHover(null)}
            onClick={() => props.onSelect(line)}
          >
            <span
              aria-hidden="true"
              className="h-[3px] w-2.5 rounded-full"
              style={{ backgroundColor: metroLineColor(line, index) }}
            />
            <span>{line.name}</span>
            {line.logo ? (
              <span aria-hidden="true" className="inline-flex shrink-0 [&_svg]:size-3.5">
                {line.logo}
              </span>
            ) : null}
            <span className="sr-only">
              ，{lineExtraText(line, props.metro.stationMap, props.labels)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

interface MetroBoardProps {
  props: AgentMetroMapBaseProps;
  metro: NormalizedMetro;
  labels: AgentMetroMapLabels;
  /** 根节点元素：挂载后才可用，用于定位详情卡与归还焦点 */
  host: HTMLElement | null;
}

function MetroBoard({ props, metro, labels, host }: MetroBoardProps) {
  const [hoveredLine, setHoveredLine] = useState<string | null>(null);
  const sel = useMetroSelection(host, metro, props);
  const focusLines = activeLineIds(sel.opened, hoveredLine, metro);
  const opened = sel.opened;
  return (
    <>
      <MetroLegend
        metro={metro}
        labels={labels}
        focusLines={focusLines}
        selectedLineId={opened && "line" in opened ? opened.line.id : undefined}
        onHover={setHoveredLine}
        onSelect={(line) => sel.change({ line })}
      />
      <MetroCanvas
        metro={metro}
        labels={labels}
        focusLines={focusLines}
        selectedStationId={opened && "station" in opened ? opened.station.id : undefined}
        onSelectStation={(station) => sel.change({ station })}
      />
      {opened && sel.triggerKey ? (
        <MetroDetail
          key={sel.triggerKey}
          selection={opened}
          host={host}
          triggerSelector={sel.triggerKey}
          metro={metro}
          labels={labels}
          onApprove={props.onApprove}
          onReject={props.onReject}
          onClose={sel.close}
        />
      ) : null}
    </>
  );
}

const EMPTY_METRO: AgentMetroMapData = { stations: [], lines: [] };

export function AgentMetroMap<TSource = AgentMetroMapData>(props: AgentMetroMapProps<TSource>) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const titleId = useId();
  const data = useAdaptedData(props) ?? EMPTY_METRO;
  const metro = useMemo(() => normalizeMetro(data.stations, data.lines), [data]);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_METRO_MAP_LABELS, ...props.labels }),
    [props.labels],
  );
  const status = resolveDataStatus(props.status, metro.stations.length === 0);
  return (
    <article
      ref={setHost}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="agent-metro-map"
      data-status={status}
      className={cn(metroStates.shell, props.className)}
      {...nativeArticleProps(props)}
    >
      <h2 id={titleId} data-slot="agent-metro-map-title" className={metroStates.title}>
        {props.title ?? "智能体运行线路图"}
      </h2>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        <MetroBoard props={props} metro={metro} labels={labels} host={host} />
      </DataState>
    </article>
  );
}
