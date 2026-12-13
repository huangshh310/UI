import type { ComponentProps, ReactNode } from "react";

export type OrgNodeKind = "person" | "agent";
export type OrgAgentStatus = "working" | "waiting" | "idle";

export interface OrgTool {
  name: string;
  logo?: ReactNode;
}

export interface OrgNode {
  id: string;
  kind: OrgNodeKind;
  name: string;
  parent?: string;
  role?: string;
  avatar?: string;
  model?: string;
  logo?: ReactNode;
  tools?: OrgTool[];
  status?: OrgAgentStatus;
  task?: string;
  color?: string;
}

export interface OrgEscalation {
  id: string;
  from: string;
  to?: string;
  label?: string;
}

export interface AgentOrgChartProps extends Omit<ComponentProps<"section">, "title"> {
  nodes: OrgNode[];
  escalations?: OrgEscalation[];
  onApprove?: (escalation: OrgEscalation) => void;
  onReply?: (escalation: OrgEscalation) => void;
  title?: string;
}
