import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type ExperimentCardSurface = "clean" | "classic";

export type ExperimentTone = "red" | "amber" | "green" | "blue" | "violet" | "gray";

export interface ExperimentVariant {
  id: string;
  key: string;
  name: string;
  values: Record<string, number>;
  control?: boolean;
  visitors?: number;
  confidence?: Record<string, number>;
  color?: string;
}

export interface ExperimentMetric {
  id: string;
  label: string;
  format?: (value: number) => string;
  lowerIsBetter?: boolean;
}

export interface ExperimentStatusTag {
  label: string;
  tone?: ExperimentTone;
}

export interface ExperimentAction {
  label: string | ((variant: ExperimentVariant) => string);
  onClick: (variant: ExperimentVariant) => void;
}

export interface ExperimentCardData {
  title: string;
  variants: readonly ExperimentVariant[];
  metrics: readonly ExperimentMetric[];
  status?: ExperimentStatusTag;
  note?: string;
}

export interface ExperimentCardLabels extends DataStateLabels {
  defaultTitle: string;
  baseline: string;
  baselineGroup: string;
  pickWinnerHint: string;
  visitors: (count: number) => string;
  confidence: (percent: number) => string;
  metricsGroup: string;
  variantsGroup: string;
  expandCard: (title: string) => string;
}

export interface ExperimentCardBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  title?: ReactNode;
  metric?: string;
  defaultMetric?: string;
  onMetricChange?: (metricId: string) => void;
  winner?: string | null;
  defaultWinner?: string | null;
  onWinnerChange?: (variantId: string | null) => void;
  action?: ExperimentAction;
  hint?: ReactNode;
  trigger?: "hover" | "click";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  surface?: ExperimentCardSurface;
  labels?: Partial<ExperimentCardLabels>;
}

export type ExperimentCardProps<TSource = ExperimentCardData> = ExperimentCardBaseProps &
  DataSourceProps<ExperimentCardData, TSource>;
