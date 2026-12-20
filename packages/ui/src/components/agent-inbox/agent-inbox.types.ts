/**
 * AgentInbox 的类型定义：按「需要你 / 运行中 / 已完成」分栏的智能体任务收件箱。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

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

/** 业务动作回调：返回 Promise 时等待其完成后再显示确认徽标，失败时不显示 */
export type AgentInboxTaskAction = (id: string) => void | Promise<void>;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentInboxLabels extends DataStateLabels {
  /** 视图切换组的无障碍名称 */
  viewGroup: string;
  /** 视图名称 */
  view: Record<AgentInboxView, string>;
  /** 分栏名与列表视图的状态徽章 */
  status: Record<AgentInboxStatus, string>;
  /** 分栏没有任务时的提示 */
  columnEmpty: string;
  /** 失败标记 */
  failed: string;
  approve: string;
  reject: string;
  retry: string;
  open: string;
}

export interface AgentInboxBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 面板标题，默认「智能体收件箱」 */
  title?: ReactNode;
  /** 面包屑前缀，默认「Agents」 */
  crumb?: ReactNode;
  /** 受控视图 */
  view?: AgentInboxView;
  /** 非受控初始视图，默认 board */
  defaultView?: AgentInboxView;
  /** 视图切换时触发 */
  onViewChange?: (view: AgentInboxView) => void;
  /** 受控的已展开任务 id */
  expanded?: string[];
  /** 非受控的初始展开任务 id */
  defaultExpanded?: string[];
  /** 展开或收起任务卡时触发 */
  onExpandedChange?: (expanded: string[]) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentInboxLabels>;
  /** 覆盖运行中任务实时时长（秒）的格式化，默认 `1m 05s` */
  formatElapsed?: (seconds: number) => string;
  /** 批准「需要你」的任务；未提供时不渲染批准按钮。任务状态迁移由使用者更新 data 完成 */
  onApprove?: AgentInboxTaskAction;
  /** 拒绝「需要你」的任务；未提供时不渲染拒绝按钮 */
  onReject?: AgentInboxTaskAction;
  /** 重试失败或运行中的任务；未提供时不渲染重试按钮 */
  onRetryTask?: AgentInboxTaskAction;
  /** 打开任务详情；未提供时不渲染打开按钮 */
  onOpen?: (id: string) => void;
}

export type AgentInboxProps<TSource = AgentInboxTask[]> = AgentInboxBaseProps &
  DataSourceProps<AgentInboxTask[], TSource>;
