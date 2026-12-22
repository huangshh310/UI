// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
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

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { type ComponentProps, type RefObject, useEffect, useId, useMemo, useRef } from "react";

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
/** 小地图上的一根条目：对应一条用户 prompt */
export interface TimelineMinimapItem {
  /** 条目唯一 id，用于受控高亮、onSelect 回调与 stripMap 登记 */
  id: string;
  /** 悬停/聚焦时预览浮层展示的摘要（通常取 prompt 开头几十个字符） */
  preview: string;
  /** 非受控用法下的初始高亮标记；传了 activeId 时以 activeId 为准 */
  active?: boolean;
}

export interface TimelineMinimapProps extends Omit<ComponentProps<"nav">, "onSelect" | "children"> {
  /** 条目列表，按时间顺序排列 */
  items: TimelineMinimapItem[];
  /** 受控高亮的条目 id；省略时回退到 items 中 active 标记的条目 */
  activeId?: string;
  /** 点击或键盘确认某根 bar 时回调对应条目的 id（通常用于滚动到对应消息） */
  onSelect?: (id: string) => void;
  /**
   * 可选的外部登记 Map：组件把每根刻度条按 item.id 登记进去，
   * 供滚动联动等高频热路径直写 dataset.active / dataset.inView，
   * 完全绕过 React 渲染（参考 t3code 的 stripMap 模式）。
   */
  stripMap?: Map<string, HTMLElement>;
}
/** 按距离取缩放阶梯类：0 → 全宽，1 → 2/3，2 → 5/12，≥3 → 1/3 静止宽 */
const classAtDistance = (distance: number): string =>
  TIMELINE_MINIMAP_FISHEYE_CLASSES[
    Math.min(distance, TIMELINE_MINIMAP_FISHEYE_CLASSES.length - 1)
  ] ?? TIMELINE_MINIMAP_FISHEYE_CLASSES[TIMELINE_MINIMAP_FISHEYE_CLASSES.length - 1]!;

/**
 * 对一组刻度条应用鱼眼缩放：activeIndex 为 null 时全部回到静止宽度。
 * 直接操作 classList——同一 tick 上四个阶梯类互斥，先移除非目标的全部再加目标类。
 */
