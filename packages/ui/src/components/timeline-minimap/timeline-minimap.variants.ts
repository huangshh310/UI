/**
 * TimelineMinimap 的样式定义。
 *
 * 鱼眼缩放阶梯必须是完整静态字面量：它既出现在 React 渲染的初始类名里，
 * 也出现在 fisheye.ts 直写 DOM 的 classList 操作中，两处共享同一份常量。
 */
import { cva } from "class-variance-authority";

/**
 * 鱼眼缩放阶梯：按与活动条目的距离衰减（完整宽度 → 2/3 → 5/12 → 1/3 静止）。
 * origin-right 让缩放始终锚定在轨道右缘（贴住视口边缘的一侧）。
 */
export const TIMELINE_MINIMAP_FISHEYE_CLASSES = [
  "scale-x-100",
  "scale-x-[0.667]",
  "scale-x-[0.417]",
  "scale-x-[0.333]",
] as const;

/** 鱼眼静止宽度（无指针/焦点活动时所有刻度条的宽度） */
export const TIMELINE_MINIMAP_REST_CLASS = TIMELINE_MINIMAP_FISHEYE_CLASSES[3];

/** 预览浮层显现/隐藏的过渡类 */
export const TIMELINE_MINIMAP_PREVIEW_OPEN_CLASSES = {
  open: "opacity-100",
  closed: "opacity-0",
} as const;

/** 导航轨道：垂直弹性布局，右对齐，高度交给消费者（通常 h-full 贴满对话边缘） */
export const timelineMinimapRailVariants = cva(
  "group/timeline-minimap relative flex w-6 flex-col justify-center gap-[3px] outline-none",
);

/**
 * 单根 bar 的按钮：扩大命中区域（正负 inset 伪元素）而不改变视觉尺寸，
 * 焦点环落在按钮本体上，outline-none 由 focus-visible ring 接管。
 * 条高 2px（t3code 的刻度语言）：导航轨是页边的低语，一行文字的高度里
 * 3px 的条已经接近正文笔画，2px 才能退到「参考线」的视觉层级。
 */
export const timelineMinimapBarVariants = cva(
  "relative flex h-0.5 w-full cursor-pointer items-center justify-end border-0 bg-transparent p-0 outline-none before:absolute before:-inset-y-1 before:inset-x-0 before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
);

/**
 * 刻度条本体（视觉条）：唯一做动画的元素——只动画 transform 与颜色，
 * 高频的滚动联动与鱼眼缩放不会触发布局。
 * 颜色三层：静止 25% 灰 → stripMap 标记的 in-view 45% → 当前条目 65% 前景色。
 */
export const timelineMinimapTickVariants = cva(
  "pointer-events-none block h-0.5 w-full origin-right rounded-full bg-muted-foreground/25 transition-[transform,background-color] duration-(--ui-duration-fast) ease-out motion-reduce:transition-none data-[in-view=true]:bg-foreground/45 data-[active=true]:bg-foreground/65",
);

/**
 * 悬停预览浮层：贴在轨道左侧、垂直跟随活动条目，纯展示不可交互。
 * 宽度与内边距对齐 t3code 的浮层：3 行摘要才够判断「那条指令说了什么」。
 * 显隐只走 opacity 直写 DOM，不进 React 渲染循环。
 */
export const timelineMinimapPreviewVariants = cva(
  "pointer-events-none absolute top-0 right-full z-10 mr-2 w-72 -translate-y-1/2 rounded-xl border border-solid border-border/80 bg-popover/95 p-3 font-sans text-[13px] leading-5 text-popover-foreground opacity-0 shadow-xl backdrop-blur-md transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none dark:border-white/10",
);
