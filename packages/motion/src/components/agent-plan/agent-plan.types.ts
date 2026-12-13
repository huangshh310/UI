import type { ComponentProps } from "react";

export type PlanStepStatus = "pending" | "running" | "done" | "failed";
export type AgentPlanStatus = "draft" | "running" | "done";

export interface PlanStep {
  id: string;
  title: string;
  detail?: string;
  tool?: string;
  status?: PlanStepStatus;
  duration?: string;
  error?: string;
}

export interface AgentPlanProps extends Omit<ComponentProps<"section">, "onChange" | "title"> {
  steps?: readonly PlanStep[];
  defaultSteps?: readonly PlanStep[];
  status?: AgentPlanStatus;
  onChange?: (steps: PlanStep[]) => void;
  onRun?: (steps: PlanStep[]) => void;
  onCancel?: () => void;
  onRetry?: (stepId: string) => void;
  title?: string;
  estimate?: string;
}
