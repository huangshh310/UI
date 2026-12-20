/**
 * Carousel 的公开类型定义。
 */
import type { ComponentProps } from "react";

export type CarouselOrientation = "horizontal" | "vertical";

/** 组件内部生成的无障碍文案；含变量的文案为函数 */
export interface CarouselLabels {
  /** 未提供 aria-label 时容器的可访问名称 */
  region: string;
  /** 上一张按钮的可访问名称 */
  previous: string;
  /** 下一张按钮的可访问名称 */
  next: string;
  /** 指示点的可访问名称，index 从 1 开始 */
  goTo: (index: number, count: number) => string;
}

export interface CarouselProps extends ComponentProps<"section"> {
  /** 轮播方向：水平或垂直 */
  orientation?: CarouselOrientation;
  /** 受控当前索引（从 0 开始） */
  index?: number;
  /** 非受控初始索引 */
  defaultIndex?: number;
  /** 索引变化回调 */
  onIndexChange?: (index: number) => void;
  /** 是否首尾循环 */
  loop?: boolean;
  /** 自动轮播间隔（毫秒）；尊重 prefers-reduced-motion 且悬停/聚焦自动暂停 */
  autoplayInterval?: number;
  /** 覆盖组件内部的无障碍文案 */
  labels?: Partial<CarouselLabels>;
}

export interface CarouselContentProps extends ComponentProps<"div"> {}

export interface CarouselItemProps extends ComponentProps<"div"> {}

export interface CarouselNavButtonProps extends ComponentProps<"button"> {}

export interface CarouselDotsProps extends ComponentProps<"div"> {}

export interface CarouselCounterProps extends ComponentProps<"span"> {}
