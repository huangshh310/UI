// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * SignaturePad：手写签名板。Pointer Events + setPointerCapture 采集笔画，
 * 速度自适应线宽 + 二次贝塞尔平滑，DPR 适配并在容器尺寸变化时按原始笔画重绘。
 * 值为笔画 JSON 字符串（受控成对），ref 暴露 undo/redo/clear/toDataURL/toSVG 命令式 API。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";

export const signaturePadRootVariants = cva(
  "relative flex w-full flex-col overflow-hidden rounded-xl border border-solid border-border/80 bg-card font-sans transition-colors duration-(--ui-duration-fast) focus-within:border-ring dark:border-white/12",
  {
    variants: {
      disabled: {
        true: "opacity-50",
        false: "",
      },
    },
    defaultVariants: {
      disabled: false,
    },
  },
);

export const signaturePadCanvasVariants = cva(
  "block size-full touch-none outline-none select-none",
  {
    variants: {
      interactive: {
        true: "cursor-crosshair focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        false: "cursor-default",
      },
    },
    defaultVariants: {
      interactive: true,
    },
  },
);

export const signaturePadPlaceholderVariants = cva(
  "pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-sans text-sm text-muted-foreground/50 select-none",
);

/** SignaturePad 默认读屏文案 */
export const DEFAULT_SIGNATURE_PAD_LABELS: SignaturePadLabels = {
  canvas: "签名板",
  description: "使用鼠标或触控笔书写签名；Command 或 Ctrl+Z 撤销，加 Shift 重做",
};
export type SignatureFormat = "svg" | "json" | "png" | "jpeg";

/** 命令式 API：通过 ref 暴露给使用方 */
export interface SignaturePadRef {
  /** 撤销上一笔 */
  undo: () => void;
  /** 重做被撤销的笔画 */
  redo: () => void;
  /** 清空全部笔画 */
  clear: () => void;
  /** 当前是否没有任何笔画 */
  isEmpty: () => boolean;
  canUndo: () => boolean;
  canRedo: () => boolean;
  /** 栅格化导出 dataURL；jpeg 自动铺白底 */
  toDataURL: (format?: "png" | "jpeg", scale?: number) => string;
  /** 矢量导出 SVG 字符串 */
  toSVG: (size?: number) => string;
}

/** SignaturePad 内部生成的读屏文案 */
export interface SignaturePadLabels {
  /** 画布默认无障碍名称 */
  canvas: string;
  /** 画布的操作说明（aria-describedby） */
  description: string;
}

export interface SignaturePadProps {
  /** 受控值：笔画 JSON 字符串（空字符串表示空白） */
  value?: string;
  /** 非受控初始值 */
  defaultValue?: string;
  /** 笔画变化回调（每次笔画结束/撤销/重做/清空） */
  onValueChange?: (json: string) => void;
  /** 单次笔画结束回调 */
  onStrokeEnd?: () => void;
  /** 禁用：变暗且拒绝输入 */
  disabled?: boolean;
  /** 只读：墨色正常但拒绝输入 */
  readOnly?: boolean;
  /** 表单字段名：提供后渲染隐藏 input 同步笔画数据 */
  name?: string;
  /** 隐藏字段格式：svg/json 直写文本，png/jpeg 栅格化 dataURL */
  format?: SignatureFormat;
  /** 笔迹颜色，默认前景色 */
  penColor?: string;
  /** 笔锋最小宽度（快速书写） */
  minWidth?: number;
  /** 笔锋最大宽度（慢速书写） */
  maxWidth?: number;
  /** 仅接受触控笔（pen）输入，抑制手指/鼠标书写 */
  stylusOnly?: boolean;
  /** 右下角操作区（如清除/完成按钮） */
  actions?: ReactNode;
  /** 占位提示文案（空白时居中显示） */
  placeholder?: string;
  /** 容器类名：尺寸由使用方控制 */
  className?: string;
  /** 画布无障碍名称；优先于 labels.canvas */
  "aria-label"?: string;
  /** 覆盖组件内部文案（默认无障碍名称与操作说明） */
  labels?: Partial<SignaturePadLabels>;
  /** 命令式 API 引用 */
  ref?: Ref<SignaturePadRef>;
}
interface PenOptions {
  /** 省略时绘制瞬间取画布计算样式的 color（跟随主题） */
  penColor?: string;
  minWidth: number;
  maxWidth: number;
}

