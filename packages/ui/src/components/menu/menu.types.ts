/** Menu 的公开类型定义。 */
import type { ReactElement, ReactNode } from "react";

/** 菜单树允许的最大子菜单嵌套深度：两层（超出降级为普通项并在开发环境告警） */
export const MENU_MAX_DEPTH = 2;

export interface MenuItemBase {
  id: string;
  label: ReactNode;
  /** 行首 16px 图标槽内的自定义图标 */
  icon?: ReactNode;
  /** 右端快捷键提示，纯展示 */
  shortcut?: string;
  disabled?: boolean;
  destructive?: boolean;
}

/** 动作项（默认类型，无 type 字段的 legacy 配置按此处理） */
export interface MenuActionItem extends MenuItemBase {
  type?: "action";
  onSelect?: () => void;
  /** 结构判别：携带 children 即渲染为子菜单 */
  children?: MenuItemNode[];
}

/** 复选项：受控成对 checked/onCheckedChange 或非受控 defaultChecked */
export interface MenuCheckboxItem extends MenuItemBase {
  type: "checkbox";
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

/** 单选组中的选项，radioValue 为选中时写入组值的值 */
export interface MenuRadioItem extends MenuItemBase {
  type?: "radio";
  radioValue: string;
}

/** 单选组节点：组级 value/onValueChange 或 defaultValue */
export interface MenuRadioGroupItem {
  type: "radio-group";
  id: string;
  label?: ReactNode;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  items: MenuRadioItem[];
}

/** 分组节点：label 为分组标题，items 为组内叶子项 */
export interface MenuGroupItem {
  type: "group";
  id: string;
  label?: ReactNode;
  items: (MenuActionItem | MenuCheckboxItem | MenuSeparatorItem)[];
}

export interface MenuSeparatorItem {
  type: "separator";
  id: string;
}

/** 显式子菜单节点；与 MenuActionItem.children 结构判别等价 */
export interface MenuSubmenuItem extends MenuItemBase {
  type: "submenu";
  children: MenuItemNode[];
}

export type MenuItemNode =
  | MenuActionItem
  | MenuCheckboxItem
  | MenuRadioGroupItem
  | MenuGroupItem
  | MenuSeparatorItem
  | MenuSubmenuItem;

export interface MenuProps {
  trigger?: ReactElement;
  triggerLabel?: ReactNode;
  items: MenuItemNode[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  disabled?: boolean;
  className?: string;
}
