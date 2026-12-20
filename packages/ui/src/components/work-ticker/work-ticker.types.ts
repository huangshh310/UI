/**
 * WorkTicker 的类型定义：单行工作状态 ticker 与秒级走字计时微件。
 */
import type { ComponentProps, ComponentType } from "react";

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
