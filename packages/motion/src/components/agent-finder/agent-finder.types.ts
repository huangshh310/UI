import type { ComponentProps, ReactNode } from "react";
export interface FinderAgent {
  id: string;
  name: string;
  status?: "running" | "waiting" | "failed" | "done" | "idle";
  progress?: number;
  model?: string;
  logo?: ReactNode;
  task?: string;
  tokens?: number;
  cost?: number;
  updated?: string;
  children?: readonly FinderAgent[];
  files?: readonly FinderFile[];
}
export interface FinderFile {
  id: string;
  name: string;
  type?: string;
  logo?: ReactNode;
  tool?: string;
  detail?: string;
  size?: string;
  duration?: string;
  updated?: string;
  failed?: boolean;
  request?: string;
  response?: string;
}
export type FinderAction =
  | "open"
  | "info"
  | "quick-look"
  | "pause"
  | "start"
  | "restart"
  | "duplicate"
  | "copy-id"
  | "retry"
  | "copy-request"
  | "copy-response"
  | "remove";
export interface AgentFinderProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  agents: readonly FinderAgent[];
  subtitle?: string;
  defaultView?: "icons" | "list";
  onOpen?: (agent: FinderAgent) => void;
  onOpenFile?: (file: FinderFile, agent: FinderAgent) => void;
  onSelect?: (agent: FinderAgent | null, file?: FinderFile) => void;
  onAction?: (action: FinderAction, agent: FinderAgent, file?: FinderFile) => void;
  onArrange?: (
    positions: Record<string, { x: number; y: number }>,
    folder: FinderAgent | null,
  ) => void;
}
