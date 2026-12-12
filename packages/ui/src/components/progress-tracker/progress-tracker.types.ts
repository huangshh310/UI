/**
 * ProgressTracker 的类型定义：带进度条与描边动画勾选的引导式任务清单。
 */
import type { ComponentProps, ReactNode } from "react";

/** 单个清单步骤 */
export interface ProgressTrackerStep {
  /** 稳定标识 */
  id: string;
  /** 步骤标题 */
  label: string;
  /** 补充说明 */
  description?: ReactNode;
  /** 行尾灰色提示小字，如「2 min」 */
  hint?: string;
  /** 初始是否已完成 */
  done?: boolean;
}

export interface ProgressTrackerProps extends Omit<
  ComponentProps<"section">,
  "title" | "onToggle"
> {
  /** 步骤清单 */
  steps: ProgressTrackerStep[];
  /** 面板标题，默认「上手进度」 */
  title?: string;
  /** 标题下方的说明 */
  description?: string;
  /** 是否自动逐步完成，默认 false */
  autoPlay?: boolean;
  /** 自动推进间隔，默认 900ms */
  intervalMs?: number;
  /** 点击步骤切换完成态时触发 */
  onToggle?: (id: string, done: boolean) => void;
  /** 全部步骤完成时触发一次 */
  onComplete?: () => void;
}
