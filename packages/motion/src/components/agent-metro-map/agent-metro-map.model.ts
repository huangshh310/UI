import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentMetroMapLabels,
  MetroLabelSide,
  MetroLine,
  MetroSelection,
  MetroStation,
  MetroStationState,
} from "./agent-metro-map.types.js";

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

export function metroLineColor(line: MetroLine, index: number): string {
  if (line.color) return line.color;
  return linePalette[index % linePalette.length]!;
}

export interface NormalizedMetro {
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

export function normalizeMetro(
  rawStations: MetroStation[],
  rawLines: MetroLine[],
): NormalizedMetro {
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

export function lineStopIndex(line: MetroLine): number {
  const status = line.status ?? "running";
  if (status === "idle") return -1;
  if (status === "done") return line.stations.length - 1;
  return Math.max(0, line.stations.indexOf(line.at ?? line.stations[0]!));
}

export function stationState(station: MetroStation, passing: MetroLine[]): MetroStationState {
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

export function stationStateText(state: MetroStationState, labels: AgentMetroMapLabels): string {
  return {
    waiting: labels.stateWaiting,
    failed: labels.stateFailed,
    current: labels.stateCurrent,
    passed: labels.statePassed,
    upcoming: labels.stateUpcoming,
  }[state];
}

export function stationAriaText(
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

export function lineExtraText(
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
export function selectionTriggerSelector(selection: Exclude<MetroSelection, null>): string {
  return "station" in selection
    ? `[data-metro-station="${quoteAttr(selection.station.id)}"]`
    : `[data-metro-line="${quoteAttr(selection.line.id)}"]`;
}

/** 把外部传入的选择解析为规范化后的站点或线路；不存在时视为未选择 */
export function resolveSelection(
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

export function pickLabelSide(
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
