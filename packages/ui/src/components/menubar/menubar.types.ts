import type { ReactNode } from "react";

/** Menubar 的公开类型定义。 */
export interface MenubarActionItem {
  id: string;
  label: ReactNode;
  shortcut?: string;
  disabled?: boolean;
  destructive?: boolean;
  onSelect?: () => void;
}

export interface MenubarMenu {
  id: string;
  label: string;
  items: MenubarActionItem[];
}

export interface MenubarProps {
  menus: MenubarMenu[];
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
  className?: string;
}
