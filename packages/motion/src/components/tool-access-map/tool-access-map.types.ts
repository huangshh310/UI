import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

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

export interface ToolAccessMapData {
  agents: readonly MapAgent[];
  tools: readonly AccessTool[];
}

export interface ToolAccessReplayPayload {
  call: AccessToolCall;
  input: string;
  tool: AccessTool;
  agent: MapAgent;
}

export interface ToolAccessMapLabels extends DataStateLabels {
  title: string;
  summary: (allowed: number, total: number, calls: number) => string;
  selectAgent: string;
  statusQueued: string;
  statusRunning: string;
  statusWaiting: string;
  statusDone: string;
  statusFailed: string;
  toolUnauthorized: string;
  toolUncalled: string;
  toolFailed: string;
  toolRunning: string;
  toolDuration: (duration: string) => string;
  callCountBadge: (count: number) => string;
  backToMap: string;
  drawerTitle: (toolName: string, count: number) => string;
  noCalls: string;
  callIndex: (index: number) => string;
  inputHeading: string;
  outputHeading: string;
  editInput: string;
  editInputAria: string;
  replay: string;
  cancel: string;
  callError: (message: string) => string;
  waitingOutput: string;
}

export interface ToolAccessMapBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  title?: ReactNode;
  agent?: string;
  defaultAgent?: string;
  onAgentChange?: (id: string) => void;
  openTool?: string | null;
  defaultOpenTool?: string | null;
  onOpenToolChange?: (toolId: string | null) => void;
  onReplay?: (payload: ToolAccessReplayPayload) => void;
  formatValue?: (durationMs: number) => string;
  labels?: Partial<ToolAccessMapLabels>;
  surface?: ToolAccessMapSurface;
}

export type ToolAccessMapProps<TSource = ToolAccessMapData> = ToolAccessMapBaseProps &
  DataSourceProps<ToolAccessMapData, TSource>;
