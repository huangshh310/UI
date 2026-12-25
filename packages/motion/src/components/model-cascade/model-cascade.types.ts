import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps } from "react";

export type ModelCascadeSurface = "clean" | "classic";
export type ModelCascadeSourceIcon = "folder" | "mail" | "inbox" | "webhook" | "file";
export type ModelCascadeTierKind = "model" | "person";
export type ModelCascadeTone = "blue" | "purple" | "pink";

export interface ModelCascadeTier {
  id: string;
  name: string;
  subtitle: string;
  kind?: ModelCascadeTierKind;
  tone?: ModelCascadeTone;
  latencyMs: number;
  costPer1k: number;
}

export interface ModelCascadeRequest {
  id: string;
  tierId: string;
  output?: string;
  sourceName?: string;
  sourceIcon?: ModelCascadeSourceIcon;
  arrivedLabel?: string;
  title?: string;
  body?: string;
}

export interface ModelCascadeBaselineSpec {
  costPer1k: number;
  latencyMs: number;
}

export type ModelCascadeBaseline = string | ModelCascadeBaselineSpec;

export interface ModelCascadeData {
  tiers: readonly ModelCascadeTier[];
  requests: readonly ModelCascadeRequest[];
  latest?: ModelCascadeRequest;
}

export interface ModelCascadeLabels extends DataStateLabels {
  regionLabel: string;
  defaultSourceName: string;
  defaultArrived: string;
  emptyRequestTitle: string;
  emptyRequestBody: string;
  pendingOutput: string;
  costPer1kFormat: (amount: string) => string;
  costEachFormat: (amount: string) => string;
  costPer1kMetric: string;
  medianTimeMetric: string;
  savedMetric: string;
  versusLabel: (value: string) => string;
}

export interface ModelCascadeBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  surface?: ModelCascadeSurface;
  baseline?: ModelCascadeBaseline;
  window?: number;
  labels?: Partial<ModelCascadeLabels>;
}

export type ModelCascadeProps<TSource = ModelCascadeData> = ModelCascadeBaseProps &
  DataSourceProps<ModelCascadeData, TSource>;

export interface ModelCascadeSquare {
  id: string;
  opacity: number;
  isLatest: boolean;
}

export interface ModelCascadeTierStat {
  tier: ModelCascadeTier;
  index: number;
  kind: ModelCascadeTierKind;
  tone: ModelCascadeTone;
  count: number;
  sharePct: number;
  squares: readonly ModelCascadeSquare[];
  active: boolean;
  traversed: boolean;
}

export interface ModelCascadeMetrics {
  total: number;
  costPer1k: number;
  baselineCostPer1k: number;
  medianLatencyMs: number;
  baselineLatencyMs: number;
  savedPct: number;
}

export interface ModelCascadeDerived {
  windowed: readonly ModelCascadeRequest[];
  tierStats: readonly ModelCascadeTierStat[];
  metrics: ModelCascadeMetrics;
  latest?: ModelCascadeRequest;
  settledTier?: ModelCascadeTierStat;
  settledIndex: number;
}

export interface ModelCascadeTierBox {
  leftX: number;
  topY: number;
  bottomY: number;
  iconCenterX: number;
  headerY: number;
}

export interface ModelCascadeWireCoords {
  width: number;
  height: number;
  leftOutX: number;
  leftOutY: number;
  tierBoxes: readonly ModelCascadeTierBox[];
}

export interface ModelCascadeWireSpec {
  key: string;
  slot: string;
  hopIndex?: number;
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tone: ModelCascadeTone;
  active: boolean;
  dashed?: boolean;
  gradId: string;
}

export interface ModelCascadeViewContext {
  surface: ModelCascadeSurface;
  labels: ModelCascadeLabels;
  reducedMotion: boolean;
}
