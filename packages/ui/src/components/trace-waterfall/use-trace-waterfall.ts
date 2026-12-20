"use client";

/**
 * TraceWaterfall 的状态与派生数据：展开行、子树折叠、live 时钟、扁平跨度、时间范围与最慢标记。
 * 展开状态可受控；折叠状态始终内部维护。live 模式下内部以 100ms 步进推进时钟，卸载时清理。
 * 与时钟无关的汇总（统计、跨度总数、最慢跨度）由调用方按数据引用缓存后传入。
 */
import { useEffect, useMemo, useState } from "react";
import type { TraceWaterfallBaseProps, TraceWaterfallSpan } from "./trace-waterfall.types.js";
import {
  flattenSpans,
  resolveTraceRange,
  type FlatTraceSpan,
  type TraceRange,
  type TraceStats,
  type TraceSummary,
} from "./trace-waterfall.utils.js";

/** 面板主体渲染所需的状态与动作 */
export interface TraceWaterfallState {
  rows: FlatTraceSpan[];
  stats: TraceStats;
  range: TraceRange;
  slowestId?: string;
  activeOpenId?: string;
  collapsed: ReadonlySet<string>;
  effectiveNow?: number;
  duration: number;
  toggle: (id: string) => void;
  toggleCollapsed: (id: string) => void;
}

type TraceWaterfallStateProps = Pick<
  TraceWaterfallBaseProps,
  | "now"
  | "startedAt"
  | "live"
  | "openId"
  | "defaultOpenId"
  | "onOpenChange"
  | "markSlowest"
  | "minRange"
> & { root: TraceWaterfallSpan; summary: TraceSummary };

export const useTraceWaterfall = ({
  root,
  summary,
  now,
  startedAt,
  live = false,
  openId,
  defaultOpenId,
  onOpenChange,
  markSlowest = true,
  minRange = 1000,
}: TraceWaterfallStateProps): TraceWaterfallState => {
  const [innerOpen, setInnerOpen] = useState<string | undefined>(defaultOpenId);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set());
  const activeOpenId = openId ?? innerOpen;

  const effectiveNow = useTraceClock(root, now, live);

  const rows = useMemo(() => flattenSpans(root, collapsed), [root, collapsed]);
  const range = resolveTraceRange(root, effectiveNow, startedAt, minRange);

  const toggle = (id: string) => {
    const next = activeOpenId === id ? undefined : id;
    if (openId === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  };

  const toggleCollapsed = (id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return {
    rows,
    stats: summary.stats,
    range,
    slowestId: markSlowest ? summary.slowestId : undefined,
    activeOpenId,
    collapsed,
    effectiveNow,
    duration: range.maxEnd - range.base,
    toggle,
    toggleCollapsed,
  };
};

/** live 时钟：挂载时刻为零点，baseNow 取首个非空 now 或当前最晚结束时间；100ms 步进推进 */
const useTraceClock = (root: TraceWaterfallSpan, now: number | undefined, live: boolean) => {
  const [base] = useState(() => ({
    baseNow: now ?? flattenSpans(root).reduce((max, f) => Math.max(max, f.span.end ?? 0), 0),
    clock: Date.now(),
  }));
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!live) return undefined;
    const timer = setInterval(() => setElapsed(Date.now() - base.clock), 100);
    return () => clearInterval(timer);
  }, [live, base]);

  return live ? base.baseNow + elapsed : now;
};
