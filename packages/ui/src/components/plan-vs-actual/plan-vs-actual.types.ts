import type { ComponentProps, ReactNode } from "react";

export interface PlanStep {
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
  /** 截至当前的实际费用（美元）。 */
  cost?: number;
  /** 计划费用（美元）。 */
  planCost?: number;
}

export interface PlanVsActualProps extends Omit<ComponentProps<"section">, "children" | "title"> {
  /** 每个步骤排在其依赖的所有步骤之后。 */
  steps: readonly PlanStep[];
  /** 从任务起点算起的当前时间（毫秒）。 */
  now: number;
  title?: ReactNode;
  task?: string;
  surface?: "clean" | "classic";
  formatTime?: (ms: number) => string;
  formatCost?: (usd: number) => string;
}
