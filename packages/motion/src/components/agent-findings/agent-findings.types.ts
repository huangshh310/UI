import type { ComponentProps, ReactNode } from "react";

export interface FindingAgent {
  id: string;
  name: string;
  model?: string;
  avatar?: ReactNode;
  step?: string;
  done: number;
  total: number;
  status?: "running" | "done" | "failed" | "paused";
}

export interface Finding {
  id: string;
  agentId: string;
  title: string;
  severity: "critical" | "warning" | "note";
  location?: string;
  at: number;
}

export interface AgentFindingsProps extends Omit<ComponentProps<"div">, "children"> {
  agents: readonly FindingAgent[];
  findings: readonly Finding[];
  rows?: number;
  now?: number;
  onOpen?: (finding: Finding) => void;
}
