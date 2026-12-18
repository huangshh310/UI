import type { ComponentProps, ReactNode } from "react";

export type ParallelAttemptStatus = "running" | "done" | "failed";

export type ParallelAttemptsSurface = "clean" | "classic";

export interface ParallelAttempt {
  id: string;
  name: string;
  approach?: string;
  model?: string;
  icon?: ReactNode;
  status: ParallelAttemptStatus;
  progress?: number;
  step?: string;
  score?: number;
  note?: string;
  took?: string;
  cost?: number;
}

export interface ParallelAttemptsProps extends Omit<ComponentProps<"div">, "children"> {
  attempts: readonly ParallelAttempt[];
  task?: string;
  title?: string;
  picked?: string | null;
  defaultPicked?: string | null;
  onPick?: (attempt: ParallelAttempt) => void;
  formatCost?: (amount: number) => string;
  surface?: ParallelAttemptsSurface;
}
