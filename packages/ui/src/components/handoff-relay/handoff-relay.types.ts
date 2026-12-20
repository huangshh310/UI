import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type RelayAgentTone = "blue" | "violet" | "orange" | "green" | "rose";

export type RelayEndStatus = "approved" | "failed";

export type RelaySurface = "clean" | "classic";

export type RelayAgentStatus = "waiting" | "working" | "done";

export interface RelayAgent {
  id: string;
  name: string;
  role?: string;
  model?: string;
  doing?: string;
  tone?: RelayAgentTone;
}

export interface RelayEvent {
  /** 事件发生时刻（毫秒） */
  at: number;
  /** 发出该事件的智能体 ID */
  agent: string;
  /** 步骤描述或交接说明 */
  text: string;
  /** 交接目标智能体 ID；存在时表示一次接力交接 */
  to?: string;
  /** 终态标记：批准或失败 */
  end?: RelayEndStatus;
  /** 工具或外部服务图标 */
  logo?: ReactNode;
  /** 图标是否铺满圆角方块 */
  logoFill?: boolean;
  /** 该步骤产生的费用增量 */
  cost?: number;
}

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface HandoffRelayData {
  agents: readonly RelayAgent[];
  events: readonly RelayEvent[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface HandoffRelayLabels extends DataStateLabels {
  title: string;
  railLabel: string;
  logLabel: string;
  status: Record<RelayAgentStatus, string>;
  endStatus: Record<RelayEndStatus, string>;
  agentOrder: (index: number, total: number) => string;
  closeCard: string;
  from: string;
  to: string;
  handoffToSr: string;
  heldDuration: string;
  stepCount: string;
  cost: string;
  jumpTo: (time: string) => string;
  summary: (duration: string, handoffCount: number) => string;
  pausedAt: (time: string) => string;
  replay: string;
  restart: string;
  pause: string;
  resume: string;
  announceHandoff: (agentId: string) => string;
  announceFinish: (status?: RelayEndStatus) => string;
}

export interface HandoffRelayBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children">, DataStatusProps {
  title?: ReactNode;
  task?: string;
  surface?: RelaySurface;
  /** 外部受控时钟（毫秒）；传入后由外部驱动并隐藏内置回放按钮 */
  time?: number;
  /** 非受控模式的初始播放时刻（毫秒），默认 0 */
  defaultTime?: number;
  /** 时钟因跳转或重播发生变化时触发 */
  onTimeChange?: (ms: number) => void;
  /** 非受控模式下是否自动播放，默认 true */
  autoPlay?: boolean;
  /** 播放倍率，默认 1 */
  speed?: number;
  /** 费用格式化函数，默认以美元格式展示 */
  formatCost?: (amount: number) => string;
  /** 时长格式化函数（入参为毫秒），默认以秒展示 */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<HandoffRelayLabels>;
  /** 发生智能体交接时触发 */
  onHandoff?: (fromAgentId: string, toAgentId: string) => void;
  /** 抵达最终事件时触发 */
  onFinish?: (status?: RelayEndStatus) => void;
}

export type HandoffRelayProps<TSource = HandoffRelayData> = HandoffRelayBaseProps &
  DataSourceProps<HandoffRelayData, TSource>;
