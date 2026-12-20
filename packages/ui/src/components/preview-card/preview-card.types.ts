/** PreviewCard 的类型定义。 */
import type { CSSProperties, ReactElement, ReactNode } from "react";

export interface PreviewCardProps {
  /** 触发元素；会直接渲染为触发器（受控模式下可省略） */
  trigger?: ReactElement;
  children: ReactNode;
  /** 受控的打开状态 */
  open?: boolean;
  /** 非受控的初始打开状态 */
  defaultOpen?: boolean;
  /** 打开状态变化时触发 */
  onOpenChange?: (open: boolean) => void;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  /** 悬停打开前的延迟毫秒数 */
  delay?: number;
  /** 指针移出后的关闭宽限毫秒数，便于移入浮层内部阅读 */
  closeDelay?: number;
  /** 合并到浮层表面的类名 */
  className?: string;
  /** 透传到浮层表面的内联样式 */
  style?: CSSProperties;
  /** 追加到弹层的 data 属性，供视觉变体包装保留自身公开标记 */
  popupDataAttributes?: Record<string, string | undefined>;
}
