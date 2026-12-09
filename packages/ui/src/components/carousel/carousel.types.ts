/**
 * Carousel 的公开类型定义。
 */
import type { ComponentProps } from "react";

export type CarouselOrientation = "horizontal" | "vertical";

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
}

export interface CarouselContentProps extends ComponentProps<"div"> {}

export interface CarouselItemProps extends ComponentProps<"div"> {}

export interface CarouselNavButtonProps extends ComponentProps<"button"> {}

export interface CarouselDotsProps extends ComponentProps<"div"> {}

export interface CarouselCounterProps extends ComponentProps<"span"> {}
