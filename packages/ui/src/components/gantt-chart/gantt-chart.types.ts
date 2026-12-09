import type { ComponentProps } from "react";

export type GanttScale = "day" | "week" | "month";

export type GanttTone = "signal" | "info" | "success" | "warning" | "destructive";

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

export interface GanttChartProps extends Omit<ComponentProps<"section">, "title"> {
  /** 任务条目列表 */
  tasks: GanttTask[];
  /** 可选任务分组 */
  groups?: GanttGroup[];
  /** 受控时间刻度 */
  scale?: GanttScale;
  /** 非受控初始时间刻度（默认 "week"） */
  defaultScale?: GanttScale;
  /** 刻度切换回调 */
  onScaleChange?: (scale: GanttScale) => void;
  /** 参照“今日”的基准线日期 */
  today?: Date;
  /** 受控选中任务 ID */
  selectedTaskId?: string | null;
  /** 点击任务条或里程碑时的回调 */
  onTaskClick?: (task: GanttTask) => void;
  /** 顶部标题 */
  heading?: string;
  /** 面板密度 */
  size?: "default" | "compact";
  /** 是否在底部展示选中任务详情条（默认 true） */
  showInspector?: boolean;
}
