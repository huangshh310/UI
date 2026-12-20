/**
 * PlanVsActual 的类型定义：步骤数据模型、文案与公开 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 单个步骤：计划耗时与实际起止时间，时间均以毫秒计 */
export interface PlanVsActualItem {
  id: string;
  title: string;
  /** 计划耗时（毫秒）。 */
  plan: number;
  /** 前置步骤的 ID，未指定时可从零时刻开始。 */
  deps?: readonly string[];
  /** 实际开始、结束时间均相对于任务起点，单位为毫秒。 */
  start?: number;
  end?: number;
  icon?: ReactNode;
  /** 截至当前的实际费用。 */
  cost?: number;
  /** 计划费用。 */
  planCost?: number;
}

/** 组件数据模型：按依赖顺序排列的步骤列表 */
export type PlanVsActualData = readonly PlanVsActualItem[];

/** 组件内部生成的全部文案；含变量的文案为函数，入参均为已格式化的字符串 */
export interface PlanVsActualLabels extends DataStateLabels {
  /** 未提供 title 时的默认标题 */
  title: string;
  /** 时间轴左上角的列名 */
  steps: string;
  /** 步骤列表的可访问名称 */
  stepList: string;
  /** 汇总区的时间前缀 */
  time: string;
  /** 汇总区的费用前缀 */
  cost: string;
  /** 预算金额 */
  budget: (cost: string) => string;
  onSchedule: string;
  behind: (difference: string) => string;
  ahead: (difference: string) => string;
  planned: (time: string) => string;
  expected: (time: string) => string;
  actual: (time: string) => string;
  legendPlan: string;
  legendActual: string;
  legendOver: string;
  /** 以下为步骤行的读屏描述片段 */
  stepPlan: (time: string) => string;
  stepWaiting: (time: string) => string;
  stepRunning: (elapsed: string) => string;
  stepDone: (elapsed: string) => string;
  stepOver: (difference: string) => string;
  stepAhead: (difference: string) => string;
  stepCost: (cost: string) => string;
  dependsOn: (titles: readonly string[]) => string;
  followedBy: (titles: readonly string[]) => string;
  /** 读屏描述片段之间的分隔符 */
  separator: string;
}

export interface PlanVsActualBaseProps
  extends Omit<ComponentProps<"section">, "children" | "title">, DataStatusProps {
  /** 从任务起点算起的当前时间（毫秒）。 */
  now: number;
  /** 图表标题；省略时取 labels.title */
  title?: ReactNode;
  /** 标题旁的任务名称，窄屏时隐藏 */
  task?: string;
  surface?: "clean" | "classic";
  /** 覆盖时间格式（刻度、耗时、完成时刻） */
  formatTime?: (ms: number) => string;
  /** 覆盖费用格式（汇总与步骤） */
  formatCost?: (cost: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<PlanVsActualLabels>;
}

export type PlanVsActualProps<TSource = PlanVsActualData> = PlanVsActualBaseProps &
  DataSourceProps<PlanVsActualData, TSource>;
