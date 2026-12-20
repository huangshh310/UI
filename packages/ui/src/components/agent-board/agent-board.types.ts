import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type BoardTone = "orange" | "violet" | "blue" | "pink" | "green";

export type BoardRowKind = "agents" | "projects" | "outputs";

export interface BoardSelection {
  row: BoardRowKind;
  index: number;
}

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

export interface AgentBoardData {
  agents: readonly BoardAgent[];
  projects: readonly BoardProject[];
  outputs?: readonly BoardOutput[];
  updates: readonly BoardUpdate[];
}

export interface AgentBoardLabels extends DataStateLabels {
  defaultTitle: string;
  rows: Record<BoardRowKind, string>;
  working: string;
  idle: string;
  updateCount: (formattedCount: string) => string;
  outputCount: (formattedCount: string) => string;
  noUpdates: string;
  pendingReview: string;
  review: string;
  reviewAction: (projectName: string) => string;
  requestedConfirm: string;
  agentCardLabel: (name: string, statusText: string, countText: string) => string;
  projectCardLabel: (name: string, detail: string, pending: boolean) => string;
  outputCardLabel: (name: string, countText: string, ref?: string) => string;
  announcement: (agentName: string, projectName: string, text: string) => string;
}

export interface AgentBoardBaseProps
  extends Omit<ComponentProps<"section">, "children" | "title">, DataStatusProps {
  title?: ReactNode;
  selected?: BoardSelection | null;
  defaultSelected?: BoardSelection | null;
  onSelectedChange?: (selection: BoardSelection | null) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentBoardLabels>;
  onReview?: (project: BoardProject) => void;
}

export type AgentBoardProps<TSource = AgentBoardData> = AgentBoardBaseProps &
  DataSourceProps<AgentBoardData, TSource>;
