// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * LiveClock：从起始时间戳起每秒递增的紧凑时长文本。
 * 计时走 useLiveNow 模块级秒表，同页多个实例共享一次 interval；
 * 提供 endedAt 时渲染静态时长并完全退订时钟。
 */

import { cn } from "@/lib/utils";
import { type ComponentProps, useSyncExternalStore } from "react";

/** 把毫秒时长格式化为紧凑文本：不满一小时 `Mm SSs`，更长 `Hh MMm` */
export type LiveClockFormat = (ms: number) => string;

export interface LiveClockProps extends Omit<ComponentProps<"span">, "children"> {
  /** 计时的起始时间戳（毫秒）；未提供时不渲染 */
  startedAt?: number;
  /** 结束时间戳（毫秒）：提供后渲染静态时长、不订阅时钟；未提供则每秒递增 */
  endedAt?: number;
  /** 自定义时长格式化；默认 `Mm SSs` / `Hh MMm` */
  format?: LiveClockFormat;
}
const subscribers = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
let tickStamp = 0;

const tick = () => {
  tickStamp = Date.now();
  subscribers.forEach((notify) => notify());
};

const subscribeClock = (notify: () => void) => {
  subscribers.add(notify);
  if (!timer) timer = setInterval(tick, 1000);
  if (tickStamp === 0) tickStamp = Date.now();
  return () => {
    subscribers.delete(notify);
    if (subscribers.size === 0 && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
};

const readClock = () => tickStamp;

const noSubscribe = () => () => {};

export const useLiveNow = (active: boolean): number | undefined => {
  const stamp = useSyncExternalStore(
    active ? subscribeClock : noSubscribe,
    active ? readClock : () => 0,
    () => 0,
  );
  return active && stamp > 0 ? stamp : undefined;
};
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
