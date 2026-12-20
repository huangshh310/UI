/**
 * BlockedOnYou 的类型定义：数据模型、文案、事件与 Props。
 */
import type { ComponentProps } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export interface BlockedAgent {
  id: string;
  name: string;
  color?: string;
}

export interface BlockedSpan {
  id: string;
  /** 所属智能体的 id */
  agent: string;
  kind: "work" | "wait";
  title: string;
  start: number | Date;
  /** 省略表示仍在进行 */
  end?: number | Date;
  /** 等待段的问题全文 */
  ask?: string;
}

/** 组件数据模型：智能体泳道与它们的工作 / 等待时间段 */
export interface BlockedOnYouData {
  agents: readonly BlockedAgent[];
  spans: readonly BlockedSpan[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface BlockedOnYouLabels extends DataStateLabels {
  /** 默认标题 */
  title: string;
  pending: (count: number) => string;
  nonePending: string;
  totalWaited: (duration: string) => string;
  now: string;
  waitColumn: string;
  working: string;
  finished: string;
  waiting: string;
  answered: string;
  requestedAt: string;
  waitedSoFar: string;
  waitDuration: string;
  answeredAt: string;
  later: string;
  approve: string;
  /** 工作段的无障碍描述 */
  workBar: (agent: string, title: string, state: string) => string;
  /** 等待段按钮的无障碍名称 */
  waitBar: (agent: string, state: string, title: string, duration: string) => string;
}

export interface BlockedOnYouBaseProps
  extends Omit<ComponentProps<"article">, "children">, DataStatusProps {
  now?: number | Date;
  from?: number | Date;
  to?: number | Date;
  /** 覆盖刻度与详情中的时间格式 */
  formatTime?: (time: number) => string;
  /** 覆盖时长格式 */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<BlockedOnYouLabels>;
  /** 点击批准时返回原请求；未提供时详情只读，不渲染批准按钮 */
  onResolve?: (span: BlockedSpan) => void;
}

export type BlockedOnYouProps<TSource = BlockedOnYouData> = BlockedOnYouBaseProps &
  DataSourceProps<BlockedOnYouData, TSource>;
