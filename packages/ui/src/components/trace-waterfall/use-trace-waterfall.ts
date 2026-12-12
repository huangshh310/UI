"use client";

/**
 * TraceWaterfall 的状态与派生数据：展开行、子树折叠、live 时钟、扁平跨度、汇总、时间范围与最慢标记。
 * 展开状态可受控；折叠状态始终内部维护。live 模式下内部以 100ms 步进推进时钟，卸载时清理。
 */
import { useEffect, useState } from "react";
import type { TraceWaterfallProps, TraceWaterfallSpan } from "./trace-waterfall.types.js";
import {
  collectTraceStats,
  findSlowestId,
  flattenSpans,
  resolveTraceRange,
} from "./trace-waterfall.utils.js";

type TraceWaterfallStateProps = Pick<
  TraceWaterfallProps,
  | "root"
  | "now"
  | "startedAt"
  | "live"
  | "openId"
  | "defaultOpenId"
  | "onOpenChange"
  | "markSlowest"
  | "minRange"
>;

export const useTraceWaterfall = ({
  root,
  now,
  startedAt,
  live = false,
  openId,
  defaultOpenId,
  onOpenChange,
  markSlowest = true,
  minRange = 1000,
}: TraceWaterfallStateProps) => {
  const [innerOpen, setInnerOpen] = useState<string | undefined>(defaultOpenId);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set());
  const activeOpenId = openId ?? innerOpen;

  const effectiveNow = useTraceClock(root, now, live);

  const rows = flattenSpans(root, collapsed);
  const totalSpans = flattenSpans(root).length;
  const stats = collectTraceStats(root);
  const range = resolveTraceRange(root, effectiveNow, startedAt, minRange);
  const slowestId = markSlowest ? findSlowestId(root) : undefined;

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
    totalSpans,
    stats,
    range,
    slowestId,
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
