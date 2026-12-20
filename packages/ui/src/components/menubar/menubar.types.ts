/** Menubar 的公开类型定义。 */
import type { CSSProperties, ReactNode } from "react";
import type { MenuItemNode } from "../menu/index.js";

export interface MenubarMenu {
  id: string;
  label: ReactNode;
  items: MenuItemNode[];
  /** 禁用单个顶层菜单 */
  disabled?: boolean;
}

export interface MenubarProps {
  /** 顶层菜单配置 */
  menus: MenubarMenu[];
  /** 排布方向 */
  orientation?: "horizontal" | "vertical";
  /** 禁用整条菜单条 */
  disabled?: boolean;
  /** 菜单条的可访问名称 */
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}
