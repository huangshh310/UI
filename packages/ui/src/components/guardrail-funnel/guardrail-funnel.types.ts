import type { ComponentProps, ReactNode } from "react";

export type GuardrailTone =
  "neutral" | "success" | "rose" | "violet" | "orange" | "amber" | "danger";

export type GuardrailSurface = "clean" | "classic";

export interface GuardrailExample {
  id: string;
  text: string;
  match?: string;
  replace?: string;
  rule?: string;
  at?: string;
  code?: boolean;
  icon?: ReactNode;
  action?: string;
  resolved?: boolean;
  resolvedLabel?: string;
}

export interface GuardrailPart {
  id: string;
  label: string;
  value: number;
  note?: string;
}

export interface GuardrailStage {
  id: string;
  label: string;
  hint?: string;
  icon?: ReactNode;
  tone?: GuardrailTone;
  passed: number;
  blocked?: number;
  changed?: number;
  blockedLabel?: string;
  changedLabel?: string;
  caption?: string;
  examples?: readonly GuardrailExample[];
  parts?: readonly GuardrailPart[];
}

export interface GuardrailRangeOption {
  id: string;
  label: string;
}

export interface GuardrailFunnelProps extends Omit<ComponentProps<"section">, "title"> {
  stages: readonly GuardrailStage[];
  title?: ReactNode;
  agent?: string;
  live?: boolean;
  liveLabel?: string;
  surface?: GuardrailSurface;
  ranges?: readonly GuardrailRangeOption[];
  range?: string;
  defaultRange?: string;
  onRangeChange?: (rangeId: string) => void;
  stage?: string;
  defaultStage?: string;
  onStageChange?: (stageId: string) => void;
  onAction?: (stageId: string, exampleId: string) => void;
  resolvedLabel?: string;
  detailSlots?: number;
}
