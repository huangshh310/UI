import type { StreamAgent, StreamMessage, StreamSend } from "@matt-ui/ui/collaboration-stream";
import type { ContextPart } from "@matt-ui/ui/context-window";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";
import type { AgentSteeringRunState, SteerStep } from "../agent-steering/index.js";

export type LiveSessionSurface = "clean" | "classic";

export interface LiveSessionStep extends SteerStep {
  agent?: string;
}

export interface LiveSessionContextConfig {
  parts: readonly ContextPart[];
  limit: number;
  model?: string;
  warnAt?: number;
}

export interface LiveSessionData {
  task?: string;
  agents: readonly StreamAgent[];
  messages: readonly StreamMessage[];
  steps: readonly LiveSessionStep[];
  runState?: AgentSteeringRunState;
  leadAgent?: string;
  startedAt?: number | Date;
  context?: LiveSessionContextConfig;
}

export interface LiveSessionLabels extends DataStateLabels {
  regionLabel: string;
  streamTitle: string;
  planTitle: string;
  contextTitle: string;
  composerPlaceholder: string;
  replyFallback: string;
}

export interface LiveSessionBaseProps
  extends Omit<ComponentProps<"section">, "children" | "title" | "onPause">, DataStatusProps {
  surface?: LiveSessionSurface;
  task?: string;
  live?: boolean;
  liveSimulation?: boolean;
  liveIntervalMs?: number;
  streamMaxHeight?: number;
  focusAgent?: string | null;
  defaultFocusAgent?: string | null;
  onFocusAgentChange?: (id: string | null) => void;
  selectedMessage?: string | null;
  defaultSelectedMessage?: string | null;
  onSelectedMessageChange?: (id: string | null) => void;
  runState?: AgentSteeringRunState;
  onPause?: () => void;
  onResume?: () => void;
  onSend?: (payload: StreamSend) => void;
  disableAutoReply?: boolean;
  replyDelayMs?: number;
  onCompactContext?: (partId: string) => void | Promise<void>;
  onRemoveContextItem?: (partId: string, itemId: string) => void;
  contextModel?: string;
  placeholder?: string;
  logos?: Readonly<Record<string, ReactNode>>;
  formatDate?: (value: Date | string | number) => string;
  formatDuration?: (ms: number, detail: boolean) => string;
  labels?: Partial<LiveSessionLabels>;
}

export type LiveSessionProps<TSource = LiveSessionData> = LiveSessionBaseProps &
  DataSourceProps<LiveSessionData, TSource>;