/** 解析笔迹颜色：显式值 > 画布计算样式 > 兜底深色 */
const resolvePenColor = (canvas: HTMLCanvasElement | null, penColor?: string) => {
  if (penColor) return penColor;
  if (!canvas || typeof getComputedStyle !== "function") return "#171717";
  return getComputedStyle(canvas).color || "#171717";
};

type Ctx2d = CanvasRenderingContext2D;

const renderDot = (
  ctx: Ctx2d,
  point: StrokePoint,
  radius: number,
  scaleX: number,
  scaleY: number,
) => {
  ctx.beginPath();
  ctx.arc(point.x * scaleX, point.y * scaleY, radius, 0, Math.PI * 2);
  ctx.fill();
};

const renderStroke = (
  ctx: Ctx2d,
  stroke: Stroke,
  pen: PenOptions,
  scaleX: number,
  scaleY: number,
) => {
  const [first] = stroke.points;
  if (!first) return;
  const segments = strokeSegments(stroke, pen.minWidth, pen.maxWidth);
  if (segments.length === 0) {
    renderDot(ctx, first, pen.maxWidth / 2, scaleX, scaleY);
    return;
  }
  for (const seg of segments) {
    ctx.beginPath();
    ctx.lineWidth = seg.width;
    ctx.moveTo(seg.x1 * scaleX, seg.y1 * scaleY);
    ctx.quadraticCurveTo(seg.cx * scaleX, seg.cy * scaleY, seg.x2 * scaleX, seg.y2 * scaleY);
    ctx.stroke();
  }
};

/** 全量重绘：清空后按顺序重放所有笔画（含进行中的当前笔） */
const paintStrokes = (
  canvas: HTMLCanvasElement,
  strokes: Stroke[],
  active: Stroke | null,
  pen: PenOptions,
) => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  // 虚拟空间各向同性：x/y 共用同一缩放（y 上限随容器宽高比变化），笔迹宽高比永不失真
  const scaleX = canvas.width / VIRTUAL_SPACE;
  const scaleY = scaleX;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const color = resolvePenColor(canvas, pen.penColor);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  for (const stroke of strokes) renderStroke(ctx, stroke, pen, scaleX, scaleY);
  if (active) renderStroke(ctx, active, pen, scaleX, scaleY);
};

/** 按容器尺寸与 DPR 同步画布像素尺寸；尺寸变化返回 true */
const fitCanvas = (canvas: HTMLCanvasElement) => {
  const rect = canvas.getBoundingClientRect();
  const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width === width && canvas.height === height) return false;
  canvas.width = width;
  canvas.height = height;
  return true;
};

type PaintState = { strokes: Stroke[]; activeStroke: Stroke | null; pen: PenOptions };

/** DPR 适配与尺寸观察：初次同步画布像素尺寸，容器变化时按原始笔画重绘 */
const observeCanvasResize = (
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  paintRef: React.RefObject<PaintState>,
) => {
  const canvas = canvasRef.current;
  if (!canvas) return;
  const repaint = () => {
    fitCanvas(canvas);
    paintStrokes(
      canvas,
      paintRef.current.strokes,
      paintRef.current.activeStroke,
      paintRef.current.pen,
    );
  };
  repaint();
  if (typeof ResizeObserver === "undefined") return;
  const observer = new ResizeObserver(repaint);
  observer.observe(canvas);
  return () => observer.disconnect();
};

interface SignatureCanvasProps {
  strokes: Stroke[];
  activeStroke: Stroke | null;
  pen: PenOptions;
  interactive: boolean;
  ariaLabel: string;
  descriptionId: string;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  onPointerStart: (event: React.PointerEvent<HTMLCanvasElement>) => void;
  onPointerMove: (event: React.PointerEvent<HTMLCanvasElement>) => void;
  onPointerEnd: (event: React.PointerEvent<HTMLCanvasElement>) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => void;
}

