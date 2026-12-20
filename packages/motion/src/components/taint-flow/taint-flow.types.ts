import type { ComponentProps } from "react";

export type TaintFlowSurface = "clean" | "classic";
export type TaintParticipantKind = "person" | "agent" | "tool" | "source";

export interface TaintParticipant {
  id: string;
  name: string;
  kind?: TaintParticipantKind;
  untrusted?: boolean;
}

export interface TaintMessage {
  id: string;
  from: string;
  to: string;
  label: string;
  kind?: "call" | "reply";
  tainted?: boolean;
  blocked?: boolean | string;
  detail?: string;
}

export interface TaintFlowProps extends Omit<ComponentProps<"div">, "children"> {
  participants: readonly TaintParticipant[];
  messages: readonly TaintMessage[];
  running?: boolean;
  guard?: string;
  title?: string;
  surface?: TaintFlowSurface;
}
