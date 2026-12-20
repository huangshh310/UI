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

export interface CompactBreakdownPeriod {
  id: string;
  label: string;
}

export interface CompactBreakdownProps extends Omit<ComponentProps<"div">, "title"> {
  /** 当前周期分项数据；列表自动按 value 降序排列，堆叠条保留原始顺序 */
  items: readonly CompactBreakdownItem[];
  /** 卡片标题，默认“占比分布” */
  title?: string;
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
  format?: (value: number) => string;
  /** 默认态大数字下方的说明文案，默认“总计” */
  totalLabel?: string;
  /** 底部栏内容；省略时默认显示“最大占比：<首项>”，传 null 隐藏 */
  footer?: ReactNode | null;
  /** 视觉表面：clean（极简单层卡）或 classic（外层灰托盘嵌卡），默认 clean */
  surface?: CompactBreakdownSurface;
}
