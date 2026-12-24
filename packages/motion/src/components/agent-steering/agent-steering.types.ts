import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type AgentSteeringRunState = "running" | "paused" | "done";

export interface SteerNote {
  id: string;
  text: string;
  picked?: "next" | "now";
}

export interface SteerStep {
  id: string;
  title: string;
  status?: "done" | "active" | "pending";
  duration?: number | string;
  startedAt?: number | Date;
  notes?: readonly SteerNote[];
  dimmed?: boolean;
}

export interface AgentSteeringData {
  steps: readonly SteerStep[];
  queue?: readonly SteerNote[];
  runState?: AgentSteeringRunState;
  startedAt?: number | Date;
  agent?: string;
}

export interface AgentSteeringLabels extends DataStateLabels {
  defaultTitle: string;
  defaultAgent: string;
  defaultPlaceholder: string;
  running: string;
  paused: string;
  done: string;
  stepProgress: (current: number, total: number) => string;
  stepTotal: (total: number) => string;
  pause: string;
  resume: string;
  planList: string;
  pickedNow: string;
  pickedNext: string;
  queueTitle: string;
  queueDoneTitle: string;
  interrupt: string;
  interruptItem: (text: string) => string;
  removeItem: (text: string) => string;
  inputLabel: string;
  submitQueue: string;
  submitInterrupt: string;
  hintQueue: string;
  hintInterrupt: string;
  hintEnterKey: string;
  hintModifierKey: string;
  announcePicked: (agent: string, detail: string) => string;
  announceInterrupt: (text: string) => string;
  announceQueue: (text: string) => string;
}

export interface AgentSteeringBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children" | "onPause">, DataStatusProps {
  title?: ReactNode;
  agent?: string;
  runState?: AgentSteeringRunState;
  startedAt?: number | Date;
  onQueue?: (text: string) => void;
  onInterrupt?: (text: string, queuedId?: string) => void;
  onRemove?: (id: string) => void;
  onPause?: () => void;
  onResume?: () => void;
  draft?: string;
  defaultDraft?: string;
  onDraftChange?: (text: string) => void;
  placeholder?: string;
  formatValue?: (ms: number, detail: boolean) => string;
  labels?: Partial<AgentSteeringLabels>;
}

export type AgentSteeringProps<TSource = AgentSteeringData> = AgentSteeringBaseProps &
  DataSourceProps<AgentSteeringData, TSource>;
