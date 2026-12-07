/**
 * Tooltip 的类型定义。
 */
import type { ReactElement, ReactNode } from "react";

export interface TooltipProps {
  trigger?: ReactElement;
  content: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  delay?: number;
  showArrow?: boolean;
  className?: string;
  /** 自定义箭头类名，供视觉变体包装使用 */
  arrowClassName?: string;
  /** 追加到弹层的 data 属性，供视觉变体包装使用 */
  popupDataAttributes?: Record<string, string | undefined>;
}
