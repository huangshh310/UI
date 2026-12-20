import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export interface LedgerEntry {
  id: string;
  action: string;
  target?: string;
  system: string;
  icon?: ReactNode;
  at: number;
  change?: readonly [before: string, after: string];
  detail?: string;
  reversible?: boolean;
  dependsOn?: readonly string[];
}

export type AgentLedgerItem = LedgerEntry;

export type AgentLedgerData = readonly LedgerEntry[];

export interface AgentLedgerLabels extends DataStateLabels {
  title: string;
  listLabel: string;
  totalCount: (count: number) => string;
  undoneCount: (count: number) => string;
  changedTo: string;
  undo: string;
  redo: string;
  undoLabel: (name: string, dependentCount: number) => string;
  redoLabel: (name: string) => string;
  badgeUndone: string;
  badgeIrreversible: string;
  badgeCascadeUndo: string;
  justNow: string;
  secondsAgo: (seconds: number) => string;
  minutesAgo: (minutes: number) => string;
  hoursAgo: (hours: number) => string;
  daysAgo: (days: number) => string;
}

export interface AgentLedgerBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  agent?: ReactNode;
  now?: number;
  undone?: readonly string[];
  defaultUndone?: readonly string[];
  onUndoneChange?: (ids: string[]) => void;
  onUndo?: (ids: string[]) => void;
  onRedo?: (ids: string[]) => void;
  pointAt?: string | null;
  defaultPointAt?: string | null;
  onPointAtChange?: (id: string | null) => void;
  formatDate?: (at: number, now: number) => string;
  title?: ReactNode;
  labels?: Partial<AgentLedgerLabels>;
}

export type AgentLedgerProps<TSource = AgentLedgerData> = AgentLedgerBaseProps &
  DataSourceProps<AgentLedgerData, TSource>;
