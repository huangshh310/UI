/**
 * AgentSequence 的类型定义：参与者、消息、数据模型、文案与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type SeqParticipantKind = "person" | "agent" | "tool";

export interface SeqParticipant {
  id: string;
  name: string;
  kind?: SeqParticipantKind;
  logo?: ReactNode;
  color?: string;
  model?: string;
  description?: string;
}

export type SeqMessageKind = "call" | "reply";
export type SeqMessageStatus = "failed" | "waiting";

export interface SeqMessage {
  id: string;
  from: string;
  to: string;
  label: string;
  kind?: SeqMessageKind;
  replyTo?: string;
  status?: SeqMessageStatus;
  at?: number;
  frame?: string;
  detail?: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface AgentSequenceData {
  participants: readonly SeqParticipant[];
  messages: readonly SeqMessage[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentSequenceLabels extends DataStateLabels {
  diagramLegend: string;
  messageListLabel: string;
  workingCount: (count: number) => string;
  failureCount: (count: number) => string;
  messageCount: (count: number) => string;
  waitingMessages: string;
  noMessages: string;
  closeDetail: string;
  kindPerson: string;
  kindAgent: string;
  kindTool: string;
  statusWorking: string;
  statusIdle: string;
  statSent: string;
  statReceived: string;
  statCalls: string;
  statTasks: string;
  statBusy: string;
  typeNote: string;
  typeReply: string;
  typeCall: string;
  statusFailed: string;
  statusWaiting: string;
  waitingReply: string;
  sentAt: (time: string) => string;
  durationReply: (duration: string) => string;
  durationCall: (duration: string) => string;
  durationMs: (ms: number) => string;
  durationSeconds: (minutes: number, seconds: number) => string;
}

export interface AgentSequenceBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onSelect" | "title">, DataStatusProps {
  /** 顶部标题；传入时渲染标题与统计栏 */
  title?: ReactNode;
  /** 是否处于运行中；控制未回复参与者和活动条动效 */
  running?: boolean;
  /** 是否显示左侧时间栏；省略时自动根据消息时间戳决定 */
  times?: boolean;
  /** 受控的当前选中项（消息或参与者）id；null 表示未选中 */
  selectedId?: string | null;
  /** 非受控的初始选中项 id */
  defaultSelectedId?: string | null;
  /** 选中项 id 变化时触发 */
  onSelectedIdChange?: (id: string | null) => void;
  /** 打开消息详情时回调该消息，关闭时回调 null */
  onSelect?: (message: SeqMessage | null) => void;
  /** 覆盖时间轴刻度格式化 */
  formatTime?: (ms: number) => string;
  /** 覆盖耗时格式化 */
  formatDuration?: (ms: number) => string;
  /** 覆盖智能体生命线默认色板 */
  palette?: readonly string[];
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentSequenceLabels>;
}

export type AgentSequenceProps<TSource = AgentSequenceData> = AgentSequenceBaseProps &
  DataSourceProps<AgentSequenceData, TSource>;
