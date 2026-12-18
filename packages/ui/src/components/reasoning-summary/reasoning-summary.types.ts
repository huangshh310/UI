import type { ComponentPropsWithoutRef, ReactNode } from "react";

export type ReasoningSummarySurface = "clean" | "classic";
export type ReasonModelEffort = "low" | "medium" | "high" | "max";
export type ReasoningMetricMode = "time" | "tokens" | "cost";

export interface ReasonKindConfig {
  label: string;
  color: string;
  icon?: ReactNode;
}

export interface ReasonStep {
  id: string;
  kind: string;
  label?: string;
  ms?: number;
  running?: boolean;
  model?: string;
  detail?: string;
  tokens?: number;
  cost?: number;
  confidence?: number;
}

export interface ReasonModel {
  id: string;
  name: string;
  effort?: ReasonModelEffort;
  role?: string;
  provider?: string;
  icon?: ReactNode;
  tokens?: { input?: number; output?: number; cached?: number };
  cost?: number;
  note?: string;
}

export interface ReasonSource {
  id?: string;
  name: string;
  detail?: string;
  href?: string;
  icon?: ReactNode;
}

export interface ReasonAgent {
  id: string;
  color?: string;
}

export interface ReasoningSummaryProps extends Omit<ComponentPropsWithoutRef<"section">, "title"> {
  steps: readonly ReasonStep[];
  models?: readonly ReasonModel[];
  sources?: readonly ReasonSource[];
  sourceCount?: number;
  running?: boolean;
  estimate?: number;
  kinds?: Record<string, ReasonKindConfig>;
  agent?: ReasonAgent;
  defaultOpen?: boolean;
  surface?: ReasoningSummarySurface;
  showMetrics?: boolean;
  metricModes?: readonly ReasoningMetricMode[];
  defaultMetricMode?: ReasoningMetricMode;
  copyable?: boolean;
  onCopySummary?: (markdown: string) => void;
}
