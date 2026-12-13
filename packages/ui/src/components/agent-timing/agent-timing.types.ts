import type { ComponentProps } from "react";

export interface TimingParticipant {
  id: string;
  name: string;
  kind?: "person" | "agent";
  color?: string;
}
export interface TimingSegment {
  id?: string;
  who: string;
  state: "thinking" | "tool" | "waiting";
  start: number;
  end?: number;
  label?: string;
}
export interface TimingHandoff {
  id?: string;
  from: string;
  to: string;
  at: number;
  label?: string;
}
export interface AgentTimingProps extends Omit<ComponentProps<"div">, "children"> {
  participants: readonly TimingParticipant[];
  segments: readonly TimingSegment[];
  handoffs?: readonly TimingHandoff[];
  now?: number;
  duration?: number;
}
