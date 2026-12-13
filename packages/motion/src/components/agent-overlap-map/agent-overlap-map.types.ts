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

export interface AgentOverlapMapProps extends Omit<ComponentProps<"section">, "title"> {
  people: readonly OverlapPerson[];
  conflicts: readonly OverlapConflict[];
  harnesses?: Readonly<Record<string, OverlapHarness>>;
  selectedConflictId?: string | null;
  selectedPersonId?: string | null;
  highlightedConflictId?: string | null;
  onSelectConflict?: (id: string | null) => void;
  onSelectPerson?: (id: string | null) => void;
  onHighlightConflict?: (id: string | null) => void;
  height?: number;
  title?: string;
}
