/**
 * Collapsible 的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";

export interface CollapsibleProps extends Omit<ComponentProps<"div">, "children"> {
  /** 触发器内容 */
  trigger: ReactNode;
  /** 面板内容 */
  children: ReactNode;
  /** 受控展开状态 */
  open?: boolean;
  /** 非受控初始展开状态 */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  /** 触发器附加类名 */
  triggerClassName?: string;
  /** 面板附加类名 */
  contentClassName?: string;
}
