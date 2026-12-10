import type { ReactNode } from "react";

export type SortableVariant = "cards" | "divided";

export type SortableDensity = "compact" | "comfortable";

/**
 * 布局模式："list" 单列纵向列表；"grid" 多列网格平铺，
 * 拖拽按最近邻二维落点插入，方向键上下按列数跨行换位。
 */
export type SortableLayout = "list" | "grid";

export interface SortableItem {
  id: string;
  title: string;
  subtitle?: string;
  /** 装饰性图标，渲染于 aria-hidden 容器内，不得放入可交互元素 */
  icon?: ReactNode;
  badge?: string;
  /** 行尾操作区：可放按钮等交互控件（如跨组移动），渲染于装饰容器之外 */
  actions?: ReactNode;
}

export interface SortableProps {
  /** 待排序条目（顺序按 value 决定，未传 value 时使用本数组顺序） */
  items: SortableItem[];
  /** 受控条目 id 顺序 */
  value?: string[];
  /** 顺序提交回调 */
  onValueChange?: (nextIds: string[]) => void;
  /** 容器外观：独立卡片组或发丝分隔列表 */
  variant?: SortableVariant;
  /** 条目间距密度 */
  density?: SortableDensity;
  /** 布局模式：单列列表或多列网格 */
  layout?: SortableLayout;
  /** 是否显示实时顺序编号（01 / 02 / ...） */
  showIndex?: boolean;
  /** 列表无障碍名称 */
  ariaLabel?: string;
  /** 自定义类名 */
  className?: string;
}
