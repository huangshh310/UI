import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type CompactBreakdownSurface = "clean" | "classic";

export interface CompactBreakdownItem {
  /** 跨周期保持连续动画的稳定标识，省略时回退为 label */
  id?: string;
  label: string;
  value: number;
  /** 可选自定义颜色（推荐使用 --ui-* 变量） */
  color?: string;
}

/** 组件数据模型：分项列表；堆叠条保留原始顺序，明细列表按 value 降序排名 */
export type CompactBreakdownData = readonly CompactBreakdownItem[];

export interface CompactBreakdownPeriod {
  id: string;
  label: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface CompactBreakdownLabels extends DataStateLabels {
  /** 默认态大数字下方的说明 */
  total: string;
  /** 周期切换组的读屏名称 */
  periodGroup: string;
  /** 默认底部栏中最大占比项前的说明 */
  largest: string;
  /** 读屏摘要：总计与环比 */
  totalSummary: (label: string, value: string, delta?: number) => string;
  /** 读屏摘要：当前聚焦分项 */
  itemSummary: (label: string, value: string, share: number) => string;
}

export interface CompactBreakdownBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  /** 卡片标题，默认“占比分布” */
  title?: ReactNode;
  /** 周期切换选项；省略时不渲染切换器 */
  periods?: readonly CompactBreakdownPeriod[];
  /** 受控当前周期 ID */
  period?: string;
  /** 非受控初始周期 ID */
  defaultPeriod?: string;
  /** 周期切换回调 */
  onPeriodChange?: (periodId: string) => void;
  /** 较上期变化百分比（如 12.4 或 -3.2），在总计右侧展示增减徽标 */
  delta?: number;
  /** 数值格式化函数，统一作用于大数字、分项值与悬停预览 */
  formatValue?: (value: number) => string;
  /** 底部栏内容；省略时默认显示“最大占比：<首项>”，传 null 隐藏 */
  footer?: ReactNode | null;
  /** 视觉表面：clean（极简单层卡）或 classic（外层灰托盘嵌卡），默认 clean */
  surface?: CompactBreakdownSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<CompactBreakdownLabels>;
  /** 点击明细行时回调原始分项数据 */
  onItemSelect?: (item: CompactBreakdownItem) => void;
}

export type CompactBreakdownProps<TSource = CompactBreakdownData> = CompactBreakdownBaseProps &
  DataSourceProps<CompactBreakdownData, TSource>;
