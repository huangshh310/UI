"use client";

/**
 * DiffStat：行内增删统计微件「+12 -3」。
 * 设计灵感来自 monocode（MIT License）与 t3code（MIT License）的 DiffStat，按 matt-ui 约定重写：
 * - 紧凑到可放任何行尾：等宽数字、不换行、基线对齐；
 * - 为零的一侧隐藏而非显示「+0」，两侧都为零则整体不渲染；
 * - 数字对用 sr-only 旁白完整播报（labels.summary 可覆盖），可视数字不重复进入无障碍树。
 */
import { cn } from "@matt-ui/utils";
import type { DiffStatProps } from "./diff-stat.types.js";
import {
  DEFAULT_DIFF_STAT_LABELS,
  DIFF_STAT_ADDED_CLASS,
  DIFF_STAT_REMOVED_CLASS,
  diffStatVariants,
} from "./diff-stat.variants.js";

/** 默认千分位分组格式化：与运行环境区域设置无关，需本地化时经 formatValue 覆盖 */
export const formatDiffCount = (value: number): string =>
  String(Math.max(0, Math.trunc(value))).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export const DiffStat = ({
  added,
  removed,
  size,
  formatValue = formatDiffCount,
  labels,
  className,
  ...props
}: DiffStatProps) => {
  const safeAdded = Math.max(0, Math.trunc(added));
  const safeRemoved = Math.max(0, Math.trunc(removed));
  // 两侧都为零时不占位：增删统计是「有变更才有意义」的微件
  if (safeAdded === 0 && safeRemoved === 0) return null;

  const addedLabel = formatValue(safeAdded);
  const removedLabel = formatValue(safeRemoved);
  const summary = labels?.summary ?? DEFAULT_DIFF_STAT_LABELS.summary;

  return (
    <span data-slot="diff-stat" className={cn(diffStatVariants({ size }), className)} {...props}>
      <span data-slot="diff-stat-summary" className="sr-only">
        {summary(safeAdded, safeRemoved)}
      </span>
      <span data-slot="diff-stat-numbers" aria-hidden="true" className="contents">
        {safeAdded > 0 && (
          <span data-slot="diff-stat-added" className={DIFF_STAT_ADDED_CLASS}>
            +{addedLabel}
          </span>
        )}
        {safeRemoved > 0 && (
          <span data-slot="diff-stat-removed" className={DIFF_STAT_REMOVED_CLASS}>
            -{removedLabel}
          </span>
        )}
      </span>
    </span>
  );
};
