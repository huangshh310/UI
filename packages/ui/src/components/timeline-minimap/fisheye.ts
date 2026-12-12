/**
 * 鱼眼缩放与预览浮层的直写 DOM 控制器。
 *
 * 设计灵感来自 t3code（MIT License）的 TimelineMinimap：悬停/聚焦的鱼眼缩放
 * 与预览浮层在每帧指针移动中都可能变化，属于热路径——全部通过 classList 与
 * textContent 直写 DOM，不进 React 渲染循环。React 只负责渲染初始静态类名，
 * 两者共存的关键是「直写只增删同一批阶梯类，且 React 重渲染不改写这些 DOM 属性」
 * （React 的 className diff 只处理它渲染出的字符串，不会清掉额外加上的类）。
 */
import { TIMELINE_MINIMAP_FISHEYE_CLASSES } from "./timeline-minimap.variants.js";

/** 按距离取缩放阶梯类：0 → 全宽，1 → 2/3，2 → 5/12，≥3 → 1/3 静止宽 */
const classAtDistance = (distance: number): string =>
  TIMELINE_MINIMAP_FISHEYE_CLASSES[
    Math.min(distance, TIMELINE_MINIMAP_FISHEYE_CLASSES.length - 1)
  ] ?? TIMELINE_MINIMAP_FISHEYE_CLASSES[TIMELINE_MINIMAP_FISHEYE_CLASSES.length - 1]!;

/**
 * 对一组刻度条应用鱼眼缩放：activeIndex 为 null 时全部回到静止宽度。
 * 直接操作 classList——同一 tick 上四个阶梯类互斥，先移除非目标的全部再加目标类。
 */
export const applyFisheye = (ticks: readonly HTMLElement[], activeIndex: number | null): void => {
  ticks.forEach((tick, index) => {
    const target = classAtDistance(
      activeIndex === null ? Number.MAX_SAFE_INTEGER : Math.abs(index - activeIndex),
    );
    for (const cls of TIMELINE_MINIMAP_FISHEYE_CLASSES) {
      if (cls !== target && tick.classList.contains(cls)) tick.classList.remove(cls);
    }
    if (!tick.classList.contains(target)) tick.classList.add(target);
  });
};

/**
 * 更新预览浮层：activeIndex 为 null 时隐藏（data-open=false），
 * 否则写入摘要文本并把浮层垂直移动到对应 bar 的中心。
 */
export const applyPreview = (
  preview: HTMLElement | null,
  state: { index: number; text: string; barCenterY: number } | null,
): void => {
  if (!preview) return;
  if (!state) {
    preview.dataset.open = "false";
    return;
  }
  const text = state.text;
  if (preview.textContent !== text) preview.textContent = text;
  preview.style.top = `${state.barCenterY}px`;
  preview.dataset.open = "true";
};
