import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { CSSProperties, ReactNode } from "react";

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

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface SortableLabels extends DataStateLabels {
  /** 列表默认无障碍名称 */
  list: string;
  /** 列表的 aria-roledescription */
  listRole: string;
  /** 条目的 aria-roledescription */
  itemRole: string;
  /** 键盘操作提示（读屏） */
  instructions: string;
  /** 移动后的读屏播报 */
  moved: (title: string, position: number) => string;
  /** 无法定位移动项时的读屏播报 */
  reordered: (count: number) => string;
}

export interface SortableBaseProps extends DataStatusProps {
  /** 受控条目 id 顺序 */
  value?: string[];
  /** 非受控初始顺序；省略时使用 data 的数组顺序 */
  defaultValue?: string[];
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
  /** 列表无障碍名称，默认 labels.list */
  ariaLabel?: string;
  /** 覆盖组件内部文案 */
  labels?: Partial<SortableLabels>;
  /** 自定义类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
}

export type SortableProps<TSource = SortableItem[]> = SortableBaseProps &
  DataSourceProps<SortableItem[], TSource>;
