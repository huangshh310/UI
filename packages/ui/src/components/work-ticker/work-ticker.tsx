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
import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import { Shimmer } from "../shimmer/index.js";
import { tickTextContent } from "./second-tick.js";
import { useWorkTicker } from "./use-work-ticker.js";
import type {
  WorkTickerElapsedProps,
  WorkTickerItem,
  WorkTickerProps,
} from "./work-ticker.types.js";
import {
  DEFAULT_WORK_TICKER_LABELS,
  WORK_TICKER_TICK_MS,
  workTickerElapsedVariants,
  workTickerIconVariants,
  workTickerRootVariants,
  workTickerRowVariants,
  workTickerTrackVariants,
} from "./work-ticker.variants.js";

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
