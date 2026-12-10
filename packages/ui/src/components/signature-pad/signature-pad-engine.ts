/**
 * SignaturePad 笔画引擎：点采样、速度自适应线宽与平滑路径生成的纯逻辑。
 * 坐标统一使用 0-1000 的虚拟画布空间，渲染/导出时按需缩放，分辨率天然无关。
 */

export interface StrokePoint {
  x: number;
  y: number;
  /** 性能时间戳（毫秒），用于速度估算 */
  t: number;
}

export interface Stroke {
  points: StrokePoint[];
  width: number;
}

export interface StrokeDocument {
  version: 1;
  /** 虚拟画布边长（坐标最大值），固定 1000 */
  space: number;
  strokes: Stroke[];
}

export const VIRTUAL_SPACE = 1000;

/** 速度参考：每秒穿越虚拟画布宽度的速度视为「最快」 */
const SPEED_REFERENCE = 1200;

const clamp = (n: number, lo: number, hi: number) => Math.min(Math.max(n, lo), hi);

/** 速度自适应线宽：慢速粗、快速细 */
export const widthForSpeed = (speed: number, minWidth: number, maxWidth: number) => {
  const ratio = clamp(speed / SPEED_REFERENCE, 0, 1);
  return maxWidth - (maxWidth - minWidth) * ratio;
};

/** 相邻两点速度（虚拟单位/秒）；首点返回 0 表示「静止起笔」 */
export const pointSpeed = (prev: StrokePoint | undefined, next: StrokePoint) => {
  if (!prev) return 0;
  const dt = (next.t - prev.t) / 1000;
  if (dt <= 0) return 0;
  return Math.hypot(next.x - prev.x, next.y - prev.y) / dt;
};

export interface StrokeSegment {
  x1: number;
  y1: number;
  cx: number;
  cy: number;
  x2: number;
  y2: number;
  width: number;
}

/**
 * 将笔画点列展开为平滑段：二次贝塞尔以相邻点中点为端点、采样点为控制点。
 * 单点笔画返回空数组（由调用方按圆点渲染）。
 */
export const strokeSegments = (
  stroke: Stroke,
  minWidth: number,
  maxWidth: number,
): StrokeSegment[] => {
  const { points } = stroke;
  if (points.length < 2) return [];
  const segments: StrokeSegment[] = [];
  let width = widthForSpeed(pointSpeed(undefined, points[0]!), minWidth, maxWidth);
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1]!;
    const curr = points[i]!;
    const target = widthForSpeed(pointSpeed(prev, curr), minWidth, maxWidth);
    width = width + (target - width) * 0.45;
    const isLast = i === points.length - 1;
    const end = isLast
      ? { x: curr.x, y: curr.y }
      : { x: (curr.x + points[i + 1]!.x) / 2, y: (curr.y + points[i + 1]!.y) / 2 };
    const start =
      i === 1 ? { x: prev.x, y: prev.y } : { x: (prev.x + curr.x) / 2, y: (prev.y + curr.y) / 2 };
    segments.push({
      x1: start.x,
      y1: start.y,
      cx: curr.x,
      cy: curr.y,
      x2: end.x,
      y2: end.y,
      width,
    });
  }
  return segments;
};

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * 生成 SVG path 串：宽度取笔画平均宽度（矢量格式不携带逐段宽度时以描边宽度近似），
 * 单点笔画退化为零长度路径并依赖 round linecap 成点。
 */
export const strokeToPath = (stroke: Stroke, minWidth: number, maxWidth: number, scale: number) => {
  const segments = strokeSegments(stroke, minWidth, maxWidth);
  const [first] = stroke.points;
  if (!first) return { d: "", width: 0 };
  if (segments.length === 0) {
    const x = round(first.x * scale);
    const y = round(first.y * scale);
    return { d: `M${x} ${y}L${x} ${y}`, width: maxWidth };
  }
  const parts = segments.map((seg, index) => {
    const prefix = index === 0 ? `M${round(seg.x1 * scale)} ${round(seg.y1 * scale)}` : "";
    return `${prefix}Q${round(seg.cx * scale)} ${round(seg.cy * scale)} ${round(seg.x2 * scale)} ${round(seg.y2 * scale)}`;
  });
  const avgWidth = segments.reduce((sum, seg) => sum + seg.width, 0) / segments.length;
  return { d: parts.join(""), width: avgWidth };
};

/** 整份笔画文档导出为独立 SVG 字符串 */
export const strokesToSVG = (
  strokes: Stroke[],
  opts: { size: number; penColor: string; minWidth: number; maxWidth: number },
) => {
  const scale = opts.size / VIRTUAL_SPACE;
  const paths = strokes
    .map((stroke) => {
      const { d, width } = strokeToPath(stroke, opts.minWidth, opts.maxWidth, scale);
      if (!d) return "";
      return `<path d="${d}" fill="none" stroke="${opts.penColor}" stroke-width="${round(width)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    })
    .filter(Boolean)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${opts.size} ${opts.size}">${paths}</svg>`;
};

/** 序列化为受控/表单使用的 JSON 字符串 */
export const serializeStrokes = (strokes: Stroke[]): string =>
  JSON.stringify({ version: 1, space: VIRTUAL_SPACE, strokes } satisfies StrokeDocument);

/** 解析 JSON 笔画文档；非法或结构不符返回 null */
export const parseStrokes = (json: string): Stroke[] | null => {
  try {
    const doc = JSON.parse(json) as Partial<StrokeDocument>;
    if (!Array.isArray(doc.strokes)) return null;
    const valid = doc.strokes.every(
      (stroke) =>
        Array.isArray(stroke?.points) &&
        stroke.points.every(
          (p) => typeof p?.x === "number" && typeof p?.y === "number" && typeof p?.t === "number",
        ),
    );
    return valid ? (doc.strokes as Stroke[]) : null;
  } catch {
    return null;
  }
};

/** 画布坐标事件换算到虚拟空间：宽固定 0-1000，高按容器宽高比等比映射，笔迹不随拉伸变形 */
export const toVirtualPoint = (
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  time: number,
): StrokePoint | null => {
  if (rect.width <= 0 || rect.height <= 0) return null;
  const virtualHeight = (rect.height / rect.width) * VIRTUAL_SPACE;
  return {
    x: clamp(((clientX - rect.left) / rect.width) * VIRTUAL_SPACE, 0, VIRTUAL_SPACE),
    y: clamp(((clientY - rect.top) / rect.height) * virtualHeight, 0, virtualHeight),
    t: time,
  };
};
