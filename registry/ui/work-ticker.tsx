// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * WorkTicker：单行高度的工作状态 ticker，连续展示 agent 工作状态更新
 * （「读取文件中…」→「编辑 foo.ts」→「运行测试」）。
 *
 * 设计灵感来自 monocode（MIT）的 MonoWorkTicker 与 t3code（MIT）的 tickTextContent，
 * 按 matt-ui 组件规范重写：
 * - 新状态到达时旧行向上滑出、新行自下方滑入（老虎机式滚动，340ms）；
 * - 进行中状态带 shimmer 扫光，最短停留 850ms；突发状态自动合并跳过中间帧；
 * - prefers-reduced-motion 下降级为无动画直接替换；
 * - WorkTickerElapsed 以 ref 回调直写 textContent 秒级走字，不触发 React 重渲染。
 */

import { Shimmer } from "@/components/ui/shimmer";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  type ComponentProps,
  type ComponentType,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

/** WorkTicker 默认文案 */
export const DEFAULT_WORK_TICKER_LABELS: WorkTickerLabels = {
  empty: "",
};

/** 滚动轮换动画时长（毫秒）：旧行向上滑出、新行自下方滑入 */
export const WORK_TICKER_TICK_MS = 340;

/** 进行中状态的最短停留时长（毫秒），防止快速状态流闪烁抖动 */
export const WORK_TICKER_HOLD_MS = 850;

/** 固定高度裁切窗口：只露出一行，溢出隐藏（output 默认 inline，需显式 block） */
export const workTickerRootVariants = cva(
  "relative block h-6 w-full min-w-0 overflow-hidden font-sans",
);

/** 滚动轨道：入场自下方滑入，退场向上滑出；reduced-motion 时不动画 */
export const workTickerTrackVariants = cva(
  "absolute inset-x-0 bottom-0 flex flex-col transition-transform ease-(--ui-ease-out) motion-reduce:transition-none",
);

/** 单行状态内容：图标与文案对齐，超出裁切 */
export const workTickerRowVariants = cva(
  "flex h-6 min-w-0 items-center gap-1.5 text-[13px] leading-6 text-muted-foreground",
);

/** 行首图标容器 */
export const workTickerIconVariants = cva(
  "inline-flex size-3.5 shrink-0 items-center justify-center text-muted-foreground/70",
);

/** 秒级走字计时文本 */
export const workTickerElapsedVariants = cva(
  "font-mono text-xs text-muted-foreground tabular-nums",
);
/** 一行工作状态的描述 */
export interface WorkTickerItem {
  /** 状态唯一 id，id/label/live 任一变化视为新状态 */
  id: string;
  /** 状态文案，如「读取文件中…」 */
  label: string;
  /** 进行中状态：启用扫光并享受最短停留时间，默认 false */
  live?: boolean;
  /** 行首图标组件（通常为 lucide 图标），不传则不渲染图标 */
  icon?: ComponentType<{ className?: string; strokeWidth?: number }>;
}

/** WorkTicker 内部生成的文案 */
export interface WorkTickerLabels {
  /** item 缺省时展示的空态文案 */
  empty: string;
}

export interface WorkTickerProps extends Omit<ComponentProps<"output">, "children"> {
  /** 当前状态；受控传入，快速连续更新时内部自动合并突发；缺省时进入空态 */
  item?: WorkTickerItem;
  /** 是否渲染行首图标，默认 true */
  showIcon?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<WorkTickerLabels>;
}

export interface WorkTickerElapsedProps extends Omit<ComponentProps<"span">, "children"> {
  /** 计时起点（毫秒时间戳，如 Date.now() 或任务开始时刻） */
  since: number;
  /** 是否按秒走字；false 时定格为挂载时刻的耗时，默认 true */
  live?: boolean;
  /** 覆盖默认耗时格式化函数（默认 formatElapsed） */
  formatValue?: (elapsedMs: number) => string;
}
type TickListener = () => void;

const listeners = new Set<TickListener>();
let intervalId: number | null = null;

