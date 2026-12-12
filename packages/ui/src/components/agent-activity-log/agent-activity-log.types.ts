import type { ComponentProps, ReactNode } from "react";

export type AgentActivityAnswer = "approved" | "denied";

export interface AgentActivityAgent {
  id: string;
  name: string;
  color?: string;
  person?: boolean;
}

export interface AgentActivityEntry {
  id: string;
  kind: "read" | "edit" | "tool" | "message" | "test" | "ask" | "done" | "error";
  action: string;
  agent?: string;
  chip?: { label: string; icon?: ReactNode; href?: string };
  after?: ReactNode;
  quote?: ReactNode;
  badge?: ReactNode;
  status?: "running" | "done" | "failed";
  answer?: AgentActivityAnswer;
  at?: number | Date;
  group?: string;
  thread?: string;
  merges?: readonly string[];
}

export interface AgentActivityLogProps extends Omit<ComponentProps<"div">, "children"> {
  entries: readonly AgentActivityEntry[];
  agents?: readonly AgentActivityAgent[];
  task?: string;
  onAnswer?: (entry: AgentActivityEntry, answer: AgentActivityAnswer) => void;
  formatTime?: (at: Date) => string;
  empty?: ReactNode;
}
