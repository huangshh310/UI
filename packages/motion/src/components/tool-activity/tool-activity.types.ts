import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type ToolActivitySurface = "clean" | "classic";

export interface ActivityTool {
  id: string;
  name: string;
  /** 点阵颜色；省略时按行依次取内置色板 */
  color?: string;
}

export interface ActivityDay {
  label: string;
  /** 以工具 id 为键的当日调用次数 */
  counts: Readonly<Record<string, number>>;
}

/** 组件数据模型：工具定义与按天的调用次数，最后一天视为「今日」 */
export interface ToolActivityData {
  tools: readonly ActivityTool[];
  days: readonly ActivityDay[];
}

/** 点阵中被选中的单元格：工具 id 与日期下标 */
export interface ToolActivitySelection {
  toolId: string;
  dayIndex: number;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ToolActivityLabels extends DataStateLabels {
  /** 未传 title 时的默认标题 */
  title: string;
  /** 右上角动作按钮文字 */
  action: string;
  /** 今日徽标 */
  today: string;
  /** 天数与工具数摘要 */
  summary: (dayCount: number, toolCount: number) => string;
  /** 单元格的无障碍名称 */
  cell: (toolName: string, dayLabel: string, count: string, unit: string) => string;
  /** 选中单元格后的读数 */
  picked: (toolName: string, dayLabel: string, count: string, unit: string) => string;
}

export interface ToolActivityBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 计数单位 */
  unit?: string;
  /** 卡片标题；省略时使用 labels.title */
  title?: ReactNode;
  icon?: ReactNode;
  /** 提供时标题栏渲染动作按钮 */
  onAction?: () => void;
  surface?: ToolActivitySurface;
  /** 受控的选中单元格；null 表示未选中 */
  selected?: ToolActivitySelection | null;
  /** 非受控的初始选中单元格 */
  defaultSelected?: ToolActivitySelection | null;
  /** 选中单元格变化时触发（点击、方向键或 Escape 取消） */
  onSelectedChange?: (selection: ToolActivitySelection | null) => void;
  /** 覆盖计数格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ToolActivityLabels>;
}

export type ToolActivityProps<TSource = ToolActivityData> = ToolActivityBaseProps &
  DataSourceProps<ToolActivityData, TSource>;
