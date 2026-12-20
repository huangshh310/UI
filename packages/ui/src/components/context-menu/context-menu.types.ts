/** ContextMenu 的公开类型定义。 */
import type { ComponentProps, ReactNode } from "react";
import type { MenuSurface } from "../menu/index.js";

export interface ContextMenuItemBase {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  shortcut?: string;
  disabled?: boolean;
  destructive?: boolean;
}

export interface ContextMenuActionItem extends ContextMenuItemBase {
  type?: "action";
  /** 兼容旧版 action 勾选态；新场景推荐使用 type: "checkbox" */
  checked?: boolean;
  /** 兼容旧版分隔线标记；新场景推荐使用 type: "separator" 节点 */
  dividerBefore?: boolean;
  keepOpen?: boolean;
  onSelect?: () => void;
  /** 结构判别：携带 children 即渲染为子菜单 */
  children?: ContextMenuItemNode[];
}

export interface ContextMenuCheckboxItem extends ContextMenuItemBase {
  type: "checkbox";
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** 默认 true（保持展开），设为 false 时切换后关闭菜单 */
  keepOpen?: boolean;
}

export interface ContextMenuRadioItem extends ContextMenuItemBase {
  type?: "radio";
  radioValue: string;
}

export interface ContextMenuRadioGroupItem {
  type: "radio-group";
  id: string;
  label?: ReactNode;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 默认 false，设为 true 时选择后关闭菜单 */
  closeOnClick?: boolean;
  items: ContextMenuRadioItem[];
}

export interface ContextMenuGroupItem {
  type: "group";
  id: string;
  label?: ReactNode;
  items: (
    | ContextMenuActionItem
    | ContextMenuCheckboxItem
    | ContextMenuRadioGroupItem
    | ContextMenuSeparatorItem
    | ContextMenuSubmenuItem
  )[];
}

export interface ContextMenuSeparatorItem {
  type: "separator";
  id: string;
}

export interface ContextMenuSubmenuItem extends ContextMenuItemBase {
  type: "submenu";
  children: ContextMenuItemNode[];
}

export type ContextMenuItemNode =
  | ContextMenuActionItem
  | ContextMenuCheckboxItem
  | ContextMenuRadioGroupItem
  | ContextMenuGroupItem
  | ContextMenuSeparatorItem
  | ContextMenuSubmenuItem;

export type ContextMenuItemsResolver = (target: HTMLElement | null) => ContextMenuItemNode[];

/** ContextMenu 内部生成的全部文案 */
export interface ContextMenuLabels {
  /** 菜单弹层的默认无障碍名称 */
  menuAriaLabel: string;
  /** 菜单项为空时的默认提示文案 */
  empty: string;
}

export interface ContextMenuProps extends Omit<ComponentProps<"div">, "children" | "title"> {
  children: ReactNode;
  /** 静态菜单项树，或根据右键命中元素动态返回菜单项树的函数 */
  items: ContextMenuItemNode[] | ContextMenuItemsResolver;
  /** 视觉表面：default 保持原有样式，clean 为轻量化紧凑风格，classic 为双阴影层次风格 */
  surface?: MenuSurface;
  /** 菜单顶部标题，支持随命中目标动态生成 */
  title?: ReactNode | ((target: HTMLElement | null) => ReactNode);
  /** 菜单顶部自定义头部区域 */
  header?: ReactNode;
  /** 菜单项为空时的自定义占位内容，省略时使用 labels.empty */
  empty?: ReactNode;
  /** 覆盖组件内部默认文案 */
  labels?: Partial<ContextMenuLabels>;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
}
