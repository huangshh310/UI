import type { ComponentProps, ReactNode } from "react";

export type PromptTurnStatus = "writing" | "done" | "failed" | "stopped";

export type PromptHistorySurface = "clean" | "classic";

export type PromptHistoryFilter = "all" | "active" | "files" | "pinned";

export interface PromptTurn {
  id: string;
  prompt: string;
  parent?: string;
  status?: PromptTurnStatus;
  files?: readonly string[];
  cost?: number;
  model?: string;
  tokens?: number;
  timestamp?: string;
}

export interface PromptAgent {
  id: string;
  name: string;
}

export interface PromptDraft {
  id: string;
  text: string;
}

export interface PromptHistoryProps extends Omit<ComponentProps<"div">, "children"> {
  turns: readonly PromptTurn[];
  head?: string;
  onEdit?: (turn: PromptTurn, prompt: string) => void;
  onOpen?: (turn: PromptTurn) => void;
  draft?: PromptDraft | null;
  agent?: PromptAgent;
  chat?: string;
  fileIcon?: (name: string) => ReactNode;
  formatCost?: (amount: number) => string;
  title?: string;
  surface?: PromptHistorySurface;
  searchable?: boolean;
  filterable?: boolean;
  comparable?: boolean;
  pinnedIds?: readonly string[];
  onTogglePin?: (turn: PromptTurn) => void;
  onRetry?: (turn: PromptTurn) => void;
}
