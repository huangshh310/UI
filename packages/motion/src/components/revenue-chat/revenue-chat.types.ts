import type { ChatComposerModel } from "@matt-ui/ui/chat-composer";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps } from "react";

export type RevenueChatSurface = "clean" | "classic";

export type RevenueSplitTone = "blue" | "purple" | "teal" | "amber";

export interface RevenueChatQuote {
  label: string;
  detail?: string;
}

export interface RevenueChatFocus {
  chart: "trend" | "split" | "forecast";
  from: number;
  to: number;
  label: string;
  detail: string;
  turnId?: string;
}

export interface RevenueKpiItem {
  label: string;
  value: string;
  change?: string;
  positive?: boolean;
}

export interface RevenueTrendChart {
  kind: "trend";
  labels: readonly string[];
  current: readonly number[];
  previous: readonly number[];
  currentLabel?: string;
  previousLabel?: string;
  mark?: number;
}

export interface RevenueForecastChart {
  kind: "forecast";
  labels: readonly string[];
  actual: readonly (number | null)[];
  forecast: readonly (number | null)[];
  target?: readonly number[];
  actualLabel?: string;
  forecastLabel?: string;
  targetLabel?: string;
}

export interface RevenueSplitPart {
  name: string;
  value: number;
}

export interface RevenueSplitGroup {
  name: string;
  tone?: RevenueSplitTone;
  parts: readonly RevenueSplitPart[];
}

export interface RevenueSplitChart {
  kind: "split";
  title: string;
  total?: string;
  delta?: string;
  groups: readonly RevenueSplitGroup[];
}

export type RevenueChartSpec = RevenueTrendChart | RevenueForecastChart | RevenueSplitChart;

export interface RevenueUserTurn {
  id?: string;
  role: "user";
  text: string;
  quote?: string | RevenueChatQuote;
}

export interface RevenueAssistantTurn {
  id?: string;
  role: "assistant";
  text: string;
  kpis?: readonly RevenueKpiItem[];
  chart?: RevenueChartSpec;
  caption?: string;
  sources?: readonly string[];
  next?: readonly string[];
}

export type RevenueChatTurn = RevenueUserTurn | RevenueAssistantTurn;

export interface RevenueChatData {
  turns: readonly RevenueChatTurn[];
  starterPrompts?: readonly string[];
}

export interface RevenueChatLabels extends DataStateLabels {
  regionLabel: string;
  threadLabel: string;
  thinkingLabel: string;
  sourcesPrefix: string;
  copyLabel: string;
  copiedLabel: string;
  exportLabel: string;
  exportedLabel: string;
  helpfulLabel: string;
  retryAnswerLabel: string;
  dragHint: string;
  keyboardDragHint: string;
  barHint: string;
  askPlaceholder: (label: string) => string;
  askSubmitLabel: string;
  askCloseLabel: string;
  emptyHeading: string;
  emptySubtitle: string;
  composerPlaceholder: string;
}

export interface RevenueChatBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  surface?: RevenueChatSurface;
  turns?: readonly RevenueChatTurn[];
  defaultTurns?: readonly RevenueChatTurn[];
  onAsk?: (
    question: string,
    focus?: RevenueChatFocus,
  ) => RevenueAssistantTurn | Promise<RevenueAssistantTurn>;
  liveIntro?: boolean;
  placeholder?: string;
  starterPrompts?: readonly string[];
  models?: readonly ChatComposerModel[];
  defaultModel?: string;
  label?: string;
  labels?: Partial<RevenueChatLabels>;
}

export type RevenueChatProps<TSource = RevenueChatData> = RevenueChatBaseProps &
  DataSourceProps<RevenueChatData, TSource>;
