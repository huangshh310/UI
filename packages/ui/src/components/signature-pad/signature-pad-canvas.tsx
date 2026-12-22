"use client";

/**
 * SignaturePad 画布生命周期：DPR 适配、ResizeObserver 重绘与笔画光栅渲染。
 * canvas 仅承担呈现；交互焦点（键盘撤销/重做）在外层 role=application 容器上。
 */
import { useEffect, useRef } from "react";
import { strokeSegments, VIRTUAL_SPACE } from "./signature-pad-engine.js";
import type { Stroke, StrokePoint } from "./signature-pad-engine.js";
import { signaturePadCanvasVariants } from "./signature-pad.variants.js";

export interface PenOptions {
  /** 省略时绘制瞬间取画布计算样式的 color（跟随主题） */
  penColor?: string;
  minWidth: number;
  maxWidth: number;
}

/** 解析笔迹颜色：显式值 > 画布计算样式 > 兜底深色 */
export const resolvePenColor = (canvas: HTMLCanvasElement | null, penColor?: string) => {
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
export const paintStrokes = (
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
export const fitCanvas = (canvas: HTMLCanvasElement) => {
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

export const SignatureCanvas = ({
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
