/**
 * AgentStateMachine 的类型定义：状态、转换、智能体身份、数据模型、文案与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type MachineStateKind = "normal" | "waiting" | "error" | "final";

export interface MachineTool {
  name: string;
  logo?: ReactNode;
}

export interface MachineState {
  id: string;
  label: string;
  kind?: MachineStateKind;
  description?: string;
  color?: string;
  tools?: readonly MachineTool[];
  time?: number;
  visits?: number;
  col?: number;
  row?: number;
}

export interface MachineTransition {
  id?: string;
  from: string;
  to: string;
  label: string;
  count?: number;
  detail?: string;
}

export interface MachineAgent {
  id?: string;
  name: string;
  model?: string;
  logo?: ReactNode;
}

export type MachineSelection = { state: MachineState } | { transition: MachineTransition } | null;

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface AgentStateMachineData {
  states: readonly MachineState[];
  transitions: readonly MachineTransition[];
  /** 当前所处状态 id */
  current?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentStateMachineLabels extends DataStateLabels {
  unreached: string;
  currentState: string;
  currentBadge: string;
  runningState: (label: string) => string;
  totalTransitions: (formattedCount: string) => string;
  transitionAria: (label: string, from: string, to: string, count: string) => string;
  badgeState: string;
  badgeTransition: string;
  statCount: string;
  statShare: string;
  statDuration: string;
  statVisits: string;
  emptyValue: string;
  approve: string;
  reject: string;
  closeDetail: string;
  durationSeconds: (seconds: number) => string;
  durationMinutes: (minutes: number, seconds: string) => string;
}

export interface AgentStateMachineBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onSelect" | "title">, DataStatusProps {
  /** 顶部标题；传入时优先替代 agent.name */
  title?: ReactNode;
  /** 顶部显示的智能体与模型信息 */
  agent?: MachineAgent;
  /** 当前状态 id；提供时优先于 data.current */
  current?: string;
  /** 受控的当前选中项（状态 id、转换 id 或内部键）；null 表示关闭详情 */
  selected?: string | null;
  /** 非受控的初始选中项 */
  defaultSelected?: string | null;
  /** 选中项键变化时触发 */
  onSelectedChange?: (key: string | null) => void;
  /** 当前状态为 waiting 时批准操作回调；未提供时不渲染批准按钮 */
  onApprove?: (state: MachineState) => void;
  /** 当前状态为 waiting 时拒绝操作回调；未提供时不渲染拒绝按钮 */
  onReject?: (state: MachineState) => void;
  /** 打开状态或转换详情时回调数据，关闭时回调 null */
  onSelect?: (value: MachineSelection) => void;
  /** 覆盖停留时长格式化 */
  formatTime?: (ms: number) => string;
  /** 覆盖计数与转换次数格式化 */
  formatValue?: (value: number, compact?: boolean) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentStateMachineLabels>;
}

export type AgentStateMachineProps<TSource = AgentStateMachineData> = AgentStateMachineBaseProps &
  DataSourceProps<AgentStateMachineData, TSource>;
