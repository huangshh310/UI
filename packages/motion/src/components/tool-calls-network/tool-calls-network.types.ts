import type { ComponentProps } from "react";

export type ToolCallsNetworkSurface = "clean" | "classic";

export type NetworkCallKind = "llm" | "tool";

export type NetworkCallStatus = "queued" | "running" | "done" | "failed";

export interface NetworkCallPhases {
  queued?: number;
  waiting?: number;
}

export interface NetworkCallRetry {
  start: number;
  duration: number;
  code?: string;
  error?: string;
}

export interface NetworkCall {
  id: string;
  name: string;
  detail?: string;
  kind: NetworkCallKind;
  status: NetworkCallStatus;
  agent: string;
  start: number;
  end?: number;
  phases?: NetworkCallPhases;
  tokensIn?: number;
  tokensOut?: number;
  bytes?: number;
  code?: string;
  request?: unknown;
  response?: unknown;
  error?: string;
  retries?: readonly NetworkCallRetry[];
}

export interface NetworkAgent {
  id: string;
  name: string;
  color?: string;
}

export interface ToolCallsNetworkProps extends Omit<ComponentProps<"div">, "children"> {
  calls: readonly NetworkCall[];
  agents?: readonly NetworkAgent[];
  now?: number;
  live?: boolean;
  openId?: string | null;
  defaultOpenId?: string | null;
  onOpenChange?: (id: string | null) => void;
  title?: string;
  surface?: ToolCallsNetworkSurface;
}
