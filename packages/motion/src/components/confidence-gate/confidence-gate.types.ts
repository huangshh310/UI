import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps } from "react";

export type ConfidenceGateSurface = "clean" | "classic";
export type ConfidenceGateSourceIcon = "mail" | "chat" | "ticket" | "webhook";
export type ConfidenceGateRoute = "auto" | "human";
export type ConfidenceGateDotKind = "auto" | "human" | "wrong";

export interface ConfidenceGateDecision {
  id: string;
  score: number;
  prediction: string;
  correct?: boolean;
  sourceName?: string;
  sourceIcon?: ConfidenceGateSourceIcon;
  arrivedLabel?: string;
  title?: string;
  body?: string;
}

export interface ConfidenceGateModelInfo {
  name: string;
  subtitle: string;
  seed?: string;
}

export interface ConfidenceGateTarget {
  title: string;
  subtitle: string;
}

export interface ConfidenceGateData {
  model?: ConfidenceGateModelInfo;
  decisions: readonly ConfidenceGateDecision[];
  latest?: ConfidenceGateDecision;
  autoTarget?: ConfidenceGateTarget;
  humanTarget?: ConfidenceGateTarget;
}

export interface ConfidenceGateLabels extends DataStateLabels {
  regionLabel: string;
  defaultSourceName: string;
  defaultArrived: string;
  defaultModelName: string;
  defaultModelSubtitle: string;
  humanReviewLabel: string;
  autoExecuteLabel: string;
  autoTargetSubtitle: string;
  humanTargetSubtitle: string;
  decisionsCount: (count: number) => string;
  automatedMetric: string;
  accuracyMetric: string;
  caughtMetric: string;
  caughtOf: (caught: number, total: number) => string;
  sliderLabel: string;
  sliderValueText: (thresholdText: string, autoPct: number) => string;
  emptyDecisionTitle: string;
  emptyDecisionBody: string;
}

export interface ConfidenceGateBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  surface?: ConfidenceGateSurface;
  threshold?: number;
  defaultThreshold?: number;
  onThresholdChange?: (threshold: number) => void;
  min?: number;
  window?: number;
  labels?: Partial<ConfidenceGateLabels>;
}

export type ConfidenceGateProps<TSource = ConfidenceGateData> = ConfidenceGateBaseProps &
  DataSourceProps<ConfidenceGateData, TSource>;

export interface ConfidenceGateDot {
  id: string;
  score: number;
  kind: ConfidenceGateDotKind;
}

export interface ConfidenceGateBucket {
  index: number;
  minScore: number;
  maxScore: number;
  dots: readonly ConfidenceGateDot[];
}

export interface ConfidenceGateMetrics {
  total: number;
  autoCount: number;
  humanCount: number;
  autoPct: number;
  accuracyPct: number;
  caughtWrong: number;
  totalWrong: number;
}

export interface ConfidenceGateDerived {
  windowed: readonly ConfidenceGateDecision[];
  buckets: readonly ConfidenceGateBucket[];
  metrics: ConfidenceGateMetrics;
  latest?: ConfidenceGateDecision;
  latestRoute: ConfidenceGateRoute;
  thresholdPct: number;
  thresholdText: string;
  midTickText: string;
  minTickText: string;
}

export interface ConfidenceGateWireCoords {
  width: number;
  height: number;
  leftOutX: number;
  leftOutY: number;
  midInX: number;
  midInY: number;
  midOutX: number;
  midOutTopY: number;
  midOutBottomY: number;
  autoInX: number;
  autoInY: number;
  humanInX: number;
  humanInY: number;
}

export interface ConfidenceGateViewContext {
  surface: ConfidenceGateSurface;
  labels: ConfidenceGateLabels;
  reducedMotion: boolean;
}
