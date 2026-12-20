/** Menu 的公开类型定义。 */
import type { CSSProperties, ReactElement, ReactNode } from "react";

/** 菜单树允许的最大子菜单嵌套深度：两层（超出降级为普通项并在开发环境告警） */
export const MENU_MAX_DEPTH = 2;

export type MenuSurface = "default" | "clean" | "classic";

export interface MenuItemBase {
  id: string;
  label: ReactNode;
  /** 可选副文案，提供后自动切换为双行富内容菜单项 */
  description?: ReactNode;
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
  /** 选中后保持菜单展开 */
  keepOpen?: boolean;
  /** 结构判别：携带 children 即渲染为子菜单 */
  children?: MenuItemNode[];
}

/** 复选项：受控成对 checked/onCheckedChange 或非受控 defaultChecked */
export interface MenuCheckboxItem extends MenuItemBase {
  type: "checkbox";
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** 默认 true（保持展开），设为 false 时切换后关闭菜单 */
  keepOpen?: boolean;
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
  /** 默认 false（与 Base UI 一致），设为 true 时选择后关闭菜单 */
  closeOnClick?: boolean;
  items: MenuRadioItem[];
}

/** 分组节点：label 为分组标题，items 为组内叶子项 */
export interface MenuGroupItem {
  type: "group";
  id: string;
  label?: ReactNode;
  items: (
    MenuActionItem | MenuCheckboxItem | MenuRadioGroupItem | MenuSeparatorItem | MenuSubmenuItem
  )[];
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

/** Menu 内部生成的文案 */
export interface MenuLabels {
  /** 未提供 trigger 时默认触发按钮的文字 */
  trigger: string;
}

export interface MenuProps {
  /** 自定义触发元素；省略时渲染默认按钮，文字取 labels.trigger */
  trigger?: ReactElement;
  /** 覆盖组件内部文案 */
  labels?: Partial<MenuLabels>;
  items: MenuItemNode[];
  /** 视觉表面：default 保持原有默认样式，clean 为轻量化紧凑风格，classic 为高层次双阴影风格 */
  surface?: MenuSurface;
  /** 菜单顶部标题栏文案 */
  title?: ReactNode;
  /** 菜单顶部自定义头部区域（如账号概览） */
  header?: ReactNode;
  /** 菜单项为空时的占位内容 */
  empty?: ReactNode;
  /** 受控开合状态 */
  open?: boolean;
  /** 非受控初始开合状态 */
  defaultOpen?: boolean;
  /** 开合变化时触发 */
  onOpenChange?: (open: boolean) => void;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  alignOffset?: number;
  disabled?: boolean;
  /** 弹层追加类名 */
  className?: string;
  /** 弹层内联样式 */
  style?: CSSProperties;
}
