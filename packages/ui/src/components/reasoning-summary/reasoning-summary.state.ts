"use client";

import { type KeyboardEvent, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_REASONING_SUMMARY_LABELS,
  formatReasoningValue,
  type ReasoningSummaryView,
} from "./reasoning-summary.labels.js";
import {
  aggregateKinds,
  aggregateModels,
  buildSummaryMarkdown,
  computeStepMs,
} from "./reasoning-summary.model.js";
import type {
  ReasonModel,
  ReasonSource,
  ReasonStep,
  ReasoningMetricMode,
  ReasoningSummaryBaseProps,
  ReasoningSummaryData,
} from "./reasoning-summary.types.js";

const NO_STEPS: readonly ReasonStep[] = [];
const NO_MODELS: readonly ReasonModel[] = [];
const NO_SOURCES: readonly ReasonSource[] = [];

const KEY_OFFSETS: Record<string, number> = {
  ArrowRight: 1,
  ArrowLeft: -1,
  ArrowDown: 2,
  ArrowUp: -2,
};

export function handleKindKeyNav(
  event: KeyboardEvent<HTMLButtonElement>,
  idx: number,
  total: number,
) {
  const parent = event.currentTarget.parentElement;
  if (!parent || total === 0) return;
  let nextIdx: number | null = null;
  if (event.key === "Home") nextIdx = 0;
  else if (event.key === "End") nextIdx = total - 1;
  else if (Object.hasOwn(KEY_OFFSETS, event.key))
    nextIdx = (idx + KEY_OFFSETS[event.key]! + total) % total;
  if (nextIdx === null) return;
  event.preventDefault();
  parent.querySelectorAll<HTMLButtonElement>("button")[nextIdx]?.focus();
}

function useLiveStepElapsed(active: boolean): number {
  const [elapsed, setElapsed] = useState(1200);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setElapsed((prev) => prev + 100), 100);
    return () => window.clearInterval(id);
  }, [active]);
  return elapsed;
}

function computeSummaryTotals(
  data: ReasoningSummaryData | undefined,
  customKinds: ReasoningSummaryBaseProps["kinds"],
  liveElapsedMs: number,
) {
  const steps = data?.steps ?? NO_STEPS;
  const rawModels = data?.models ?? NO_MODELS;
  const sources = data?.sources ?? NO_SOURCES;
  const kinds = aggregateKinds(steps, liveElapsedMs, customKinds);
  const models = aggregateModels(rawModels, steps, liveElapsedMs, customKinds);
  const totalMs = steps.reduce((acc, s) => acc + computeStepMs(s, liveElapsedMs), 0);
  const totalTokens = models.reduce((acc, m) => acc + m.totalTokens, 0);
  const totalCost = models.reduce((acc, m) => acc + (m.model.cost ?? 0), 0);
  return {
    steps,
    rawModels,
    kinds,
    models,
    totalMs,
    totalTokens,
    totalCost,
    sources,
    totalSourceCount: Math.max(sources.length, data?.sourceCount ?? 0),
  };
}

function useMetricMode(props: ReasoningSummaryBaseProps) {
  const fallback = props.defaultMetricMode ?? props.metricModes?.[0] ?? "time";
  const [inner, setInner] = useState<ReasoningMetricMode>(fallback);
  const mode = props.metricMode ?? inner;
  const setMode = (next: ReasoningMetricMode) => {
    if (props.metricMode === undefined) setInner(next);
    props.onMetricModeChange?.(next);
  };
  return [mode, setMode] as const;
}

export function useSummaryViewValue(props: ReasoningSummaryBaseProps): ReasoningSummaryView {
  const { labels, formatValue } = props;
  return useMemo(
    () => ({
      labels: { ...DEFAULT_REASONING_SUMMARY_LABELS, ...labels },
      format: (value, kind, compact) =>
        formatValue ? formatValue(value, kind) : formatReasoningValue(value, kind, compact),
    }),
    [labels, formatValue],
  );
}

export function useEscapeDismiss(
  rootRef: React.RefObject<HTMLElement | null>,
  onDismiss: () => void,
) {
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onDismiss();
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [rootRef, onDismiss]);
}

export function useReasoningSummaryState(
  data: ReasoningSummaryData | undefined,
  props: ReasoningSummaryBaseProps,
) {
  const steps = data?.steps ?? NO_STEPS;
  const hasRunning = Boolean(props.running || steps.some((s) => s.running));
  const liveElapsedMs = useLiveStepElapsed(hasRunning);
  const [lockedKind, setLockedKind] = useState<string | null>(null);
  const [hoverKind, setHoverKind] = useState<string | null>(null);
  const [hoverModel, setHoverModel] = useState<string | null>(null);
  const [expandedModelId, setExpandedModelId] = useState<string | null>(null);
  const [openPanel, setOpenPanel] = useState<"none" | "sources" | "steps">(
    props.defaultOpen ? "steps" : "none",
  );
  const [expandedStepId, setExpandedStepId] = useState<string | null>(null);
  const [metricMode, setMetricMode] = useMetricMode(props);
  const [copied, setCopied] = useState(false);
  const totals = useMemo(
    () => computeSummaryTotals(data, props.kinds, liveElapsedMs),
    [data, props.kinds, liveElapsedMs],
  );
  return {
    ...totals,
    hasRunning,
    liveElapsedMs,
    lockedKind,
    setLockedKind,
    hoverKind,
    setHoverKind,
    hoverModel,
    setHoverModel,
    expandedModelId,
    setExpandedModelId,
    openPanel,
    setOpenPanel,
    expandedStepId,
    setExpandedStepId,
    metricMode,
    setMetricMode,
    copied,
    setCopied,
    focusKind: hoverKind ?? lockedKind,
    focusModel: hoverModel ?? expandedModelId,
  };
}

export type SummaryState = ReturnType<typeof useReasoningSummaryState>;

export function copyReasoningSummary(
  props: ReasoningSummaryBaseProps,
  st: SummaryState,
  view: ReasoningSummaryView,
) {
  const md = buildSummaryMarkdown(
    {
      totalMs: st.totalMs,
      steps: st.steps,
      models: st.models,
      sources: st.sources,
      customKinds: props.kinds,
      liveElapsedMs: st.liveElapsedMs,
    },
    view,
  );
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText)
    void navigator.clipboard.writeText(md);
  props.onCopySummary?.(md);
  st.setCopied(true);
  window.setTimeout(() => st.setCopied(false), 1800);
}
