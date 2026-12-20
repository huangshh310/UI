"use client";

/**
 * LiveClock：从起始时间戳起每秒递增的紧凑时长文本。
 * 计时走 useLiveNow 模块级秒表，同页多个实例共享一次 interval；
 * 提供 endedAt 时渲染静态时长并完全退订时钟。
 */
import { cn } from "@matt-ui/utils";
import type { LiveClockProps } from "./live-clock.types.js";
import { useLiveNow } from "./use-live-tick.js";

export const formatLiveDuration = (ms: number): string => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  if (hours > 0) return `${hours}h ${String(minutes).padStart(2, "0")}m`;
  return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
};

export const LiveClock = ({
  startedAt,
  endedAt,
  format = formatLiveDuration,
  className,
  ...props
}: LiveClockProps) => {
  const now = useLiveNow(startedAt !== undefined && endedAt === undefined);
  if (startedAt === undefined) return null;
  const end = endedAt ?? now;
  if (end === undefined) return null;
  return (
    <span data-slot="live-clock" className={cn("tabular-nums", className)} {...props}>
      {format(Math.max(0, end - startedAt))}
    </span>
  );
};
