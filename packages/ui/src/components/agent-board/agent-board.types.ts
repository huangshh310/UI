import type { ComponentProps, ReactNode } from "react";

export type BoardTone = "orange" | "violet" | "blue" | "pink" | "green";
export interface BoardAgent {
  id: string;
  name: string;
  logo?: ReactNode;
  tone?: BoardTone;
  status?: "working" | "idle";
}
export interface BoardProject {
  id: string;
  name: string;
  source?: { name: string; logo?: ReactNode };
  needs?: { agent?: string; text: string };
}
export interface BoardOutput {
  id: string;
  name: string;
  icon?: ReactNode;
}
export interface BoardUpdate {
  id: string;
  agent: string;
  project: string;
  text: string;
  output?: string;
  ref?: string;
}
export interface AgentBoardProps extends Omit<ComponentProps<"section">, "children"> {
  agents: readonly BoardAgent[];
  projects: readonly BoardProject[];
  outputs?: readonly BoardOutput[];
  updates: readonly BoardUpdate[];
  onReview?: (project: BoardProject) => void;
}
