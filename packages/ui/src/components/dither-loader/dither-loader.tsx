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
import { cn } from "@matt-ui/utils";
import { buildDitherFrames } from "./dither-frames.js";
import type { DitherLoaderProps } from "./dither-loader.types.js";
import {
  DEFAULT_DITHER_LOADER_LABELS,
  DITHER_GRID,
  DITHER_LOADER_STYLE_TEXT,
  DITHER_LOADER_TONE_CLASS,
} from "./dither-loader.variants.js";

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
