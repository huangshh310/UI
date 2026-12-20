/**
 * ParallelAttempts 的类型定义：同一任务的多路并行尝试与评分优胜面板。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type ParallelAttemptStatus = "running" | "done" | "failed";

export type ParallelAttemptsSurface = "clean" | "classic";

/** 单条并行尝试 */
export interface ParallelAttemptsItem {
  id: string;
  name: string;
  approach?: string;
  model?: string;
  icon?: ReactNode;
  status: ParallelAttemptStatus;
  /** 进度 0~1；省略时按状态推导 */
  progress?: number;
  /** 运行中的当前步骤 */
  step?: string;
  score?: number;
  /** 结束后的结论说明 */
  note?: string;
  /** 耗时文案 */
  took?: string;
  cost?: number;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ParallelAttemptsLabels extends DataStateLabels {
  /** 未传 title 时的默认标题 */
  title: (count: number) => string;
  /** 汇总「N / M 已完成」中的后缀 */
  finished: string;
  /** 最优徽标 */
  best: string;
  /** 失败状态 */
  failed: string;
  /** 运行中且未提供 step 时的占位 */
  running: string;
  /** 已采用按钮文字 */
  picked: string;
  /** 采用按钮文字 */
  pick: string;
  /** 已采用按钮的无障碍名称 */
  pickedAria: (name: string, score?: number) => string;
  /** 采用按钮的无障碍名称 */
  pickAria: (name: string, score?: number) => string;
}

export interface ParallelAttemptsBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 头部的任务摘要 */
  task?: string;
  /** 面板标题；省略时使用 labels.title(条数) */
  title?: ReactNode;
  /** 受控的采用方案 id */
  picked?: string | null;
  /** 非受控的初始采用方案 id；省略时自动采用最高分已完成方案 */
  defaultPicked?: string | null;
  /** 切换采用方案时触发 */
  onPick?: (attempt: ParallelAttemptsItem) => void;
  /** 覆盖费用格式化 */
  formatCost?: (amount: number) => string;
  surface?: ParallelAttemptsSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<ParallelAttemptsLabels>;
}

export type ParallelAttemptsProps<TSource = readonly ParallelAttemptsItem[]> =
  ParallelAttemptsBaseProps & DataSourceProps<readonly ParallelAttemptsItem[], TSource>;
