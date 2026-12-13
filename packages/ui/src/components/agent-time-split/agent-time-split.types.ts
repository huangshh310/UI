import type { ComponentProps, ReactNode } from "react";

export interface TimeSlice {
  id: string;
  label: string;
  ms: number;
  color?: string;
}

export interface AgentTimeSplitProps extends Omit<ComponentProps<"div">, "children"> {
  slices: readonly TimeSlice[];
  live?: boolean;
  ticks?: number;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  formatDuration?: (ms: number) => string;
}
