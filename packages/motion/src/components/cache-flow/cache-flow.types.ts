import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type CacheFlowSurface = "clean" | "classic";

export interface CacheSource {
  id: string;
  name: string;
  logo?: ReactNode;
  rate: number;
  hitRate: number;
}

export interface CacheModel {
  id: string;
  name: string;
  logo?: ReactNode;
  share: number;
  errorRate: number;
}

export interface CacheRangeSnapshot {
  sources: readonly CacheSource[];
  models: readonly CacheModel[];
  previousHitRate?: number;
}

export interface CacheRange {
  id: string;
  label: string;
  long?: string;
  snapshot?: CacheRangeSnapshot;
}

export interface CacheFlowData {
  title?: string;
  subtitle?: string;
  agent?: string;
  sources?: readonly CacheSource[];
  models?: readonly CacheModel[];
  previousHitRate?: number;
  ranges?: readonly CacheRange[];
}

export interface CacheFlowLabels extends DataStateLabels {
  regionLabel: string;
  rangeGroupLabel: string;
  sourceFilterLabel: string;
  hitRateLabel: string;
  cachedNode: string;
  missNode: string;
  answeredNode: string;
  errorNode: string;
  othersName: (count: number) => string;
  requestsPerSec: string;
  toModelPerSec: string;
  errorPct: string;
  deltaUnit: string;
  periodCompare: (long: string) => string;
  sourceAllHint: string;
  sourceFocusHint: (name: string) => string;
  chartAriaLabel: string;
  ribbonHitSub: (pct: string) => string;
  ribbonMissSub: (pct: string) => string;
  ribbonCachedOutSub: (pct: string) => string;
  ribbonModelShareSub: (pct: string) => string;
  ribbonAnsweredSub: (pct: string) => string;
  ribbonErrorSub: (pct: string) => string;
}

export interface CacheFlowBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  surface?: CacheFlowSurface;
  title?: ReactNode;
  subtitle?: ReactNode;
  agent?: string;
  sources?: readonly CacheSource[];
  models?: readonly CacheModel[];
  previousHitRate?: number;
  ranges?: readonly CacheRange[];
  range?: string;
  defaultRange?: string;
  onRangeChange?: (id: string) => void;
  selectedSource?: string | null;
  defaultSelectedSource?: string | null;
  onSelectedSourceChange?: (id: string | null) => void;
  label?: string;
  labels?: Partial<CacheFlowLabels>;
}

export type CacheFlowProps<TSource = CacheFlowData> = CacheFlowBaseProps &
  DataSourceProps<CacheFlowData, TSource>;

export interface CacheFlowStats {
  requestsPerSec: number;
  toModelPerSec: number;
  errorPct: number;
}

export interface CacheFlowNode {
  id: string;
  col: 0 | 1 | 2 | 3;
  label: string;
  x: number;
  y: number;
  height: number;
  value: number;
  sourceId?: string;
  tone: "primary" | "error";
  logo?: ReactNode;
  align: "left" | "top" | "right";
}

export interface CacheFlowRibbon {
  id: string;
  sourceId: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  cpx0: number;
  cpx1: number;
  width: number;
  rate: number;
  tone: "primary" | "error";
  path: string;
  tooltip: readonly [string, string, string];
  centerX: number;
  centerY: number;
}

export interface CacheFlowModel {
  sources: readonly CacheSource[];
  models: readonly CacheModel[];
  hitPct: number;
  deltaPts: number | null;
  globalStats: CacheFlowStats;
  sourceStats: Readonly<Record<string, CacheFlowStats>>;
  nodes: readonly CacheFlowNode[];
  ribbons: readonly CacheFlowRibbon[];
}
