/**
 * LiveClock 的公开属性与格式化契约。
 */
import type { ComponentProps } from "react";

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
