// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * DitherLoader：Bayer 4×4 有序抖动的像素 spinner。
 *
 * 设计灵感来自 monocode（MIT License）的抖动美学（头部实心、尾部碎裂消散的
 * 有序抖动粒子），按 matt-ui 约定重写：
 * - 16 帧画面在构建期一次性预渲染，运行时是纯 CSS steps() 步进，零 JS 定时器；
 * - 帧间硬切换不插值，保留像素画的利落边缘；
 * - prefers-reduced-motion 降级为首帧定格 + 缓慢呼吸明暗。
 */

import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

/** 默认文案 */
export const DEFAULT_DITHER_LOADER_LABELS: DitherLoaderLabels = {
  loading: "加载中",
};

/** 像素网格边长 */
export const DITHER_GRID = 12;
/** 预渲染帧数：每帧头部弧推进 1/16 圈（16 帧的旋转步进足够细，节点数仍可控） */
export const DITHER_FRAME_COUNT = 16;

/** 着色语义映射到 --ui-* Token 的文字色工具类 */
export const DITHER_LOADER_TONE_CLASS: Record<DitherLoaderTone, string> = {
  muted: "text-muted-foreground",
  foreground: "text-foreground",
  signal: "text-signal",
};

/** 一轮循环时长（毫秒）：每帧约 68ms，复古终端的节拍 */
export const DITHER_LOADER_CYCLE_MS = 1080;

/**
 * 组件注入的关键帧样式表。React 19 按 precedence 去重提升，多实例一份。
 *
 * mdl-step 的位移终点：strip 宽 16 帧 × 12 格 = 192 格，视窗宽 12 格，
 * 走完全部帧需要向左平移 16 × 12 = 192px（SVG 用户单位）。
 * steps(16) 把整段位移切成 16 次硬跳，每次恰好一帧。
 */
export const DITHER_LOADER_STYLE_TEXT = `
@keyframes mdl-step{
  to{transform:translateX(-${DITHER_FRAME_COUNT * DITHER_GRID}px)}
}
@keyframes mdl-fade{
  0%,100%{opacity:0.35}
  50%{opacity:0.9}
}
.mdl-strip{animation:mdl-step ${DITHER_LOADER_CYCLE_MS}ms steps(${DITHER_FRAME_COUNT}) infinite}
@media (prefers-reduced-motion: reduce){
  .mdl-strip{animation:none;transform:translateX(0)}
  .mdl-fade{animation:mdl-fade 2.6s ease-in-out infinite}
}
`.trim();
/** 着色语义：跟随弱化辅助色、正文色或信号色 */
export type DitherLoaderTone = "muted" | "foreground" | "signal";

/** 组件内部生成的文案 */
export interface DitherLoaderLabels {
  /** 默认可访问名称 */
  loading: string;
}

export interface DitherLoaderProps extends Omit<ComponentProps<"svg">, "children" | "role"> {
  /** 渲染边长（像素），默认 20；内部始终是 12×12 像素网格与 16 帧步进 */
  size?: number;
  /** 着色语义，默认 "muted" */
  tone?: DitherLoaderTone;
  /** 覆盖默认文案；单个实例的可访问名称也可直接传原生 aria-label */
  labels?: Partial<DitherLoaderLabels>;
}
/** 圆环带的内外半径（格为单位，以格心到网格中心计） */
const RING_INNER = 2.8;
const RING_OUTER = 5.6;
/** 头部实心弧的角宽（度） */
const HEAD_SOLID_DEG = 90;
/** 尾部衰减弧的角宽（度）：超出此弧的像素格完全熄灭 */
const TAIL_FADE_DEG = 220;
/** 衰减曲线的幂次：小于 1 让尾部前段保持较高密度，碎裂更绵长 */
const TAIL_FADE_POWER = 0.7;

/** Bayer 4×4 有序抖动矩阵（0–15），空间交织保证碎裂均匀 */
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
] as const;

/** 帧内的一个像素矩形：x/y 为左上角，w 为横向合并的连续格数 */
interface DitherRect {
  x: number;
  y: number;
  w: number;
}

const TAU = Math.PI * 2;

/** 像素格中心的角坐标（弧度，0 为正右方，顺时针为正方向） */
const cellAngle = (x: number, y: number): number => {
  const cx = x + 0.5 - DITHER_GRID / 2;
  const cy = y + 0.5 - DITHER_GRID / 2;
  return (Math.atan2(cy, cx) + TAU) % TAU;
};

/** 像素格中心到网格中心的距离 */
const cellRadius = (x: number, y: number): number => {
  const cx = x + 0.5 - DITHER_GRID / 2;
  const cy = y + 0.5 - DITHER_GRID / 2;
  return Math.hypot(cx, cy);
};

