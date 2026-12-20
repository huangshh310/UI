import type { ComponentProps, ReactNode } from "react";

export type RunTransitStatus = "running" | "paused" | "done" | "failed";
export type RunTransitSurface = "clean" | "classic";

export interface RunTransitEndpoint {
  code: string;
  label?: string;
}

export interface RunTransitAgent {
  id: string;
  name: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface RunTransitLabels {
  /** 未传 title 时的默认标题 */
  title: string;
  /** 右上角动作按钮文字 */
  action: string;
  /** 状态胶囊前缀 */
  eta: string;
  done: string;
  failed: string;
  paused: string;
  /** 进度条无障碍名称中的路线描述 */
  route: (agent: string, from: string, to: string) => string;
  /** 进度条无障碍名称：按状态生成 */
  runningAria: (route: string, pct: number, eta: string) => string;
  doneAria: (route: string, took: string) => string;
  failedAria: (route: string, pct: number) => string;
  pausedAria: (route: string, pct: number) => string;
}

export interface RunTransitProps extends Omit<ComponentProps<"div">, "children" | "title"> {
  from: RunTransitEndpoint;
  to: RunTransitEndpoint;
  /** 任务进度 0~1，越界与 NaN 自动钳制 */
  progress: number;
  /** 运行中剩余毫秒数 */
  eta?: number;
  /** 完成后总耗时毫秒数 */
  took?: number;
  status?: RunTransitStatus;
  agent: RunTransitAgent;
  /** 顶栏标题，默认 labels.title */
  title?: ReactNode;
  icon?: ReactNode;
  /** 提供时右上角渲染动作按钮 */
  onAction?: () => void;
  surface?: RunTransitSurface;
  /** 覆盖时长格式化（毫秒），默认 "10M 06S" / "1H 05M" */
  formatDuration?: (ms: number | undefined) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<RunTransitLabels>;
}
