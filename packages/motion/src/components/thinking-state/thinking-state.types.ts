import type { ComponentProps } from "react";

export type ThinkingStateSurface = "clean" | "classic";

export interface ThinkingSource {
  label: string;
  href?: string;
  domain?: string;
  badge?: string;
}

export interface ThinkingStep {
  id: string;
  label: string;
  sources?: readonly ThinkingSource[];
  moreSources?: readonly ThinkingSource[];
}

export interface ThinkingStateProps extends Omit<ComponentProps<"div">, "children"> {
  steps: readonly ThinkingStep[];
  doneLabel?: string;
  stepMs?: number;
  loop?: boolean;
  collapseOnDone?: boolean;
  onDone?: (seconds: number) => void;
  surface?: ThinkingStateSurface;
}