const applyFisheye = (ticks: readonly HTMLElement[], activeIndex: number | null): void => {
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
const applyPreview = (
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
/** 触发索引移动的按键集合 */
const NAV_KEYS = new Set(["ArrowDown", "ArrowUp", "Home", "End"]);

/** 按方向键语义计算目标索引，边界处夹取不循环 */
const clampMinimapIndex = (key: string, current: number, count: number): number => {
  if (key === "ArrowDown") return Math.min(count - 1, current + 1);
  if (key === "ArrowUp") return Math.max(0, current - 1);
  if (key === "Home") return 0;
  return count - 1;
};

/** 摘要空串时回退为序号化的默认文案 */
const minimapPreviewText = (preview: string, index: number): string =>
  preview.trim() || `第 ${index + 1} 条指令`;

/** 交互会话：一次绑定期间共享的 DOM 查询与激活操作 */
interface MinimapSession {
  root: HTMLElement;
  readTicks: () => HTMLElement[];
  indexFromTarget: (target: EventTarget | null) => number | null;
  activateIndex: (index: number | null) => void;
}

/** 创建交互会话：封装轨道内的 DOM 查询与鱼眼/预览的直写激活 */
const createMinimapSession = (
  root: HTMLElement,
  getPreview: () => HTMLElement | null,
  getItems: () => readonly TimelineMinimapItem[],
): MinimapSession => {
  const readTicks = () =>
    Array.from(root.querySelectorAll<HTMLElement>('[data-slot="timeline-minimap-tick"]'));

  const indexFromTarget = (target: EventTarget | null): number | null => {
    const bar = target instanceof Element ? target.closest<HTMLElement>("[data-index]") : null;
    if (!bar || !root.contains(bar)) return null;
    const index = Number.parseInt(bar.dataset.index ?? "", 10);
    return Number.isNaN(index) ? null : index;
  };

  const activateIndex = (index: number | null) => {
    applyFisheye(readTicks(), index);
    if (index === null) {
      applyPreview(getPreview(), null);
      return;
    }
    const item = getItems()[index];
    const bar = root.querySelector<HTMLElement>(`[data-index="${index}"]`);
    if (!item || !bar) return;
    applyPreview(getPreview(), {
      index,
      text: minimapPreviewText(item.preview, index),
      barCenterY: bar.offsetTop + bar.offsetHeight / 2,
    });
  };

  return { root, readTicks, indexFromTarget, activateIndex };
};

/** 方向键/Home/End：移动焦点到目标 bar，focusin 接管后续的鱼眼与 tabindex 更新 */
const handleKeyDown = (session: MinimapSession, count: number, event: KeyboardEvent): void => {
  if (!NAV_KEYS.has(event.key) || count === 0) return;
  event.preventDefault();
  const current = session.indexFromTarget(event.target) ?? 0;
  const next = clampMinimapIndex(event.key, current, count);
  session.root.querySelector<HTMLElement>(`[data-index="${next}"]`)?.focus();
};

/** 焦点落入某根 bar：roving tabindex 直写，随后激活鱼眼与预览 */
const handleFocusIn = (session: MinimapSession, event: FocusEvent): void => {
  const index = session.indexFromTarget(event.target);
  if (index === null) return;
  const bars = Array.from(
    session.root.querySelectorAll<HTMLElement>('[data-slot="timeline-minimap-bar"]'),
  );
  bars.forEach((bar, i) => {
    const next = i === index ? 0 : -1;
    if (bar.tabIndex !== next) bar.tabIndex = next;
  });
  session.activateIndex(index);
};

/** 焦点完全离开导航才复位；在 bar 之间移动时保持鱼眼状态 */
const handleFocusOut = (session: MinimapSession, event: FocusEvent): void => {
  if (!session.root.contains(event.relatedTarget as Node | null)) session.activateIndex(null);
};

/** 指针掠过 bar：激活鱼眼与预览（事件冒泡到根统一处理） */
const handlePointerOver = (session: MinimapSession, event: PointerEvent): void => {
  const index = session.indexFromTarget(event.target);
  if (index !== null) session.activateIndex(index);
};

/**
 * 为轨道根安装全部交互监听器，返回解绑函数。
 * items 与 onSelect 经取值函数读取最新值，监听器本身只在挂载时安装一次。
 */
const bindMinimapInteraction = (
  root: HTMLElement,
  getPreview: () => HTMLElement | null,
  getItems: () => readonly TimelineMinimapItem[],
  getOnSelect: () => ((id: string) => void) | undefined,
): (() => void) => {
  const session = createMinimapSession(root, getPreview, getItems);
  const onKeyDown = (event: KeyboardEvent) => handleKeyDown(session, getItems().length, event);
  const onFocusIn = (event: FocusEvent) => handleFocusIn(session, event);
  const onFocusOut = (event: FocusEvent) => handleFocusOut(session, event);
  const onPointerOver = (event: PointerEvent) => handlePointerOver(session, event);
  const onPointerLeave = () => session.activateIndex(null);
  const onClick = (event: MouseEvent) => {
    const index = session.indexFromTarget(event.target);
    const item = index === null ? undefined : getItems()[index];
    if (item) getOnSelect()?.(item.id);
  };

  root.addEventListener("keydown", onKeyDown);
  root.addEventListener("focusin", onFocusIn);
  root.addEventListener("focusout", onFocusOut);
  root.addEventListener("pointerover", onPointerOver);
  root.addEventListener("pointerleave", onPointerLeave);
  root.addEventListener("click", onClick);

  return () => {
    root.removeEventListener("keydown", onKeyDown);
    root.removeEventListener("focusin", onFocusIn);
    root.removeEventListener("focusout", onFocusOut);
    root.removeEventListener("pointerover", onPointerOver);
    root.removeEventListener("pointerleave", onPointerLeave);
    root.removeEventListener("click", onClick);
  };
};
interface TimelineMinimapController {
  rootRef: RefObject<HTMLElement | null>;
  previewRef: RefObject<HTMLSpanElement | null>;
  resolvedActiveId: string | undefined;
}

const useTimelineMinimap = (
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
