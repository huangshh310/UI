/** Menubar 的公开类型定义。 */
import type { MenuItemNode } from "../menu/index.js";

export interface MenubarMenu {
  id: string;
  label: string;
  items: MenuItemNode[];
}

export interface MenubarProps {
  menus: MenubarMenu[];
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
  className?: string;
}