/** 订阅秒级 tick，返回退订函数 */
const subscribe = (listener: TickListener): (() => void) => {
  listeners.add(listener);
  if (intervalId === null) {
    intervalId = window.setInterval(() => {
      for (const fn of listeners) fn();
    }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && intervalId !== null) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
  };
};

/**
 * 生成一个 ref 回调：挂载时立即写入 format(Date.now())，
 * live 为真时随共享秒级 tick 持续直写 textContent（仅内容变化时才赋值）。
 */
export function tickTextContent(
  format: (nowMs: number) => string,
  live: boolean,
): (node: HTMLElement | null) => void | (() => void) {
  return (node) => {
    if (!node) return;
    const write = () => {
      const text = format(Date.now());
      if (node.textContent !== text) node.textContent = text;
    };
    write();
    // React 19 的 ref 回调支持返回清理函数：换绑或卸载时自动退订
    if (live) return subscribe(write);
    return undefined;
  };
}
/** 一帧画面：当前行、正在滑出的旧行与递增的轮换序号 */
interface WorkTickerFrame {
  current: WorkTickerItem;
  previous: WorkTickerItem | null;
  sequence: number;
}

/** 内容级相等：id、文案、进行中标记与图标引用完全一致才视为同一状态 */
const sameItem = (a: WorkTickerItem, b: WorkTickerItem): boolean =>
  a.id === b.id && a.label === b.label && Boolean(a.live) === Boolean(b.live) && a.icon === b.icon;

/** 减弱动效偏好探测（SSR/jsdom 无 matchMedia 时保守视为不减弱） */
const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * 计算新状态的轮换等待时长。
 * 三条约束取最大：动画播放中不打断（TICK_MS）、进行中状态最短停留（HOLD_MS）、
 * 再扣除自上次轮换起已经流逝的时间；减弱动效时恒为 0。
 */
const rotationDelay = (playing: boolean, incomingLive: boolean, elapsed: number): number => {
  const animationGuard = playing ? WORK_TICKER_TICK_MS : 0;
  const holdGuard = incomingLive ? WORK_TICKER_HOLD_MS : 0;
  return Math.max(0, Math.max(animationGuard, holdGuard) - elapsed);
};

/**
 * 驱动单行 ticker 的轮换状态机。
 * 返回当前帧；调用方只负责按 frame 渲染轨道行。
 */
export function useWorkTicker(item: WorkTickerItem): WorkTickerFrame {
  const [frame, setFrame] = useState<WorkTickerFrame>(() => ({
    current: item,
    previous: null,
    sequence: 0,
  }));
  // null 哨兵：假时钟环境下 performance.now() 合法值可以是 0，不能用 0 作未初始化标记
  const lastRotatedAt = useRef<number | null>(null);

  // 首条状态自挂载起即已可见，最短停留从挂载时刻起算（effect 内写 ref，保持 render 纯净）
  useEffect(() => {
    if (lastRotatedAt.current === null) lastRotatedAt.current = performance.now();
  }, []);

  // 新状态到达：按突发合并规则调度轮换
  useEffect(() => {
    if (sameItem(frame.current, item)) return;
    const reduced = prefersReducedMotion();
    const elapsed =
      lastRotatedAt.current === null ? Infinity : performance.now() - lastRotatedAt.current;
    const delay = reduced ? 0 : rotationDelay(Boolean(frame.previous), Boolean(item.live), elapsed);

    const rotate = () => {
      lastRotatedAt.current = performance.now();
      setFrame((prev) => ({
        current: item,
        previous: reduced ? null : prev.current,
        sequence: prev.sequence + 1,
      }));
    };

    if (delay === 0) {
      rotate();
      return;
    }
    const timer = window.setTimeout(rotate, delay);
    return () => window.clearTimeout(timer);
  }, [item, frame]);

  // 滚动动画结束后裁掉滑出的旧行；sequence 守卫避免误裁更新的轮换
  useEffect(() => {
    if (!frame.previous) return;
    const sequence = frame.sequence;
    const timer = window.setTimeout(() => {
      setFrame((current) =>
        current.sequence === sequence ? { ...current, previous: null } : current,
      );
    }, WORK_TICKER_TICK_MS);
    return () => window.clearTimeout(timer);
  }, [frame.sequence, frame.previous]);

  return frame;
}
interface WorkTickerRowProps {
  item: WorkTickerItem;
  showIcon: boolean;
}

