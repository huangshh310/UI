import type { ComponentPropsWithoutRef } from "react";

export type RepoMapSurface = "clean" | "classic";
export type RepoMapAgentAction = "edit" | "read";
export type RepoMapWeightMode = "lines" | "churn" | "tokens";
export type RepoMapStatusFilter = "all" | "changed" | "active" | "conflict";

export interface RepoFileEdit {
  agent: string;
  added?: number;
  removed?: number;
  timestamp?: string;
}

export interface RepoFile {
  path: string;
  lines: number;
  tokens?: number;
  edits?: readonly RepoFileEdit[];
}

export interface RepoAgent {
  id: string;
  name: string;
  color?: string;
  file?: string;
  action?: RepoMapAgentAction;
  task?: string;
}

export interface RepoMapProps extends Omit<ComponentPropsWithoutRef<"section">, "title"> {
  files: readonly RepoFile[];
  agents?: readonly RepoAgent[];
  title?: string;
  branch?: string;
  depth?: number;
  surface?: RepoMapSurface;
  selectedAgent?: string | null;
  onSelectedAgentChange?: (agentId: string | null) => void;
  onSelectFile?: (file: RepoFile) => void;
  searchable?: boolean;
  filterable?: boolean;
  weightModes?: readonly RepoMapWeightMode[];
  defaultWeightMode?: RepoMapWeightMode;
  depthOptions?: readonly number[];
  drillable?: boolean;
  inspectable?: boolean;
}
