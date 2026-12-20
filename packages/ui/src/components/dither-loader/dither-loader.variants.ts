/**
 * DitherLoader 的样式定义：色调映射、网格几何常量与注入的关键帧样式表。
 *
 * 步进方案：16 组预渲染帧横向排成一条 sprite strip，容器视窗只露出一帧，
 * CSS transform 以 steps(12) 硬跳推进——每帧停留完整时长，帧间零插值，
 * 合成器只跑一条 transform 动画，没有 JS 定时器，也没有逐格动画的排版开销。
 *
 * 网格几何常量放在本文件而非帧生成模块：Registry 扁平化把样式模块拼在最前
 * （scripts/registry/flatten.mjs 的 rank 规则），样式表在顶层模板求值它们，
 * 放别处会在消费方产物中产生「先用后声明」的 TDZ 错误。
 */
import type { DitherLoaderLabels, DitherLoaderTone } from "./dither-loader.types.js";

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
