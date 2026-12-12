/** PreviewCard 的类型定义。 */
import type { ReactElement, ReactNode } from "react";

export interface PreviewCardProps {
  trigger?: ReactElement;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  delay?: number;
  /** 指针移出后的关闭宽限毫秒数，便于移入浮层内部阅读 */
  closeDelay?: number;
  className?: string;
  /** 追加到弹层的 data 属性，供视觉变体包装保留自身公开标记 */
  popupDataAttributes?: Record<string, string | undefined>;
}
