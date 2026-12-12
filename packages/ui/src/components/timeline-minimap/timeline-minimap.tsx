"use client";

/**
 * TimelineMinimap：长对话边缘的迷你导航轨。
 *
 * 设计灵感来自 monocode 与 t3code（均为 MIT License）两家独立发明的
 * 时间线小地图模式，按 matt-ui 组件规范净写：
 * - 每条用户 prompt 一根细刻度条，悬停/聚焦时鱼眼放大、邻居按距离阶梯衰减；
 * - 悬停/聚焦浮层预览 prompt 摘要，点击或键盘确认后回调 onSelect 供滚动跳转；
 * - 热路径零 re-render：交互层是轨道根上的原生监听器（interaction.ts），
 *   鱼眼缩放与预览浮层直写 DOM（fisheye.ts）；外部滚动联动可借 stripMap
 *   直写刻度条的 data-active 完成高亮，同样不经过 React；
 * - 键盘支持 roving tabindex + 方向键/Home/End 导航，遵循 prefers-reduced-motion。
 */
import { cn } from "@matt-ui/utils";
import { useId } from "react";
import { minimapPreviewText } from "./interaction.js";
import type { TimelineMinimapItem, TimelineMinimapProps } from "./timeline-minimap.types.js";
import {
  TIMELINE_MINIMAP_REST_CLASS,
  timelineMinimapBarVariants,
  timelineMinimapPreviewVariants,
  timelineMinimapRailVariants,
  timelineMinimapTickVariants,
} from "./timeline-minimap.variants.js";
import { useTimelineMinimap } from "./use-timeline-minimap.js";

/** 单根 bar：按钮语义 + 扩大命中区，刻度条承载鱼眼缩放与 data-active 高亮 */
const MinimapBar = ({
  item,
  index,
  active,
  stripMap,
}: {
  item: TimelineMinimapItem;
  index: number;
  active: boolean;
  stripMap?: Map<string, HTMLElement>;
}) => (
  <button
    type="button"
    data-slot="timeline-minimap-bar"
    data-index={index}
    aria-label={minimapPreviewText(item.preview, index)}
    aria-current={active ? "location" : undefined}
    tabIndex={index === 0 ? 0 : -1}
    className={timelineMinimapBarVariants()}
  >
    <span
      ref={(node) => {
        if (!node) return;
        stripMap?.set(item.id, node);
        return () => {
          if (stripMap?.get(item.id) === node) stripMap.delete(item.id);
        };
      }}
      data-slot="timeline-minimap-tick"
      data-active={active ? "true" : "false"}
      aria-hidden="true"
      className={cn(timelineMinimapTickVariants(), TIMELINE_MINIMAP_REST_CLASS)}
    />
  </button>
);

export const TimelineMinimap = ({
  items,
  activeId,
  onSelect,
  stripMap,
  className,
  "aria-label": ariaLabel,
  ...props
}: TimelineMinimapProps) => {
  const uid = useId();
  const { rootRef, previewRef, resolvedActiveId } = useTimelineMinimap(items, activeId, onSelect);

  return (
    <nav
      ref={rootRef}
      data-slot="timeline-minimap"
      aria-label={ariaLabel ?? `对话小地图 ${uid}`}
      className={cn(timelineMinimapRailVariants(), className)}
      {...props}
    >
      {items.map((item, index) => (
        <MinimapBar
          key={item.id}
          item={item}
          index={index}
          active={item.id === resolvedActiveId}
          stripMap={stripMap}
        />
      ))}
      {/* 预览浮层：显隐、位移与文本全走直写 DOM，初始隐藏 */}
      <span
        ref={previewRef}
        data-slot="timeline-minimap-preview"
        data-open="false"
        aria-hidden="true"
        className={cn(timelineMinimapPreviewVariants(), "line-clamp-3")}
      />
    </nav>
  );
};
