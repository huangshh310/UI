import type { ComponentProps, ReactNode } from "react";

export interface CriticalLane {
  id: string;
  name: string;
  model?: string;
  logo?: ReactNode;
  color?: string;
  person?: boolean;
}

export interface CriticalSpan {
  id: string;
  name: string;
  lane: string;
  kind: "llm" | "tool" | "agent";
  duration: number;
  start?: number;
  deps?: readonly string[];
  logo?: ReactNode;
  detail?: ReactNode;
  failed?: boolean;
}

export interface CriticalWhatIf {
  durations: Record<string, number>;
  lanes: Record<string, string>;
  end: number;
  baseEnd: number;
  critical: string[];
}

export interface CriticalPathProps extends Omit<ComponentProps<"div">, "onChange" | "children"> {
  lanes: readonly CriticalLane[];
  spans: readonly CriticalSpan[];
  step?: number;
  hint?: ReactNode;
  onChange?: (whatIf: CriticalWhatIf) => void;
  formatDuration?: (ms: number) => string;
}
