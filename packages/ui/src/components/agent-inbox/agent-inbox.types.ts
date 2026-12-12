/**
 * AgentInbox 的类型定义：按「需要你 / 运行中 / 已完成」分栏的智能体任务收件箱。
 */
import type { ComponentProps, ReactNode } from "react";

/** 任务所处阶段 */
export type AgentInboxStatus = "needs-you" | "running" | "done";

/** 视图形态 */
export type AgentInboxView = "board" | "list";

/** 最近步骤：字符串或带时间的对象 */
export type AgentInboxStep = string | { label: string; time?: string };

/** 单条任务 */
export interface AgentInboxTask {
  /** 稳定标识 */
  id: string;
  /** 任务标题 */
  title: string;
  /** 一两句描述 */
  description?: string;
  /** 当前阶段 */
  status: AgentInboxStatus;
  /** 执行代理名称 */
  agent?: string;
  /** 已运行时长或完成时间；有 startedAt 的运行中任务会被实时时长覆盖 */
  elapsed?: string;
  /** 开始时间（毫秒时间戳）；运行中任务据此每秒递增实时时长 */
  startedAt?: number;
  /** 来源，例如「来自 Slack」 */
  source?: string;
  /** 使用的工具数量 */
  tools?: number;
  /** 最近步骤，展开后显示 */
  steps?: AgentInboxStep[];
  /** 驱动任务的模型名，例如「Opus 5.5」 */
  model?: string;
  /** 模型品牌图标节点，展开后与模型名一起显示 */
  modelIcon?: ReactNode;
  /** 任务失败待处理：指标行显示失败标记，可重试 */
  failed?: boolean;
}

export interface AgentInboxProps extends Omit<ComponentProps<"section">, "title"> {
  /** 任务列表 */
  tasks: AgentInboxTask[];
  /** 面板标题，默认「智能体收件箱」 */
  title?: string;
  /** 面包屑前缀，默认「Agents」 */
  crumb?: string;
  /** 受控视图 */
  view?: AgentInboxView;
  /** 非受控初始视图，默认 board */
  defaultView?: AgentInboxView;
  /** 视图切换时触发 */
  onViewChange?: (view: AgentInboxView) => void;
  /** 批准「需要你」的任务 */
  onApprove?: (id: string) => void;
  /** 拒绝「需要你」的任务 */
  onReject?: (id: string) => void;
  /** 重试任务 */
  onRetry?: (id: string) => void;
  /** 打开任务详情 */
  onOpen?: (id: string) => void;
}
