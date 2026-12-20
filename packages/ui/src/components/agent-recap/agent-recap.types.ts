/**
 * AgentRecap 的类型定义：回放离线期间的智能体活动，按待处理、失败与已完成分栏。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type AgentRecapTime = Date | string | number;

/** 事件分类：待处理、失败、已完成 */
export type AgentRecapKind = "needs" | "failed" | "done";

/** 一条离线期间的智能体事件 */
export interface AgentRecapItem {
  id: string;
  /** 发生时间；落在 since ~ until 之外的事件不展示 */
  at: AgentRecapTime;
  kind: AgentRecapKind;
  title: string;
  detail?: string;
  logo?: ReactNode;
  /** 批量处理的数量 */
  count?: number;
  /** 主操作按钮文字，默认失败为「重试」、待处理为「处理」 */
  action?: string;
  /** 主操作成功后的标签，默认失败为「已修复」、待处理为「已处理」 */
  doneLabel?: string;
}

/** 主操作类型：primary 为处理 / 重试，review 为查看详情 */
export type AgentRecapAction = "primary" | "review";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentRecapLabels extends DataStateLabels {
  /** 分类名：统计、分栏标题共用 */
  kind: Record<AgentRecapKind, string>;
  /** 分栏为空时的提示 */
  laneEmpty: (kindLabel: string) => string;
  /** 「自 {时间} 起」的前缀与后缀 */
  sincePrefix: string;
  sinceSuffix: string;
  /** 离线时长 */
  duration: (hours: number, minutes: number) => string;
  /** 主操作默认文字 */
  retryItem: string;
  handle: string;
  review: string;
  reviewLoading: string;
  pending: string;
  undo: string;
  redo: string;
  /** 结果标签 */
  fixed: string;
  handled: string;
  completed: string;
  undone: string;
  redone: string;
  actionFailed: string;
  /** 按钮的无障碍名称与操作结果播报 */
  actionName: (action: string, title: string) => string;
}

export interface AgentRecapBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 标题，默认「你离开期间」 */
  title?: ReactNode;
  /** 离线开始时间 */
  since: AgentRecapTime;
  /** 离线结束时间，默认组件挂载时刻 */
  until?: AgentRecapTime;
  /** 每栏最多展示的卡片数，默认 3 */
  limit?: number;
  /** 回放动画时长（毫秒），0 关闭，默认 1800 */
  replay?: number;
  /** 默认时间与数字格式使用的地区，省略时使用运行环境地区 */
  locale?: string;
  /** 覆盖时间格式化 */
  formatDate?: (date: Date) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentRecapLabels>;
  /** 待处理与失败事件的主操作、待处理事件的查看；返回 Promise 时等待完成，失败时不改变卡片 */
  onAction?: (item: AgentRecapItem, action: AgentRecapAction) => void | Promise<unknown>;
  /** 撤销已处理或已完成的事件；未提供时不渲染撤销按钮 */
  onUndo?: (item: AgentRecapItem) => void | Promise<unknown>;
  /** 重做已撤销的完成事件；未提供时不渲染重做按钮 */
  onRedo?: (item: AgentRecapItem) => void | Promise<unknown>;
}

export type AgentRecapProps<TSource = AgentRecapItem[]> = AgentRecapBaseProps &
  DataSourceProps<AgentRecapItem[], TSource>;
