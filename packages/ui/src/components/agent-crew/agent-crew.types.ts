/**
 * AgentCrew 的类型定义：成员树、交接、项目、数据模型、文案与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type CrewAgentStatus = "active" | "idle" | "paused" | "waiting" | "done" | "failed";

export interface CrewTool {
  name: string;
  logo: ReactNode;
}

export interface CrewLastMessage {
  from: string;
  text: string;
}

export interface CrewAgent {
  id: string;
  name: string;
  status: CrewAgentStatus;
  activity: string;
  context?: number;
  contextLimit?: number;
  model?: string;
  modelLogo?: ReactNode;
  logo?: ReactNode;
  task?: string;
  tools?: readonly CrewTool[];
  last?: CrewLastMessage;
  started?: number;
  ended?: number;
  cost?: number;
  children?: readonly CrewAgent[];
}

export type CrewAction = "message" | "pause" | "stop" | "resume" | "approve" | "decline" | "retry";

export interface CrewHandoff {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export interface CrewProject {
  id: string;
  name: string;
  working?: number;
  needsYou?: number;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface AgentCrewData {
  /** 负责人节点（智能体树根节点） */
  root: CrewAgent;
  /** 任务交接记录 */
  handoffs?: readonly CrewHandoff[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentCrewLabels extends DataStateLabels {
  title: string;
  statusActive: string;
  statusIdle: string;
  statusPaused: string;
  statusWaiting: string;
  statusDone: string;
  statusFailed: string;
  actionPause: string;
  actionStop: string;
  actionResume: string;
  actionApprove: string;
  actionDecline: string;
  actionRetry: string;
  announcedAction: (agentName: string, action: CrewAction) => string;
  announcedHandoff: (from: string, to: string, label?: string) => string;
  switchProject: (name: string) => string;
  workingCount: (count: number) => string;
  needsYouCount: (count: number) => string;
  totalCount: (count: number) => string;
  projectWorking: (count: number) => string;
  projectNeedsYou: (count: number) => string;
  contextSr: (percent: number, hasLimit: boolean) => string;
  closeDetail: string;
  assignedTaskSr: string;
  elapsed: string;
  cost: string;
  tokens: string;
  tools: string;
  lastHandoff: string;
  sendMessage: string;
  messageLabel: string;
  messagePlaceholder: string;
  send: string;
  emptyValue: string;
}

export interface AgentCrewBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onSelect" | "title">, DataStatusProps {
  /** 单个项目的标题；使用项目切换器时展示当前项目名称 */
  title?: ReactNode;
  /** 可切换的项目列表 */
  projects?: readonly CrewProject[];
  /** 受控的当前项目 id */
  project?: string;
  /** 非受控的初始项目 id */
  defaultProject?: string;
  /** 切换项目时触发 */
  onProjectChange?: (id: string) => void;
  /** 提供后在详情中显示干预按钮与消息输入 */
  onSteer?: (agent: CrewAgent, action: CrewAction, message?: string) => void;
  /** 选中智能体卡片打开详情时触发 */
  onSelect?: (agent: CrewAgent) => void;
  /** 覆盖费用格式化 */
  formatCost?: (amount: number) => string;
  /** 覆盖 Token 数量格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖各分支连线与图标色板 */
  palette?: readonly string[];
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentCrewLabels>;
}

export type AgentCrewProps<TSource = AgentCrewData> = AgentCrewBaseProps &
  DataSourceProps<AgentCrewData, TSource>;
