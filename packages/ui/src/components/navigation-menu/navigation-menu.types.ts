/** NavigationMenu 的公开类型定义。 */
import type { CSSProperties, MouseEvent, ReactNode } from "react";

/** 分组面板内的导航链接 */
export interface NavigationMenuLinkItem {
  id: string;
  label: ReactNode;
  href: string;
  description?: ReactNode;
  /** 是否为当前页面 */
  active?: boolean;
  /** 禁用后不可点击、不触发导航 */
  disabled?: boolean;
}

/** 顶层导航项：提供 links 时渲染为展开分组，否则渲染为普通链接 */
export interface NavigationMenuEntry {
  id: string;
  label: ReactNode;
  href?: string;
  active?: boolean;
  disabled?: boolean;
  links?: NavigationMenuLinkItem[];
}

/** onNavigate 的载荷：被点击的顶层链接或分组内链接 */
export type NavigationMenuNavigateItem = NavigationMenuEntry | NavigationMenuLinkItem;

export interface NavigationMenuProps {
  /** 导航配置 */
  items: NavigationMenuEntry[];
  /** 排布方向 */
  orientation?: "horizontal" | "vertical";
  /** 受控的当前展开分组 id，null 表示全部收起 */
  value?: string | null;
  /** 非受控的初始展开分组 id */
  defaultValue?: string | null;
  /** 展开分组变化时触发 */
  onValueChange?: (value: string | null) => void;
  /**
   * 点击任意导航链接时触发；在回调内调用 event.preventDefault() 可接管跳转（如 SPA 路由）。
   */
  onNavigate?: (item: NavigationMenuNavigateItem, event: MouseEvent<HTMLAnchorElement>) => void;
  /** 导航地标的可访问名称；页面存在多个导航时用于区分 */
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}