/** 单行状态内容：可选图标 + 文案，进行中状态套扫光 */
const WorkTickerRow = ({ item, showIcon }: WorkTickerRowProps) => {
  const Icon = item.icon;
  return (
    <div data-slot="work-ticker-row" className={workTickerRowVariants()}>
      {showIcon && Icon ? (
        <span data-slot="work-ticker-icon" className={workTickerIconVariants()}>
          <Icon className="size-3.5" strokeWidth={1.75} />
        </span>
      ) : null}
      {item.live ? (
        <Shimmer data-slot="work-ticker-shimmer" size="xs" className="min-w-0 truncate">
          {item.label}
        </Shimmer>
      ) : (
        <span data-slot="work-ticker-label" className="min-w-0 truncate">
          {item.label}
        </span>
      )}
    </div>
  );
};

/** 有状态条目时的滚动轨道 */
const WorkTickerTrack = ({ item, showIcon }: WorkTickerRowProps) => {
  const frame = useWorkTicker(item);
  const moving = Boolean(frame.previous);

  return (
    <>
      {/* 屏幕阅读器只读这一份当前状态文本，避免动画双行重复播报 */}
      <span data-testid="work-ticker-visible" className="sr-only">
        {frame.current.label}
      </span>
      <div
        data-slot="work-ticker-track"
        data-moving={moving ? "true" : "false"}
        aria-hidden="true"
        className={cn(workTickerTrackVariants(), moving && "-translate-y-6")}
        style={{ transitionDuration: `${WORK_TICKER_TICK_MS}ms` }}
      >
        {/* 轨道顺序：旧行在底（可视窗口锚定底部），滚动时向上滑出，新行自下方露入 */}
        {frame.previous ? <WorkTickerRow item={frame.previous} showIcon={showIcon} /> : null}
        <WorkTickerRow item={frame.current} showIcon={showIcon} />
      </div>
    </>
  );
};

export const WorkTicker = ({
  item,
  showIcon = true,
  labels,
  className,
  ...props
}: WorkTickerProps) => {
  const emptyText = labels?.empty ?? DEFAULT_WORK_TICKER_LABELS.empty;

  return (
    <output
      data-slot="work-ticker"
      data-empty={item ? undefined : ""}
      className={cn(workTickerRootVariants(), className)}
      {...props}
    >
      {item ? (
        <WorkTickerTrack item={item} showIcon={showIcon} />
      ) : (
        <div data-slot="work-ticker-empty" className={workTickerRowVariants()}>
          <span data-slot="work-ticker-label" className="min-w-0 truncate">
            {emptyText}
          </span>
        </div>
      )}
    </output>
  );
};

const pad2 = (value: number) => String(value).padStart(2, "0");

/** 把毫秒时间差格式化为「42s」「1m 05s」「1h 02m 05s」；导出供 tool-call-line 等计时行复用 */
export const formatElapsed = (elapsedMs: number): string => {
  const totalSeconds = Math.max(0, Math.floor(elapsedMs / 1000));
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600);
  if (hours > 0) return `${hours}h ${pad2(minutes)}m ${pad2(seconds)}s`;
  if (minutes > 0) return `${minutes}m ${pad2(seconds)}s`;
  return `${seconds}s`;
};

export const WorkTickerElapsed = ({
  since,
  live = true,
  formatValue = formatElapsed,
  className,
  ...props
}: WorkTickerElapsedProps) => {
  // ref 回调随 since/live/formatValue 重建：React 先解绑旧回调（退订）再绑定新回调
  const ref = useMemo(
    () => tickTextContent((now) => formatValue(now - since), live),
    [since, live, formatValue],
  );
  return (
    <span
      ref={ref}
      data-slot="work-ticker-elapsed"
      data-testid="work-ticker-elapsed"
      className={cn(workTickerElapsedVariants(), className)}
      {...props}
    />
  );
};
