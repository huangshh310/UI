import type { ComponentProps } from "react";

export type ThreatModelSurface = "clean" | "classic";
export type ThreatNodeKind = "person" | "agent" | "store" | "service";
export type ThreatDataKind = "pii" | "secret" | "internal" | "public";
export type ThreatRiskLevel = "high" | "medium";

export interface ThreatNode {
  id: string;
  name: string;
  detail?: string;
  kind: ThreatNodeKind;
  col: number;
  row: number;
  tags?: readonly string[];
}

export interface ThreatBoundary {
  id: string;
  label: string;
  nodes: readonly string[];
}

export interface ThreatRisk {
  level: ThreatRiskLevel;
  title: string;
  fix?: string;
}

export interface ThreatFlow {
  id: string;
  from: string;
  to: string;
  label: string;
  data?: ThreatDataKind;
  encrypted?: boolean;
  redacted?: boolean;
  risk?: ThreatRisk;
}

export interface ThreatModelProps extends Omit<ComponentProps<"div">, "children"> {
  name: string;
  nodes: readonly ThreatNode[];
  boundaries: readonly ThreatBoundary[];
  flows: readonly ThreatFlow[];
  trace?: readonly string[];
  pace?: number;
  onResolve?: (flowId: string) => void;
  surface?: ThreatModelSurface;
}
