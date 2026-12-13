import type { FinderEntry } from "./agent-finder.model.js";
import type { AgentFinderProps } from "./agent-finder.types.js";

type Locations = Parameters<NonNullable<AgentFinderProps["onArrange"]>>[0];
export interface FinderPoint {
  x: number;
  y: number;
}
export interface IconLayout {
  step: number;
  size: number;
  columns: number;
  width: number;
  positions: Map<string, FinderPoint>;
}
const rowStep = 124;
const fitX = (width: number, size: number, x: number) => Math.max(0, Math.min(width - size, x));
const fitY = (y: number) => Math.max(0, y);
export const iconLayout = (
  rows: FinderEntry[],
  width: number,
  saved: Map<string, FinderPoint> | undefined,
): IconLayout => {
  const columns = Math.max(3, Math.floor((width - 22) / 106));
  const step = Math.min(110, Math.floor(width / columns));
  const size = Math.min(100, step);
  const left = Math.min(20, Math.floor((width - step * columns) / 2)) + (step - size) / 2;
  const positions = new Map<string, FinderPoint>();
  const occupied: FinderPoint[] = [];
  for (const [i, row] of rows.entries()) {
    const stored = saved?.get(row.key);
    const slot = (index: number) => ({
      x: left + (index % columns) * step,
      y: 22 + Math.floor(index / columns) * rowStep,
    });
    let point = stored && stored.x + size <= width ? stored : slot(i);
    if (saved) {
      let index = i;
      while (
        occupied.some((p) => Math.abs(p.x - point.x) < size * 0.65 && Math.abs(p.y - point.y) < 90)
      )
        point = slot(++index);
      occupied.push(point);
    }
    positions.set(row.key, point);
  }
  return { columns, step, size, width, positions };
};

export const arrowDelta = (key: string) => {
  switch (key) {
    case "ArrowUp":
      return [0, -1] as const;
    case "ArrowDown":
      return [0, 1] as const;
    case "ArrowRight":
      return [1, 0] as const;
    case "ArrowLeft":
      return [-1, 0] as const;
  }
};
export const iconNeighbor = (selected: string, layout: IconLayout, key: string) => {
  const origin = layout.positions.get(selected)!;
  const [x, y] = arrowDelta(key) ?? [0, 0];
  let best = Infinity;
  let target = selected;
  for (const [id, point] of layout.positions) {
    if (key === "Home" || key === "End") {
      const score = (point.y * layout.width + point.x) * (key === "Home" ? 1 : -1);
      if (score < best) {
        best = score;
        target = id;
      }
      continue;
    }
    const dx = point.x - origin.x;
    const dy = point.y - origin.y;
    const forward = x * dx + y * dy;
    if (forward <= 0) continue;
    const score = Math.hypot(forward, (dy * x - dx * y) * 2);
    if (score < best) {
      best = score;
      target = id;
    }
  }
  return target;
};

export const moveIcon = (layout: IconLayout, key: string, dx: number, dy: number) => {
  const next = new Map(layout.positions);
  const origin = next.get(key)!;
  const target = { x: fitX(layout.width, layout.size, origin.x + dx), y: fitY(origin.y + dy) };
  for (const [id, point] of next) {
    if (id === key) continue;
    if (Math.abs(point.x - target.x) < layout.size * 0.5 && Math.abs(point.y - target.y) < 58) {
      next.set(id, origin);
      break;
    }
  }
  next.set(key, target);
  return next;
};
export const folderPositions = (rows: FinderEntry[], points: Map<string, FinderPoint>): Locations =>
  Object.fromEntries(rows.map((row) => [row.file?.id ?? row.agent.id, points.get(row.key)!]));
export const iconJump = (layout: IconLayout, key: string) => {
  const [x, y] = arrowDelta(key)!;
  return { x: x * layout.step, y: y * rowStep };
};
