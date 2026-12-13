import type { MetroLabelSide, MetroLine, MetroStation } from "./agent-metro-map.types.js";

const lineHues = [248, 292, 165, 55, 350, 270];

export function metroLineColor(line: MetroLine, index: number): string {
  if (line.color) return line.color;
  const hue = lineHues[index % lineHues.length]!;
  return `oklch(from var(--ui-info, var(--primary)) l c ${hue})`;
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

export type DerivedStationState = "waiting" | "failed" | "current" | "passed" | "upcoming";

export function stationState(station: MetroStation, passing: MetroLine[]): DerivedStationState {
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

export function stationStateText(state: DerivedStationState): string {
  return {
    waiting: "待审批",
    failed: "失败",
    current: "列车在站",
    passed: "已通过",
    upcoming: "未到达",
  }[state];
}

export function stationAriaText(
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

export function lineExtraText(line: MetroLine, stationMap: Map<string, MetroStation>): string {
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
