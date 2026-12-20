/**
 * GanttChart 的公开类型定义：数据模型、文案、事件与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type GanttScale = "day" | "week" | "month";

export type GanttTone = "signal" | "info" | "success" | "warning" | "destructive";

/** 日期格式化场景：short 详情与无障碍读数、tick 日/周刻度标签、month 按月刻度标签 */
export type GanttDateFormat = "short" | "tick" | "month";

export interface GanttGroup {
  /** 分组唯一标识 */
  id: string;
  /** 分组标题 */
  label: string;
  /** 分组副标题说明 */
  subtitle?: string;
}

export interface GanttTask {
  /** 任务唯一标识 */
  id: string;
  /** 任务名称 */
  title: string;
  /** 开始日期 */
  start: Date;
  /** 结束日期 */
  end: Date;
  /** 所属分组标识（省略时归入默认轨道） */
  groupId?: string;
  /** 完成进度（0 - 100） */
  progress?: number;
  /** 语义色调 */
  tone?: GanttTone;
  /** 是否以菱形里程碑节点呈现 */
  milestone?: boolean;
  /** 负责人或主理人 */
  assignee?: string;
  /** 备注详情 */
  note?: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface GanttChartData {
  /** 任务条目列表 */
  tasks: readonly GanttTask[];
  /** 可选任务分组 */
  groups?: readonly GanttGroup[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface GanttChartLabels extends DataStateLabels {
  heading: string;
  region: string;
  scrollRegion: string;
  todayLine: string;
  scaleLegend: string;
  scaleDay: string;
  scaleWeek: string;
  scaleMonth: string;
  taskColumn: string;
  otherGroup: string;
  milestone: string;
  milestoneAria: (dateText: string) => string;
  taskRangeAria: (startText: string, endText: string) => string;
  progress: (formatted: string) => string;
  closeInspector: string;
  weekSublabel: (weekNumber: number) => string;
}

export interface GanttChartBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children">, DataStatusProps {
  /** 受控时间刻度 */
  scale?: GanttScale;
  /** 非受控初始时间刻度（默认 "week"） */
  defaultScale?: GanttScale;
  /** 刻度切换回调 */
  onScaleChange?: (scale: GanttScale) => void;
  /** 参照“今日”的基准线日期 */
  today?: Date;
  /** 受控选中任务 ID；null 表示未选中 */
  selectedTaskId?: string | null;
  /** 非受控初始选中任务 ID */
  defaultSelectedTaskId?: string | null;
  /** 选中任务变化回调（点击任务条切换或关闭底部详情条时触发） */
  onSelectedTaskChange?: (taskId: string | null) => void;
  /** 点击任务条或里程碑时的回调 */
  onTaskClick?: (task: GanttTask) => void;
  /** 受控已折叠的分组 ID 列表 */
  collapsedGroupIds?: readonly string[];
  /** 非受控初始折叠的分组 ID 列表 */
  defaultCollapsedGroupIds?: readonly string[];
  /** 折叠分组列表变化回调 */
  onCollapsedGroupsChange?: (groupIds: string[]) => void;
  /** 顶部标题；省略时取 labels.heading */
  heading?: ReactNode;
  /** 面板密度 */
  size?: "default" | "compact";
  /** 是否在底部展示选中任务详情条（默认 true） */
  showInspector?: boolean;
  /** 覆盖日期格式化；默认实现不写死运行环境地区 */
  formatDate?: (date: Date, format: GanttDateFormat) => string;
  /** 覆盖任务进度数值格式化 */
  formatValue?: (progress: number) => string;
  /** 覆盖组件内部文案与状态文案 */
  labels?: Partial<GanttChartLabels>;
}

export type GanttChartProps<TSource = GanttChartData> = GanttChartBaseProps &
  DataSourceProps<GanttChartData, TSource>;
