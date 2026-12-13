import type { ComponentProps } from "react";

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
}
export interface AgentSteeringProps extends Omit<
  ComponentProps<"div">,
  "title" | "children" | "onPause"
> {
  title: string;
  agent?: string;
  steps: readonly SteerStep[];
  queue?: readonly SteerNote[];
  startedAt?: number | Date;
  status?: "running" | "paused" | "done";
  onQueue?: (text: string) => void;
  onInterrupt?: (text: string, queuedId?: string) => void;
  onRemove?: (id: string) => void;
  onPause?: () => void;
  onResume?: () => void;
  draft?: string;
  onDraftChange?: (text: string) => void;
  placeholder?: string;
}
