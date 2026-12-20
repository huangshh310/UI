import type { ComponentProps, ReactNode } from "react";

export type TokenBudgetSurface = "clean" | "classic";

export interface BudgetRun {
  id: string;
  tokens: number;
  model?: string;
  label?: string;
}

export interface BudgetModel {
  id: string;
  name: string;
  color?: string;
}

export interface TokenBudgetProps extends Omit<ComponentProps<"div">, "children"> {
  runs: readonly BudgetRun[];
  limit: number;
  models: readonly BudgetModel[];
  title?: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  formatTokens?: (n: number) => string;
  surface?: TokenBudgetSurface;
}
