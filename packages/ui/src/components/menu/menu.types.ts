/** Menu 的公开类型定义。 */
import type { ReactElement, ReactNode } from "react";

export interface MenuActionItem {
  id: string;
  label: ReactNode;
  shortcut?: string;
  disabled?: boolean;
  destructive?: boolean;
  onSelect?: () => void;
}

export interface MenuProps {
  trigger?: ReactElement;
  triggerLabel?: ReactNode;
  items: MenuActionItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  disabled?: boolean;
  className?: string;
}