const SignatureCanvas = ({
  strokes,
  activeStroke,
  pen,
  interactive,
  ariaLabel,
  descriptionId,
  canvasRef,
  onPointerStart,
  onPointerMove,
  onPointerEnd,
  onKeyDown,
}: SignatureCanvasProps) => {
  const paintRef = useRef<PaintState>({ strokes, activeStroke, pen });
  useEffect(() => {
    paintRef.current = { strokes, activeStroke, pen };
  }, [strokes, activeStroke, pen]);

  // 笔画数据变化即时重绘（jsdom 无 2d 上下文时安全跳过）
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) paintStrokes(canvas, strokes, activeStroke, pen);
  }, [strokes, activeStroke, pen, canvasRef]);

  useEffect(() => observeCanvasResize(canvasRef, paintRef), [canvasRef]);

  /* oxlint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex -- role=application 是绘制部件的正确角色；无原生交互元素可表达签名板语义 */
  return (
    <div
      role="application"
      aria-label={ariaLabel}
      aria-describedby={descriptionId}
      tabIndex={interactive ? 0 : -1}
      data-interactive={interactive || undefined}
      className="absolute inset-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
      onKeyDown={onKeyDown}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={signaturePadCanvasVariants({ interactive })}
        onPointerDown={onPointerStart}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      />
    </div>
  );
  /* oxlint-enable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex */
};
interface StrokePoint {
  x: number;
  y: number;
  /** 性能时间戳（毫秒），用于速度估算 */
  t: number;
}

interface Stroke {
  points: StrokePoint[];
  width: number;
}

interface StrokeDocument {
  version: 1;
  /** 虚拟画布边长（坐标最大值），固定 1000 */
  space: number;
  strokes: Stroke[];
}

const VIRTUAL_SPACE = 1000;

/** 速度参考：每秒穿越虚拟画布宽度的速度视为「最快」 */
const SPEED_REFERENCE = 1200;

const clamp = (n: number, lo: number, hi: number) => Math.min(Math.max(n, lo), hi);

/** 速度自适应线宽：慢速粗、快速细 */
const widthForSpeed = (speed: number, minWidth: number, maxWidth: number) => {
  const ratio = clamp(speed / SPEED_REFERENCE, 0, 1);
  return maxWidth - (maxWidth - minWidth) * ratio;
};

/** 相邻两点速度（虚拟单位/秒）；首点返回 0 表示「静止起笔」 */
const pointSpeed = (prev: StrokePoint | undefined, next: StrokePoint) => {
  if (!prev) return 0;
  const dt = (next.t - prev.t) / 1000;
  if (dt <= 0) return 0;
  return Math.hypot(next.x - prev.x, next.y - prev.y) / dt;
};

