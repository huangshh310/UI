/**
 * TimelineMinimap 的控制器 hook：refs、原生交互绑定与受控高亮同步。
 *
 * 把组件实例的全部副作用集中在这里，组件本体只剩纯渲染：
 * - items/onSelect 经 ref 同步给原生监听器（监听器只在挂载时安装一次）；
 * - 交互层（键盘导航/焦点跟踪/鱼眼/点击）在挂载时绑定、卸载时解绑；
 * - 受控高亮（activeId 或 items 上的 active 标记）幂等直写 data-active。
 */
import { useEffect, useMemo, useRef } from "react";
import type { RefObject } from "react";
import { bindMinimapInteraction } from "./interaction.js";
import type { TimelineMinimapItem } from "./timeline-minimap.types.js";

export interface TimelineMinimapController {
  rootRef: RefObject<HTMLElement | null>;
  previewRef: RefObject<HTMLSpanElement | null>;
  resolvedActiveId: string | undefined;
}

export const useTimelineMinimap = (
  items: readonly TimelineMinimapItem[],
  activeId: string | undefined,
  onSelect: ((id: string) => void) | undefined,
): TimelineMinimapController => {
  const rootRef = useRef<HTMLElement | null>(null);
  const previewRef = useRef<HTMLSpanElement | null>(null);

  /** 受控高亮的解析：activeId 优先，其次 items 上的 active 标记 */
  const resolvedActiveId = useMemo(() => {
    if (activeId !== undefined) return activeId;
    return items.find((item) => item.active)?.id;
  }, [activeId, items]);

  // 最新值 ref：原生监听器只在挂载时安装一次，事件回调经 ref 读取最新 props
  const itemsRef = useRef(items);
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    itemsRef.current = items;
    onSelectRef.current = onSelect;
  });

  // 交互层：键盘导航/焦点跟踪/鱼眼/点击全部走原生监听器，只在挂载时绑定一次
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return bindMinimapInteraction(
      root,
      () => previewRef.current,
      () => itemsRef.current,
      () => onSelectRef.current,
    );
  }, []);

  // 受控高亮同步：data-active 直写到刻度条。与 stripMap 外部直写共享同一属性，
  // 仅在受控值变化或 items 结构变化时写一次，幂等且不打断外部热路径。
  // 完全没有受控源（既无 activeId 也无 active 标记）时跳过同步——此时高亮通道
  // 整体让位给 stripMap 外部直写，本 effect 的写入会覆盖掉热路径的成果。
  const itemsKey = items.map((item) => item.id).join(" ");
  useEffect(() => {
    const root = rootRef.current;
    if (!root || resolvedActiveId === undefined) return;
    const ticks = Array.from(
      root.querySelectorAll<HTMLElement>('[data-slot="timeline-minimap-tick"]'),
    );
    ticks.forEach((tick, index) => {
      const next = items[index]?.id === resolvedActiveId ? "true" : "false";
      if (tick.dataset.active !== next) tick.dataset.active = next;
    });
    // itemsKey 代表 items 的 id 序列结构，items 本体无需列入依赖
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedActiveId, itemsKey]);

  return { rootRef, previewRef, resolvedActiveId };
};
