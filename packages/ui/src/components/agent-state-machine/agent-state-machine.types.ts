import type { ComponentProps, ReactNode } from "react";

export interface MachineState {
  id: string;
  label: string;
  kind?: "normal" | "waiting" | "error" | "final";
  description?: string;
  color?: string;
  tools?: readonly { name: string; logo?: ReactNode }[];
  time?: number;
  visits?: number;
  col?: number;
  row?: number;
}
export interface MachineTransition {
  id?: string;
  from: string;
  to: string;
  label: string;
  count?: number;
  detail?: string;
}
export interface AgentStateMachineProps extends Omit<
  ComponentProps<"div">,
  "children" | "onSelect"
> {
  states: readonly MachineState[];
  transitions: readonly MachineTransition[];
  current?: string;
  agent?: { id?: string; name: string; model?: string; logo?: ReactNode };
  onApprove?: (state: MachineState) => void;
  onReject?: (state: MachineState) => void;
  onSelect?: (value: { state: MachineState } | { transition: MachineTransition } | null) => void;
  formatTime?: (ms: number) => string;
}
