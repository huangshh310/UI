import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type OverlapSeverity = "high" | "medium" | "low";

export interface OverlapPerson {
  id: string;
  name: string;
  note?: string;
}

export interface OverlapSide {
  personId: string;
  agentName: string;
  harness?: string;
}

export interface OverlapConflict {
  id: string;
  label: string;
  title: string;
  severity: OverlapSeverity;
  sides: readonly OverlapSide[];
}

export interface OverlapHarness {
  name?: string;
  logo?: ReactNode;
}

export interface AgentOverlapMapData {
  people: readonly OverlapPerson[];
  conflicts: readonly OverlapConflict[];
  harnesses?: Readonly<Record<string, OverlapHarness>>;
}

export interface AgentOverlapMapLabels extends DataStateLabels {
  defaultTitle: string;
  severityHigh: string;
  severityMedium: string;
  severityLow: string;
  noConflicts: string;
  inSyncSummary: (names: string) => string;
  agentConflictsSr: (personName: string, count: number) => string;
  conflictSr: (severity: string, title: string) => string;
}

export interface AgentOverlapMapBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  selectedConflictId?: string | null;
  defaultSelectedConflictId?: string | null;
  selectedPersonId?: string | null;
  defaultSelectedPersonId?: string | null;
  highlightedConflictId?: string | null;
  defaultHighlightedConflictId?: string | null;
  onSelectConflict?: (id: string | null) => void;
  onSelectPerson?: (id: string | null) => void;
  onHighlightConflict?: (id: string | null) => void;
  height?: number;
  title?: ReactNode;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentOverlapMapLabels>;
}

export type AgentOverlapMapProps<TSource = AgentOverlapMapData> = AgentOverlapMapBaseProps &
  DataSourceProps<AgentOverlapMapData, TSource>;
