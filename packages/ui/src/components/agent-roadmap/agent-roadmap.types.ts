/**
 * AgentRoadmap 的类型定义：按日或周展示智能体任务排期、进度、里程碑和前置依赖。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type AgentRoadmapHealth = "on-track" | "at-risk" | "off-track" | "waiting" | "done";

/** 一条排期泳道 */
export interface AgentRoadmapItem {
  id: string;
  name: string;
  agent: { id: string; name: string; color?: string };
  /** 开始日期（YYYY-MM-DD） */
  start: string;
  /** 目标日期 */
  target: string;
  /** 预计或实际完成日期 */
  projected?: string;
  /** 进度 0~1 */
  progress: number;
  progressLabel?: string;
  /** 每周进度快照，用于详情中的进度曲线 */
  history?: readonly number[];
  /** 健康度；省略时按进度、待办与延期推导 */
  health?: AgentRoadmapHealth;
  /** 当前状态说明 */
  status?: string;
  working?: boolean;
  /** 待办：提供 onAction 时渲染操作按钮 */
  needs?: { text: string; action: string };
  /** 前置泳道 id */
  after?: string | readonly string[];
  milestones?: readonly { date: string; label: string }[];
  icon?: ReactNode;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentRoadmapLabels extends DataStateLabels {
  /** 标题栏的延期与待处理统计 */
  lateCount: (count: number) => string;
  waitingCount: (count: number) => string;
  /** 健康度徽章 */
  health: Record<AgentRoadmapHealth, string>;
  /** 详情中百分比后的「已完成」 */
  completed: string;
  /** 泳道无障碍名称里的完成度 */
  completedPercent: (percent: string) => string;
  /** 泳道无障碍名称里的目标日期 */
  targetOn: (date: string) => string;
  /** 延期时长 */
  delay: (days: number) => string;
  /** 延期描述 */
  lateBy: (delay: string) => string;
  current: string;
  targetDate: string;
  projectedDone: string;
  actualDone: string;
  /** 时间轴的月份标签；跨年的 1 月 showYear 为 true */
  month: (year: number, month: number, showYear: boolean) => string;
}

export interface AgentRoadmapBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 标题，默认「路线图」；传 null 隐藏标题栏 */
  title?: ReactNode;
  /** 时间轴起止日期；省略时按数据前后各留 7 天 */
  from?: string;
  to?: string;
  /** 今天的日期，默认本地今天 */
  today?: string;
  /** 覆盖日期格式化，默认「5月15日」 */
  formatDate?: (date: Date) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentRoadmapLabels>;
  /** 点击待办操作按钮；未提供时不渲染按钮 */
  onAction?: (lane: AgentRoadmapItem) => void;
  /** 打开泳道详情 */
  onOpen?: (lane: AgentRoadmapItem) => void;
}

export type AgentRoadmapProps<TSource = AgentRoadmapItem[]> = AgentRoadmapBaseProps &
  DataSourceProps<AgentRoadmapItem[], TSource>;
