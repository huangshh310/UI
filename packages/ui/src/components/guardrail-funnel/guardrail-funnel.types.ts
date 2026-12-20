import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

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

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface GuardrailFunnelData {
  stages: readonly GuardrailStage[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface GuardrailFunnelLabels extends DataStateLabels {
  title: string;
  live: string;
  rangeGroup: string;
  blocked: string;
  changed: string;
  resolved: string;
  announceRange: (label: string) => string;
  announceStage: (label: string) => string;
  announceAction: (label: string) => string;
}

export interface GuardrailFunnelBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children">, DataStatusProps {
  title?: ReactNode;
  agent?: string;
  live?: boolean;
  surface?: GuardrailSurface;
  ranges?: readonly GuardrailRangeOption[];
  range?: string;
  defaultRange?: string;
  onRangeChange?: (rangeId: string) => void;
  stage?: string;
  defaultStage?: string;
  onStageChange?: (stageId: string) => void;
  onAction?: (stageId: string, exampleId: string) => void;
  detailSlots?: number;
  formatValue?: (value: number) => string;
  labels?: Partial<GuardrailFunnelLabels>;
}

export type GuardrailFunnelProps<TSource = GuardrailFunnelData> = GuardrailFunnelBaseProps &
  DataSourceProps<GuardrailFunnelData, TSource>;
