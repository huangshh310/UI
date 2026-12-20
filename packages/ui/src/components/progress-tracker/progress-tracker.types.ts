/**
 * ProgressTracker 的类型定义：带进度条与描边动画勾选的引导式任务清单。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 单个清单步骤 */
export interface ProgressTrackerItem {
  /** 稳定标识 */
  id: string;
  /** 步骤标题 */
  label: string;
  /** 补充说明 */
  description?: ReactNode;
  /** 行尾灰色提示小字，如「2 min」 */
  hint?: string;
  /** 业务侧已完成；未提供 completed / defaultCompleted 且用户尚未勾选时据此推导完成态 */
  done?: boolean;
}

/** 组件数据模型：按展示顺序排列的步骤列表 */
export type ProgressTrackerData = readonly ProgressTrackerItem[];

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ProgressTrackerLabels extends DataStateLabels {
  /** 未提供 title 时的默认标题 */
  title: string;
  /** 全部完成时的庆祝徽章 */
  allDone: string;
  /** 右上角计数 */
  count: (done: number, total: number) => string;
  /** 进度条的可访问名称 */
  progress: (title: string) => string;
  /** 进度条的读屏读数 */
  progressValue: (done: number, total: number) => string;
}

export interface ProgressTrackerBaseProps
  extends Omit<ComponentProps<"article">, "title" | "onToggle" | "children">, DataStatusProps {
  /** 面板标题；省略时取 labels.title */
  title?: string;
  /** 标题下方的说明 */
  description?: string;
  /** 受控的已完成步骤 id 列表 */
  completed?: readonly string[];
  /** 非受控的初始已完成步骤 id 列表；省略时按 data[].done 推导 */
  defaultCompleted?: readonly string[];
  /** 已完成步骤变化时触发（勾选、取消勾选与自动推进） */
  onCompletedChange?: (completed: string[]) => void;
  /** 是否自动逐步完成，默认 false */
  autoPlay?: boolean;
  /** 自动推进间隔，默认 900ms，最小 200ms */
  intervalMs?: number;
  /** 覆盖组件内部文案 */
  labels?: Partial<ProgressTrackerLabels>;
  /** 点击步骤切换完成态时触发 */
  onToggle?: (id: string, done: boolean) => void;
  /** 全部步骤完成时触发一次；取消勾选后再次全部完成会再次触发 */
  onComplete?: () => void;
}

export type ProgressTrackerProps<TSource = ProgressTrackerData> = ProgressTrackerBaseProps &
  DataSourceProps<ProgressTrackerData, TSource>;
