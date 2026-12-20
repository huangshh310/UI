import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

/** 分配模式：manual 为手动拖拽/键盘指派，auto 为自动派发给最早空闲智能体 */
export type DelegateMode = "manual" | "auto";

/** 可承接任务的智能体 */
export interface DelegateAgent {
  id: string;
  name: string;
  model?: string;
  avatar?: ReactNode;
  /** 当前运行任务的剩余分钟数 */
  current?: number;
  /** 每分钟费率 */
  rate?: number;
}

/** 待分配或已入队的任务 */
export interface DelegateTask {
  id: string;
  title: string;
  /** 预计耗时（分钟） */
  estimate: number;
  tools?: readonly ReactNode[];
  agentId?: string | null;
}

/** 外部建议派发预览 */
export interface DelegateSuggestion {
  taskId: string;
  agentId: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface DelegateBoardData {
  agents: readonly DelegateAgent[];
  tasks: readonly DelegateTask[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface DelegateBoardLabels extends DataStateLabels {
  title: string;
  autoHint: string;
  manualHint: string;
  readonlyHint: string;
  autoToggle: string;
  unassigned: string;
  allAssigned: string;
  agents: string;
  queueCost: (cost: string) => string;
  ratePerMinute: (rate: string) => string;
  estimateMinutes: (minutes: number) => string;
  free: string;
  busyMinutes: (minutes: number) => string;
  busyUntil: (formattedTime: string) => string;
  addedCost: (cost: string) => string;
  unassignedTarget: string;
  assignedAnnouncement: (taskTitle: string, targetName: string) => string;
  pickedAnnouncement: (taskTitle: string) => string;
  cancelledAnnouncement: string;
  instructions: string;
}

export interface DelegateBoardBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 顶部标题；省略时使用 labels.title，在非成功态保持可见 */
  title?: ReactNode;
  /** 计算预计完成时间使用的毫秒时间戳；省略时读取系统时钟 */
  now?: number;
  /** 受控的分配模式 */
  mode?: DelegateMode;
  /** 非受控的初始分配模式，默认 "manual" */
  defaultMode?: DelegateMode;
  /** 切换分配模式时触发 */
  onModeChange?: (mode: DelegateMode) => void;
  /** 派发或退回任务时触发（agentId 为 null 表示移回未分配区）；未提供时看板为只读 */
  onAssign?: (taskId: string, agentId: string | null) => void;
  /** 外部建议的派发预览 */
  suggestion?: DelegateSuggestion | null;
  /** 覆盖费用与费率的数值格式 */
  formatValue?: (amount: number) => string;
  /** 覆盖预计完成时间格式 */
  formatDate?: (date: Date, options: { nextDay: boolean }) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<DelegateBoardLabels>;
}

export type DelegateBoardProps<TSource = DelegateBoardData> = DelegateBoardBaseProps &
  DataSourceProps<DelegateBoardData, TSource>;
