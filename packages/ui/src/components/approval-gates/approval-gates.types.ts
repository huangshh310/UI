import type { ReactNode } from "react";

export type GateKind = "tool" | "file" | "agent" | "message";
export type GateStatus = "open" | "approved" | "edited" | "rejected";
export type GateDecision = "approved" | "edited" | "rejected";

export interface GateLine {
  type: "del" | "add" | "ctx";
  text: string;
}
export interface GateDiff {
  file: string;
  lines: readonly GateLine[];
}
export interface GateFile {
  name: string;
  meta?: string;
}

export interface ApprovalGate {
  id: string;
  agent: string;
  avatar?: ReactNode;
  kind: GateKind;
  action: string;
  reason: string;
  status: GateStatus;
  at?: string;
  input?: string;
  diff?: readonly GateDiff[];
  files?: readonly GateFile[];
  context?: readonly string[];
  holds?: readonly string[];
  note?: string;
}

export interface ApprovalGatesProps {
  gates: readonly ApprovalGate[];
  task?: string;
  live?: boolean;
  title?: string;
  onDecide?: (id: string, decision: GateDecision, value?: string) => void;
  className?: string;
}
