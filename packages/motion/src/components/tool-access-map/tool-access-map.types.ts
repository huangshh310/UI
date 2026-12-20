import type { ComponentProps } from "react";

export type ToolAccessMapSurface = "clean" | "classic";
export type MapAgentStatus = "queued" | "running" | "waiting" | "done" | "failed";

export interface AccessToolCall {
  id: string;
  status: "running" | "done" | "failed";
  input: unknown;
  output?: unknown;
  error?: string;
  at?: string;
  durationMs?: number;
}

export interface AgentToolAccess {
  id: string;
  calls?: readonly AccessToolCall[];
}

export interface MapAgent {
  id: string;
  name: string;
  model?: string;
  status: MapAgentStatus;
  task?: string;
  tools: readonly AgentToolAccess[];
}

export interface AccessTool {
  id: string;
  name: string;
  description?: string;
}

export interface ToolAccessMapProps extends Omit<ComponentProps<"div">, "children"> {
  agents: readonly MapAgent[];
  tools: readonly AccessTool[];
  agent?: string;
  defaultAgent?: string;
  onAgentChange?: (id: string) => void;
  onReplay?: (call: AccessToolCall, input: string, tool: AccessTool, agent: MapAgent) => void;
  title?: string;
  surface?: ToolAccessMapSurface;
}
