import type { MetroLine, MetroStation } from "./agent-metro-map.types.js";
import { lineStopIndex } from "./agent-metro-map.model.js";

export interface Point {
  x: number;
  y: number;
}

export interface MetroLayout {
  width: number;
  height: number;
  points: Map<string, Point>;
}

const PAD_X = 68;
const PAD_Y = 54;
const STEP_X = 96;
const STEP_Y = 74;

export function buildMetroLayout(stations: MetroStation[]): MetroLayout {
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

export function buildEdgeSlots(lines: MetroLine[]): Map<string, string[]> {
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

export interface LinePaths {
  traveled: string[];
  upcoming: string[];
}

export function buildLinePaths(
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
