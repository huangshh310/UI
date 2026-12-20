import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type AgentActivityAnswer = "approved" | "denied";

export type AgentActivityKind =
  "read" | "edit" | "tool" | "message" | "test" | "ask" | "done" | "error";

export interface AgentActivityAgent {
  id: string;
  name: string;
  color?: string;
  person?: boolean;
}

export interface AgentActivityEntry {
  id: string;
  kind: AgentActivityKind;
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

export interface AgentActivityLogData {
  entries: readonly AgentActivityEntry[];
  agents?: readonly AgentActivityAgent[];
}

export interface AgentActivityLogLabels extends DataStateLabels {
  defaultTitle: string;
  running: string;
  recordCount: (count: number) => string;
  kinds: Record<AgentActivityKind, string>;
  approve: string;
  deny: string;
  approved: string;
  denied: string;
  waitingAnswer: string;
  failed: string;
  failedPrefix: string;
  runningPrefix: string;
}

export interface AgentActivityLogBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  title?: ReactNode;
  task?: ReactNode;
  onAnswer?: (entry: AgentActivityEntry, answer: AgentActivityAnswer) => void;
  formatDate?: (at: Date) => string;
  labels?: Partial<AgentActivityLogLabels>;
}

export type AgentActivityLogProps<TSource = AgentActivityLogData> = AgentActivityLogBaseProps &
  DataSourceProps<AgentActivityLogData, TSource>;
