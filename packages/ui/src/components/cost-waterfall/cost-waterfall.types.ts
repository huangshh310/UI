import type { ComponentProps, ReactNode } from "react";

export type CostMode = "cost" | "tokens";
export interface CostStep {
  id: string;
  name: string;
  kind: "llm" | "tool" | "agent";
  status: "running" | "done" | "failed";
  model?: string;
  detail?: string;
  icon?: ReactNode;
  tokensIn?: number;
  tokensOut?: number;
  cost?: number;
  duration?: number;
  input?: string;
  output?: string;
  error?: string;
  children?: CostStep[];
}
export interface CostWaterfallProps extends Omit<ComponentProps<"div">, "children"> {
  steps: CostStep[];
  task?: string;
  status?: CostStep["status"];
  mode?: CostMode;
  defaultMode?: CostMode;
  onModeChange?: (mode: CostMode) => void;
  collapsed?: string[];
  defaultCollapsed?: string[];
  onCollapsedChange?: (ids: string[]) => void;
  openId?: string | null;
  defaultOpenId?: string | null;
  onOpenChange?: (id: string | null, step?: CostStep) => void;
  maxHeight?: number;
  formatCost?: (amount: number) => string;
}
