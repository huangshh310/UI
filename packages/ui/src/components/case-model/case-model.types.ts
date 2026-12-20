/**
 * CaseModel 的类型定义：案件（阶段、材料、任务、里程碑）数据模型、文案与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export interface CaseStage {
  id: string;
  label: string;
}
/** 案件材料；at 为相对开始的到达时间（毫秒），省略时立即到达 */
export interface CaseItem extends CaseStage {
  at?: number;
}
export interface CaseMilestone extends CaseStage {
  stage: string;
  entry?: readonly string[];
}
export interface CaseTask extends CaseMilestone {
  kind: "agent" | "person" | "tool";
  by: string;
  agentId?: string;
  color?: string;
  photo?: string;
  logo?: ReactNode;
  optional?: boolean;
  takes?: number;
}
/** 单个案件：组件数据模型的列表条目 */
export interface CaseModelItem {
  id: string;
  name: string;
  detail?: string;
  color?: string;
  stages: readonly CaseStage[];
  items?: readonly CaseItem[];
  tasks: readonly CaseTask[];
  milestones?: readonly CaseMilestone[];
  /** 初始已计划的可选任务 id */
  planned?: readonly string[];
}

/** 任务与里程碑的状态 */
export type CaseNodeStatus =
  "waiting" | "optional" | "running" | "awaiting" | "done" | "unreached" | "reached";

/** 实时区域播报的进度事件 */
export type CaseEventType =
  "arrived" | "started" | "awaiting" | "completed" | "reached" | "approved" | "planned";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface CaseModelLabels extends DataStateLabels {
  /** 案件页签组的可访问名称 */
  cases: string;
  /** 材料列表的可访问名称 */
  materials: string;
  arrived: string;
  notArrived: string;
  pause: string;
  resume: string;
  restart: string;
  /** 任务与里程碑状态文字 */
  status: (status: CaseNodeStatus) => string;
  /** 进度事件的播报文字 */
  announce: (event: CaseEventType, label: string) => string;
  milestone: string;
  milestoneName: (label: string, status: string) => string;
  optionalTask: string;
  unplanned: string;
  milestoneRequirements: string;
  optionalRequirements: string;
  requirements: string;
  stage: string;
  startedAt: string;
  duration: string;
  notStarted: string;
  /** 时长；ms 为毫秒 */
  formatDuration: (ms: number) => string;
  /** 已进行的时长，text 为 formatDuration 的结果 */
  ago: (text: string) => string;
  plan: string;
  approve: string;
}

export interface CaseModelBaseProps
  extends Omit<ComponentProps<"div">, "children" | "color">, DataStatusProps {
  /** 受控的当前案件 id */
  case?: string;
  /** 非受控的初始案件 id，默认首项 */
  defaultCase?: string;
  onCaseChange?: (id: string) => void;
  /** 受控的暂停状态 */
  paused?: boolean;
  /** 非受控的初始暂停状态 */
  defaultPaused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  /** 演示模式：人工任务到达后自动视为已批准；默认 false，等待使用者经 onApprove 批准 */
  autoApprove?: boolean;
  /** 结案后自动从头回放，默认 true */
  loop?: boolean;
  /** 批准人工任务；未提供时不渲染批准按钮 */
  onApprove?: (taskId: string) => void;
  /** 计划可选任务；未提供时不渲染计划按钮 */
  onPlan?: (taskId: string) => void;
  /** 点击重新开始后触发 */
  onRestart?: (caseId: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<CaseModelLabels>;
}

export type CaseModelProps<TSource = CaseModelItem[]> = CaseModelBaseProps &
  DataSourceProps<CaseModelItem[], TSource>;
