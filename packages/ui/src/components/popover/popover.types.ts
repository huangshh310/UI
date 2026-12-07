/**
 * Popover 的类型定义。
 */
import type { ReactElement, ReactNode } from "react";

export type PopoverSide = "top" | "bottom" | "left" | "right";
export type PopoverAlign = "start" | "center" | "end";

/** 锚定到触发元素的轻量弹层 Props。 */
export interface PopoverProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 触发元素；会直接渲染为触发器，不额外包裹按钮（受控模式下可省略） */
  trigger?: ReactElement;
  /** 弹层标题；提供时作为可访问名称 */
  label?: string;
  description?: ReactNode;
  children?: ReactNode;
  side?: PopoverSide;
  align?: PopoverAlign;
  sideOffset?: number;
  className?: string;
}
