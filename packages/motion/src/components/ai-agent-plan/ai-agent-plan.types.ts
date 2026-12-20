import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type AiPlanStepStatus = "completed" | "running" | "pending" | "failed" | "skipped";
export type AiAgentPlanVariant = "card" | "timeline" | "compact";

export interface AiPlanStep {
  id: string;
  title: string;
  detail?: string;
  tool?: string;
  duration?: string | number;
  status: AiPlanStepStatus;
}

export type AiAgentPlanData = readonly AiPlanStep[];

export interface AiAgentPlanLabels extends DataStateLabels {
  defaultTitle: string;
  progressSummary: (done: number, total: number, pct: number) => string;
  progressAriaLabel: string;
  footerRunning: string;
  footerFinished: string;
  advance: string;
  reset: string;
  refresh: string;
}

export interface AiAgentPlanBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  variant?: AiAgentPlanVariant;
  selectedStepId?: string;
  defaultSelectedStepId?: string;
  onSelectedStepIdChange?: (id: string) => void;
  onStepSelect?: (step: AiPlanStep) => void;
  onStepAdvance?: (completedCount: number, totalCount: number) => void;
  onReset?: () => void;
  onRefresh?: () => void;
  formatValue?: (ms: number) => string;
  labels?: Partial<AiAgentPlanLabels>;
}

export type AiAgentPlanProps<TSource = AiAgentPlanData> = AiAgentPlanBaseProps &
  DataSourceProps<AiAgentPlanData, TSource>;
