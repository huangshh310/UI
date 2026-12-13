import type { ReactNode } from "react";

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

export interface AgentLedgerProps {
  entries: readonly LedgerEntry[];
  agent?: string;
  now?: number;
  undone?: readonly string[];
  defaultUndone?: readonly string[];
  onUndo?: (ids: string[]) => void;
  onRedo?: (ids: string[]) => void;
  pointAt?: string | null;
  title?: string;
  className?: string;
}
