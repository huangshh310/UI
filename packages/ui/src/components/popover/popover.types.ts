/**
 * Popover 的类型定义。
 */
import type { CSSProperties, ReactElement, ReactNode } from "react";

export type PopoverSide = "top" | "bottom" | "left" | "right";
export type PopoverAlign = "start" | "center" | "end";

/** 锚定到触发元素的轻量弹层 Props。 */
export interface PopoverProps {
  /** 受控的打开状态 */
  open?: boolean;
  /** 非受控的初始打开状态 */
  defaultOpen?: boolean;
  /** 打开状态变化时触发 */
  onOpenChange?: (open: boolean) => void;
  /** 触发元素；会直接渲染为触发器，不额外包裹按钮（受控模式下可省略） */
  trigger?: ReactElement;
  /** 弹层标题；提供时作为可访问名称 */
  label?: string;
  /** 标题下方的辅助说明 */
  description?: ReactNode;
  children?: ReactNode;
  side?: PopoverSide;
  align?: PopoverAlign;
  sideOffset?: number;
  /** 合并到弹层表面的类名 */
  className?: string;
  /** 透传到弹层表面的内联样式 */
  style?: CSSProperties;
}
