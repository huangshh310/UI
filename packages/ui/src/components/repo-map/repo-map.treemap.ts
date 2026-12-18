export interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

function worstAspect(row: readonly number[], rowSum: number, side: number): number {
  if (row.length === 0 || side <= 0 || rowSum <= 0) return Infinity;
  const maxV = Math.max(...row);
  const minV = Math.min(...row);
  const s2 = side * side;
  const r2 = rowSum * rowSum;
  return Math.max((s2 * maxV) / r2, r2 / (s2 * Math.max(minV, 1e-6)));
}

function placeRow<T>(
  items: readonly { item: T; area: number }[],
  rowSum: number,
  rect: RectBox,
  horizontal: boolean,
): { placed: Array<{ item: T; box: RectBox }>; rest: RectBox } {
  const placed: Array<{ item: T; box: RectBox }> = [];
  if (horizontal) {
    const rowW = rect.h > 0 ? rowSum / rect.h : 0;
    let cy = rect.y;
    for (const entry of items) {
      const h = rowW > 0 ? entry.area / rowW : 0;
      placed.push({ item: entry.item, box: { x: rect.x, y: cy, w: rowW, h } });
      cy += h;
    }
    return {
      placed,
      rest: { x: rect.x + rowW, y: rect.y, w: Math.max(0, rect.w - rowW), h: rect.h },
    };
  }
  const rowH = rect.w > 0 ? rowSum / rect.w : 0;
  let cx = rect.x;
  for (const entry of items) {
    const w = rowH > 0 ? entry.area / rowH : 0;
    placed.push({ item: entry.item, box: { x: cx, y: rect.y, w, h: rowH } });
    cx += w;
  }
  return {
    placed,
    rest: { x: rect.x, y: rect.y + rowH, w: rect.w, h: Math.max(0, rect.h - rowH) },
  };
}

export function squarifyLayout<T>(
  entries: readonly { item: T; weight: number }[],
  bounds: RectBox,
): Array<{ item: T; box: RectBox }> {
  const totalW = entries.reduce((acc, e) => acc + Math.max(1, e.weight), 0);
  const totalArea = bounds.w * bounds.h;
  if (entries.length === 0 || totalW <= 0 || totalArea <= 0) return [];
  const scaled = entries.map((e) => ({
    item: e.item,
    area: (Math.max(1, e.weight) / totalW) * totalArea,
  }));
  const result: Array<{ item: T; box: RectBox }> = [];
  let rect = { ...bounds };
  let idx = 0;

  while (idx < scaled.length) {
    const horizontal = rect.w >= rect.h;
    const side = Math.max(1, horizontal ? rect.h : rect.w);
    const row = [scaled[idx]!];
    const areas = [scaled[idx]!.area];
    let rowSum = scaled[idx]!.area;
    idx += 1;
    while (idx < scaled.length) {
      const next = scaled[idx]!;
      if (
        worstAspect([...areas, next.area], rowSum + next.area, side) >
        worstAspect(areas, rowSum, side)
      )
        break;
      row.push(next);
      areas.push(next.area);
      rowSum += next.area;
      idx += 1;
    }
    const step = placeRow(row, rowSum, rect, horizontal);
    result.push(...step.placed);
    rect = step.rest;
  }
  return result;
}
