import type { CSSProperties, ReactNode } from "react";

export type BreadcrumbVariant = "chevron" | "slash" | "pill";

export type BreadcrumbSize = "sm" | "md";

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: ReactNode;
  onClick?: () => void;
}

/** 组件内部生成的文案 */
export interface BreadcrumbLabels {
  /** 导航区域的默认无障碍名称（ariaLabel 未提供时使用） */
  navigation: string;
  /** 省略号展开按钮的无障碍名称 */
  expand: string;
}

export interface BreadcrumbProps {
  /** 路径节点列表，末项自动标记 aria-current="page" */
  items: BreadcrumbItem[];
  /** 视觉风格：箭头分隔 / 斜杠分隔 / 胶囊容器 */
  variant?: BreadcrumbVariant;
  /** 字号与间距规格 */
  size?: BreadcrumbSize;
  /** 自定义分隔符（覆盖变体默认分隔符） */
  separator?: ReactNode;
  /** 最多展示节点数，超出时折叠中间路径 */
  maxItems?: number;
  /** 受控的展开状态：true 时显示被折叠的中间路径 */
  expanded?: boolean;
  /** 非受控的初始展开状态 */
  defaultExpanded?: boolean;
  /** 点击省略号展开时触发 */
  onExpandedChange?: (expanded: boolean) => void;
  /** 导航无障碍名称；同页存在多个面包屑时用于区分 */
  ariaLabel?: string;
  /** 覆盖组件内部文案 */
  labels?: Partial<BreadcrumbLabels>;
  /** 自定义类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
}