interface StrokeSegment {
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
const strokeSegments = (stroke: Stroke, minWidth: number, maxWidth: number): StrokeSegment[] => {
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
const strokeToPath = (stroke: Stroke, minWidth: number, maxWidth: number, scale: number) => {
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
const strokesToSVG = (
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
const serializeStrokes = (strokes: Stroke[]): string =>
  JSON.stringify({ version: 1, space: VIRTUAL_SPACE, strokes } satisfies StrokeDocument);

/** 解析 JSON 笔画文档；非法或结构不符返回 null */
const parseStrokes = (json: string): Stroke[] | null => {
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
const toVirtualPoint = (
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
interface StrokeMachine {
  strokes: Stroke[];
  activeStroke: Stroke | null;
  startStroke: (point: StrokePoint) => void;
  extendStroke: (point: StrokePoint) => void;
  endStroke: () => boolean;
  cancelStroke: () => void;
  undo: () => void;
  redo: () => void;
  clear: () => void;
  isEmpty: boolean;
  canUndo: boolean;
  canRedo: boolean;
}

type History = { undo: Stroke[][]; redo: Stroke[][] };
type SetStrokes = React.Dispatch<React.SetStateAction<Stroke | null>>;

interface StrokeActionDeps {
  strokes: Stroke[];
  activeStroke: Stroke | null;
  maxWidth?: number;
  setActiveStroke: SetStrokes;
  pushHistory: (snapshot: Stroke[]) => void;
  emit: (next: Stroke[]) => void;
  onStrokeEnd?: () => void;
}

/** 笔画生命周期动作：起笔/续笔/收笔，收笔时快照入撤销栈并提交 */
const buildStrokeActions = (deps: StrokeActionDeps) => ({
  startStroke: (point: StrokePoint) => {
    deps.setActiveStroke({ points: [point], width: deps.maxWidth ?? 3.2 });
  },
  extendStroke: (point: StrokePoint) => {
    deps.setActiveStroke((prev) => (prev ? { ...prev, points: [...prev.points, point] } : prev));
  },
  endStroke: () => {
    if (!deps.activeStroke || deps.activeStroke.points.length === 0) return false;
    deps.pushHistory(deps.strokes);
    deps.setActiveStroke(null);
    deps.emit([...deps.strokes, deps.activeStroke]);
    deps.onStrokeEnd?.();
    return true;
  },
});

interface HistoryActionDeps {
  strokes: Stroke[];
  history: History;
  setHistory: React.Dispatch<React.SetStateAction<History>>;
  setActiveStroke: SetStrokes;
  pushHistory: (snapshot: Stroke[]) => void;
  emit: (next: Stroke[]) => void;
}

/** 撤销/重做/清空动作：undo 与 redo 互相入栈，clear 视为一次可撤销提交 */
const buildHistoryActions = (deps: HistoryActionDeps) => ({
  undo: () => {
    const before = deps.history.undo.at(-1);
    if (!before) return;
    deps.setHistory({
      undo: deps.history.undo.slice(0, -1),
      redo: [...deps.history.redo, deps.strokes],
    });
    deps.emit(before);
  },
  redo: () => {
    const after = deps.history.redo.at(-1);
    if (!after) return;
    deps.setHistory({
      undo: [...deps.history.undo, deps.strokes],
      redo: deps.history.redo.slice(0, -1),
    });
    deps.emit(after);
  },
  clear: () => {
    if (deps.strokes.length === 0) return;
    deps.pushHistory(deps.strokes);
    deps.setActiveStroke(null);
    deps.emit([]);
  },
});

const EMPTY_JSON = serializeStrokes([]);

const useSignatureStrokes = (props: SignaturePadProps): StrokeMachine => {
  const [innerJson, setInnerJson] = useState<string>(props.defaultValue ?? EMPTY_JSON);
  const currentJson = props.value !== undefined ? props.value : innerJson;
  const strokes = parseStrokes(currentJson) ?? [];

  const [activeStroke, setActiveStroke] = useState<Stroke | null>(null);
  const [history, setHistory] = useState<History>({ undo: [], redo: [] });
  // 本组件提交标记：区分「自己 emit 的值回流」与「外部重置」
  const selfEmittedRef = useRef(false);

  useEffect(() => {
    if (!selfEmittedRef.current) {
      setHistory({ undo: [], redo: [] });
      setActiveStroke(null);
    }
    selfEmittedRef.current = false;
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- 仅在值快照变化时重置历史，刻意只依赖 currentJson
  }, [currentJson]);

  const emit = (next: Stroke[]) => {
    const json = serializeStrokes(next);
    selfEmittedRef.current = true;
    if (props.value === undefined) setInnerJson(json);
    props.onValueChange?.(json);
  };

  const pushHistory = (snapshot: Stroke[]) =>
    setHistory((prev) => ({ undo: [...prev.undo, snapshot], redo: [] }));

  const shared = { strokes, setActiveStroke, pushHistory, emit };
  // oxlint-disable-next-line react/refs -- 误报：buildStrokeActions 仅接收值与回调，构建过程不读取任何 ref
  const strokeActions = buildStrokeActions({
    ...shared,
    activeStroke,
    maxWidth: props.maxWidth,
    onStrokeEnd: props.onStrokeEnd,
  });
  // oxlint-disable-next-line react/refs -- 误报：buildHistoryActions 仅接收值与回调，构建过程不读取任何 ref
  const historyActions = buildHistoryActions({ ...shared, history, setHistory });

  return {
    strokes,
    activeStroke,
    ...strokeActions,
    cancelStroke: () => setActiveStroke(null),
    ...historyActions,
    isEmpty: strokes.length === 0,
    canUndo: history.undo.length > 0,
    canRedo: history.redo.length > 0,
  };
};
interface PenSpec {
  penColor?: string;
  minWidth: number;
  maxWidth: number;
}

/** 栅格化导出：离屏画布按 scale 放大重绘；jpeg 铺白底 */
const rasterize = (
  source: HTMLCanvasElement | null,
  pen: PenSpec,
  strokes: Stroke[],
  format: "png" | "jpeg",
  scale: number,
) => {
  if (!source || typeof document === "undefined") return "";
  const offscreen = document.createElement("canvas");
  const ratio = (source.width / VIRTUAL_SPACE) * scale;
  offscreen.width = Math.max(1, Math.round(VIRTUAL_SPACE * ratio));
  offscreen.height = Math.max(
    1,
    Math.round((source.height / Math.max(source.width, 1)) * offscreen.width),
  );
  const ctx = offscreen.getContext("2d");
  if (!ctx || typeof offscreen.toDataURL !== "function") return "";
  if (format === "jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, offscreen.width, offscreen.height);
  }
  paintStrokes(offscreen, strokes, null, pen);
  return offscreen.toDataURL(`image/${format}`);
};

/** 文本格式隐藏值：svg/json 直写（颜色用显式值或兜底深色），空画布输出空串 */
const serializeTextual = (strokes: Stroke[], format: "svg" | "json", pen: PenSpec) => {
  if (strokes.length === 0) return "";
  if (format === "json") return serializeStrokes(strokes);
  return strokesToSVG(strokes, {
    size: 300,
    minWidth: pen.minWidth,
    maxWidth: pen.maxWidth,
    penColor: pen.penColor ?? "#171717",
  });
};

type Machine = ReturnType<typeof useSignatureStrokes>;

interface PointerDeps {
  interactive: boolean;
  stylusOnly?: boolean;
  machine: Machine;
}

/** 指针事件处理：按下起笔（捕获指针）、移动续笔、抬起/取消收笔 */
const buildPointerHandlers = ({ interactive, stylusOnly, machine }: PointerDeps) => ({
  onPointerStart: (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive || (stylusOnly && event.pointerType !== "pen")) return;
    if (event.button !== 0) return;
    const point = toVirtualPoint(
      event.clientX,
      event.clientY,
      event.currentTarget.getBoundingClientRect(),
      event.timeStamp,
    );
    if (!point) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    machine.startStroke(point);
  },
  onPointerMove: (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!machine.activeStroke) return;
    const point = toVirtualPoint(
      event.clientX,
      event.clientY,
      event.currentTarget.getBoundingClientRect(),
      event.timeStamp,
    );
    if (point) machine.extendStroke(point);
  },
  onPointerEnd: (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!machine.activeStroke) return;
    if (event.type === "pointercancel") machine.cancelStroke();
    else machine.endStroke();
  },
});

interface ImperativeDeps {
  machine: Machine;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  pen: () => PenSpec;
  minWidth: number;
  maxWidth: number;
  penColor?: string;
}

/** 命令式 API：撤销/重做/清空与导出，全部委托状态机与画布导出工具 */
const useImperativeApi = (
  { machine, canvasRef, pen, minWidth, maxWidth, penColor }: ImperativeDeps,
  ref?: SignaturePadProps["ref"],
) =>
  useImperativeHandle(ref, (): SignaturePadRef => ({
    undo: machine.undo,
    redo: machine.redo,
    clear: machine.clear,
    isEmpty: () => machine.isEmpty,
    canUndo: () => machine.canUndo,
    canRedo: () => machine.canRedo,
    toDataURL: (rasterFormat: "png" | "jpeg" = "png", scale = 2) =>
      rasterize(canvasRef.current, pen(), machine.strokes, rasterFormat, scale),
    toSVG: (size = 300) =>
      strokesToSVG(machine.strokes, {
        size,
        minWidth,
        maxWidth,
        penColor: resolvePenColor(canvasRef.current, penColor),
      }),
  }));

/** 表单隐藏值：栅格格式在笔画提交后同步（画布外部系统），文本格式渲染期纯派生 */
const useHiddenValue = (
  props: SignaturePadProps,
  machine: Machine,
  pen: () => PenSpec,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
) => {
  const format = props.format ?? "svg";
  const isRaster = format === "png" || format === "jpeg";
  const [rasterValue, setRasterValue] = useState("");
  // oxlint-disable-next-line react-hooks/exhaustive-deps -- 误报：依赖数组已完整列出，规则要求补的空数组反而会造成死循环语义偏差
  useEffect(() => {
    if (!props.name || !isRaster) return;
    // oxlint-disable-next-line react/set-state-in-effect -- 栅格化依赖真实画布这一外部系统，无法在渲染期纯派生
    setRasterValue(rasterize(canvasRef.current, pen(), machine.strokes, format, 2));
    // 画布初次挂载时为空、栅格化输出空串，属正确初始态
  }, [props.name, isRaster, machine.strokes, format, pen, canvasRef]);
  if (!props.name) return "";
  if (isRaster) return rasterValue;
  const textual = serializeTextual(machine.strokes, format, pen()); // oxlint-disable-line react/refs -- 误报：纯数据序列化，不读取任何 ref
  return textual;
};

/** 键盘处理：Cmd/Ctrl+Z 撤销，加 Shift 重做 */
const buildKeyDownHandler = (machine: Machine) => (event: React.KeyboardEvent<HTMLDivElement>) => {
  if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "z") return;
  event.preventDefault();
  if (event.shiftKey) machine.redo();
  else machine.undo();
};

interface PadViewInput {
  props: SignaturePadProps;
  labels: SignaturePadLabels;
  machine: Machine;
  interactive: boolean;
  descriptionId: string;
  hiddenValue: string;
  pen: PenOptions;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

/** 呈现层：隐藏表单值、画布、占位符与右下操作区，纯函数组装 JSX */
const renderPadBody = ({
  props,
  labels,
  machine,
  interactive,
  descriptionId,
  hiddenValue,
  pen,
  canvasRef,
}: PadViewInput) => (
  <div
    data-slot="signature-pad"
    className={cn(signaturePadRootVariants({ disabled: Boolean(props.disabled) }), props.className)}
  >
    {/* oxlint-disable-next-line react/refs -- 误报：hiddenValue 为纯字符串派生值，不读取任何 ref */}
    {props.name && <input type="hidden" name={props.name} value={hiddenValue} />}
    <span id={descriptionId} hidden>
      {labels.description}
    </span>
    <SignatureCanvas
      strokes={machine.strokes}
      activeStroke={machine.activeStroke}
      pen={pen}
      interactive={interactive}
      ariaLabel={props["aria-label"] ?? labels.canvas}
      descriptionId={descriptionId}
      canvasRef={canvasRef}
      {...buildPointerHandlers({ interactive, stylusOnly: props.stylusOnly, machine })}
      onKeyDown={buildKeyDownHandler(machine)}
    />
    {machine.isEmpty && !machine.activeStroke && props.placeholder && (
      <span className={signaturePadPlaceholderVariants()}>{props.placeholder}</span>
    )}
    {props.actions && (
      <div
        data-slot="signature-pad-actions"
        className="absolute right-2 bottom-2 flex items-center gap-1.5"
      >
        {props.actions}
      </div>
    )}
  </div>
);

export const SignaturePad = (props: SignaturePadProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const descriptionId = useId();
  const machine = useSignatureStrokes(props);
  const interactive = !props.disabled && !props.readOnly;
  const minWidth = props.minWidth ?? 0.8;
  const maxWidth = props.maxWidth ?? 3.2;
  const labels = useMemo(
    () => ({ ...DEFAULT_SIGNATURE_PAD_LABELS, ...props.labels }),
    [props.labels],
  );

  const pen = useCallback(
    () => ({ penColor: props.penColor, minWidth, maxWidth }),
    [props.penColor, minWidth, maxWidth],
  );

  useImperativeApi(
    { machine, canvasRef, pen, minWidth, maxWidth, penColor: props.penColor },
    props.ref,
  );
  const hiddenValue = useHiddenValue(props, machine, pen, canvasRef);

  // oxlint-disable-next-line react/refs -- 误报：传递 ref 对象本身而非读取 .current，呈现函数仅在 JSX 属性中继续透传
  return renderPadBody({
    props,
    labels,
    machine,
    interactive,
    descriptionId,
    hiddenValue,
    pen: pen(),
    canvasRef,
  });
};
