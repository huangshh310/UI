/** Drawer 的类型定义。 */
import type { ReactElement, ReactNode } from "react";

export interface DrawerProps {
  trigger?: ReactElement;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}
