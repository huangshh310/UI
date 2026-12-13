import type { ComponentProps, ReactNode } from "react";

export type FlameMetric = "time" | "tokens" | "cost";
export interface FlameNode {
  id: string;
  name: string;
  kind: "agent" | "llm" | "tool";
  start: number;
  end?: number | undefined;
  status?: "running" | "done" | "failed";
  tokens?: number;
  cost?: number;
  model?: string;
  tool?: string;
  detail?: string;
  error?: string;
  icon?: ReactNode;
  color?: string;
  children?: readonly FlameNode[];
}
export interface AgentFlameGraphProps extends Omit<ComponentProps<"div">, "children"> {
  root: FlameNode;
  now?: number;
  startedAt?: number;
  metric?: FlameMetric;
  defaultMetric?: FlameMetric;
  onMetricChange?: (metric: FlameMetric) => void;
  zoomId?: string | null;
  defaultZoomId?: string | null;
  onZoomChange?: (id: string | null) => void;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  onRetry?: (node: FlameNode) => void;
  rootLabel?: string;
  formatCost?: (amount: number) => string;
}
