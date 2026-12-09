/**
 * Bubble 的公开类型定义。
 * 面向双边对话流、连续消息群组、边缘悬浮表情表态、长回复折叠与快捷回复气泡。
 */
import type { ComponentProps, ReactNode } from "react";

export type BubbleAlign = "start" | "end";

export type BubbleVariant =
  "signal" | "paper" | "glass" | "tinted" | "outlined" | "destructive" | "ghost";

export type BubbleSize = "default" | "sm";

export type BubbleGroupSpacing = "tight" | "normal";

export interface BubbleGroupProps extends ComponentProps<"div"> {
  /** 整组消息的对齐方向，自动透传给内部未显式声明 align 的 Bubble */
  align?: BubbleAlign;
  /** 组内气泡纵向间距：tight 用于连续短消息群组，normal 用于带附注或表态的段落 */
  spacing?: BubbleGroupSpacing;
}

export interface BubbleProps extends ComponentProps<"div"> {
  /** 对齐方向：左侧来信（start）或右侧发出（end）；位于 BubbleGroup 内时默认继承组方向 */
  align?: BubbleAlign;
  /** 表面材质：省略时 start 默认 paper，end 默认 signal */
  variant?: BubbleVariant;
  /** 气泡尺寸规格 */
  size?: BubbleSize;
  /** 是否在发送者底角雕刻轻盈水滴微尾标 */
  tail?: boolean;
}

export interface BubbleContentProps extends ComponentProps<"div"> {}

export interface BubbleMetaProps extends ComponentProps<"div"> {}

export interface BubbleReactionsProps extends ComponentProps<"div"> {}

export interface BubbleReactionProps extends ComponentProps<"button"> {
  /** 表情或图标符号 */
  emoji?: ReactNode;
  /** 表态计数 */
  count?: number;
  /** 当前用户是否已点亮该表态 */
  active?: boolean;
}

export interface BubbleChoiceProps extends ComponentProps<"button"> {}
