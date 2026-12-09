/** ContextMenu 的公开类型定义。 */
import type { ReactNode } from "react";
export interface ContextMenuActionItem {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  shortcut?: string;
  checked?: boolean;
  dividerBefore?: boolean;
  disabled?: boolean;
  destructive?: boolean;
  onSelect?: () => void;
}

export interface ContextMenuProps {
  children: ReactNode;
  items: ContextMenuActionItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  className?: string;
}
