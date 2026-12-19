import type { ComponentProps, ReactNode } from "react";

export type CauseStatus = "open" | "checking" | "ruled-out" | "confirmed";
export type CauseGate = "or" | "and";
export type RootCauseSurface = "clean" | "classic";
export type RootCauseAction = "fix" | "retry";

export interface CauseEvidence {
  kind: string;
  source?: string;
  content: string;
}

export interface CauseNode {
  id: string;
  title: string;
  icon?: ReactNode;
  files?: readonly string[];
  gate?: CauseGate;
  status?: CauseStatus;
  verdict?: string;
  evidence?: CauseEvidence;
  at?: number;
  children?: readonly CauseNode[];
}

export interface FailureRoot extends CauseNode {
  detail?: string;
}

export interface RootCauseTreeProps extends Omit<ComponentProps<"div">, "children"> {
  failure: FailureRoot;
  title?: string;
  surface?: RootCauseSurface;
  formatTime?: (ms: number) => string;
  onAction?: (cause: CauseNode, action: RootCauseAction) => void;
}
