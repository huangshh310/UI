/**
 * AgentTiming 的类型定义：多智能体时序数据模型、事件载荷、文案与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 步骤执行状态 */
export type TimingSegmentState = "thinking" | "tool" | "waiting";

export interface TimingParticipant {
  id: string;
  name: string;
  kind?: "person" | "agent";
  color?: string;
}

export interface TimingSegment {
  id?: string;
  who: string;
  state: TimingSegmentState;
  start: number;
  end?: number;
  label?: string;
}

export interface TimingHandoff {
  id?: string;
  from: string;
  to: string;
  at: number;
  label?: string;
}

/** 组件数据模型：参与者、执行步骤与任务交接记录 */
export interface AgentTimingData {
  participants: readonly TimingParticipant[];
  segments: readonly TimingSegment[];
  handoffs?: readonly TimingHandoff[];
}

/** 点击或选中步骤/交接时的事件载荷 */
export type AgentTimingEvent =
  | {
      kind: "segment";
      key: string;
      participant: TimingParticipant;
      segment: TimingSegment;
    }
  | {
      kind: "handoff";
      key: string;
      from: TimingParticipant;
      to: TimingParticipant;
      handoff: TimingHandoff;
    };

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentTimingLabels extends DataStateLabels {
  title: string;
  thinking: string;
  tool: string;
  waiting: string;
  waitingForYou: string;
  idle: string;
  handoff: string;
  inProgress: string;
  now: string;
  toolCalls: (count: number) => string;
  handoffAt: (time: string) => string;
  startedAt: (time: string) => string;
  timeRange: (start: string, end: string, duration: string) => string;
  durationSeconds: (seconds: number) => string;
}

export interface AgentTimingBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 任务标题，默认读取 labels.title */
  title?: ReactNode;
  /** 从运行开始计算的当前秒数；提供时进入实时截断模式 */
  now?: number;
  /** 时间轴固定覆盖的秒数 */
  duration?: number;
  /** 参与者未指定 color 时依次使用的颜色 */
  palette?: readonly string[];
  /** 受控的当前选中事件 key */
  selectedKey?: string;
  /** 非受控的初始选中事件 key */
  defaultSelectedKey?: string;
  /** 悬停、聚焦或点击导致选中事件变化时触发 */
  onSelectedKeyChange?: (key: string | undefined) => void;
  /** 点击或选中步骤/交接事件时回调事件载荷 */
  onEventSelect?: (event: AgentTimingEvent) => void;
  /** 覆盖时间轴与读屏的时间点格式化（入参为秒） */
  formatValue?: (seconds: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentTimingLabels>;
}

export type AgentTimingProps<TSource = AgentTimingData> = AgentTimingBaseProps &
  DataSourceProps<AgentTimingData, TSource>;