/** 格中心相对头部弧的滞后角（0–360 度）：头部弧前方回卷到尾部死区 */
const lagDeg = (angle: number, headAngle: number): number => {
  const lag = (((headAngle - angle) % TAU) + TAU) % TAU;
  return (lag / TAU) * 360;
};

/** 滞后角对应的强度：头部实心 1，尾部按幂曲线衰减到 0 */
const intensityOf = (lag: number): number => {
  if (lag <= HEAD_SOLID_DEG) return 1;
  if (lag >= HEAD_SOLID_DEG + TAIL_FADE_DEG) return 0;
  return Math.pow(1 - (lag - HEAD_SOLID_DEG) / TAIL_FADE_DEG, TAIL_FADE_POWER);
};

/** 圆环带的中线与半宽（格） */
const RING_MID = (RING_INNER + RING_OUTER) / 2;
const RING_HALF = (RING_OUTER - RING_INNER) / 2;

/**
 * 径向亮度：带中线最亮、内外缘各降到 0.55。
 * 没有这一层，圆环是一条等亮度的像素带，轮廓发闷；
 * 有了它，环面像被圆心的一盏灯照亮，外缘自然变薄。
 */
const radialOf = (radius: number): number =>
  0.55 + 0.45 * Math.max(0, 1 - Math.abs(radius - RING_MID) / RING_HALF);

/** 该格是否点亮：角度强度 × 径向亮度超过 Bayer 阈值（阈值归一化到 0–1 开区间） */
const isLit = (x: number, y: number, headAngle: number): boolean => {
  const radius = cellRadius(x, y);
  if (radius < RING_INNER || radius > RING_OUTER) return false;
  const intensity = intensityOf(lagDeg(cellAngle(x, y), headAngle)) * radialOf(radius);
  if (intensity <= 0.05) return false;
  const threshold = ((BAYER_4X4[y % 4]?.[x % 4] ?? 0) + 0.5) / 16;
  return intensity > threshold;
};

/**
 * 生成一帧的像素矩形：逐行扫描点亮格，同行相邻格横向合并，
 * 减少 SVG 节点数。
 */
const buildFrame = (headAngle: number): DitherRect[] => {
  const rects: DitherRect[] = [];
  for (let y = 0; y < DITHER_GRID; y++) {
    let x = 0;
    while (x < DITHER_GRID) {
      if (!isLit(x, y, headAngle)) {
        x += 1;
        continue;
      }
      let w = 1;
      while (x + w < DITHER_GRID && isLit(x + w, y, headAngle)) w += 1;
      rects.push({ x, y, w });
      x += w;
    }
  }
  return rects;
};

/**
 * 预渲染全部帧序列。第 i 帧头部弧推进 i/16 圈；
 * 模块加载时计算一次，所有实例共享。
 */
export const buildDitherFrames = (): DitherRect[][] => {
  const frames: DitherRect[][] = [];
  for (let i = 0; i < DITHER_FRAME_COUNT; i++) {
    frames.push(buildFrame((i / DITHER_FRAME_COUNT) * TAU));
  }
  return frames;
};
/** 帧序列在模块级预渲染一次，所有实例共享（数据是纯常量） */
const FRAMES = buildDitherFrames();

export const DitherLoader = ({
  size = 20,
  tone = "muted",
  labels,
  className,
  ...props
}: DitherLoaderProps) => (
  <>
    {/* 关键帧样式表：React 按 precedence 去重提升，多实例只保留一份 */}
    <style precedence="matt-ui-dither-loader" data-mdl="">
      {DITHER_LOADER_STYLE_TEXT}
    </style>
    <svg
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- output 语义是计算结果而非加载状态，spinner 的加载语义必须由 role=status 表达
      role="status"
      aria-label={labels?.loading ?? DEFAULT_DITHER_LOADER_LABELS.loading}
      width={size}
      height={size}
      viewBox={`0 0 ${DITHER_GRID} ${DITHER_GRID}`}
      shapeRendering="crispEdges"
      data-slot="dither-loader"
      data-tone={tone}
      className={cn(
        "shrink-0 select-none overflow-hidden",
        DITHER_LOADER_TONE_CLASS[tone],
        className,
      )}
      {...props}
    >
      {/*
        sprite strip：16 帧横向平铺，视窗只露出第一帧的 12×12 窗口，
        steps() 每次硬跳一帧宽度，帧间无插值。
      */}
      <g className="mdl-strip" fill="currentColor">
        {FRAMES.map((frame, frameIndex) => (
          <g
            key={frameIndex}
            data-slot="dither-loader-frame"
            transform={`translate(${frameIndex * DITHER_GRID} 0)`}
            className={frameIndex === 0 ? "mdl-fade" : undefined}
          >
            {frame.map((rect, rectIndex) => (
              <rect key={rectIndex} x={rect.x} y={rect.y} width={rect.w} height={1} />
            ))}
          </g>
        ))}
      </g>
    </svg>
  </>
);
