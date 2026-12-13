import type { ComponentProps, ReactNode } from "react";
export interface AgentIssue {
  id: string;
  title: string;
  text?: string;
  icon?: ReactNode;
  color?: string;
  time?: string;
  ref?: { kind: "pr" | "merged" | "branch"; label: string };
  priority?: "urgent" | "high" | "medium" | "low";
  users?: number;
  diff?: { add: number; del: number };
  owner?: { id: string; name: string; color?: string; working?: boolean };
}
export interface AgentIssueStackProps extends Omit<
  ComponentProps<"section">,
  "children" | "onChange"
> {
  issues: readonly AgentIssue[];
  variant?: "stack" | "cycle";
  autoPlay?: boolean;
  interval?: number;
  label?: string;
  onChange?: (issue: AgentIssue, index: number) => void;
}
