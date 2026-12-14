import type { ComponentProps, ReactNode } from "react";
export type DelegateMode = "manual" | "auto";
export interface DelegateAgent {
  id: string;
  name: string;
  model?: string;
  avatar?: ReactNode;
  current?: number;
  rate?: number;
}
export interface DelegateTask {
  id: string;
  title: string;
  estimate: number;
  tools?: readonly ReactNode[];
  agentId?: string | null;
}
export interface DelegateBoardProps extends Omit<ComponentProps<"div">, "children"> {
  agents: readonly DelegateAgent[];
  tasks: readonly DelegateTask[];
  now?: number;
  formatCost?: (amount: number) => string;
  onAssign?: (taskId: string, agentId: string | null) => void;
  mode?: DelegateMode;
  defaultMode?: DelegateMode;
  onModeChange?: (mode: DelegateMode) => void;
  suggestion?: { taskId: string; agentId: string } | null;
}
