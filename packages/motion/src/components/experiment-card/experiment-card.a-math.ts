"use client";

import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import { useEffect, useRef, useState } from "react";
import type {
  ExperimentCardLabels,
  ExperimentCardProps,
  ExperimentMetric,
  ExperimentVariant,
} from "./experiment-card.types.js";
import type { LiftSentiment } from "./experiment-card.variants.js";

export const DEFAULT_EXPERIMENT_CARD_LABELS: ExperimentCardLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无实验数据",
  defaultTitle: "实验卡片",
  baseline: "基准",
  baselineGroup: "基准组",
  pickWinnerHint: "选择胜出方案",
  visitors: (count) => `${count.toLocaleString("zh-CN")} 访客`,
  confidence: (percent) => `${percent}% 置信度`,
  metricsGroup: "切换实验指标",
  variantsGroup: "选择胜出方案",
  expandCard: (title) => `展开或收起实验卡片：${title}`,
};

export const VARIANT_COLORS = [
  "color-mix(in srgb, var(--ui-muted-foreground) 58%, var(--ui-border))",
  "var(--ui-signal)",
  "var(--ui-palette-purple)",
  "var(--ui-palette-amber)",
  "var(--ui-success)",
] as const;

export function getVariantColor(variant: ExperimentVariant, index: number): string {
  return variant.color ?? VARIANT_COLORS[index % VARIANT_COLORS.length]!;
}

export function getVariantSolidColor(variant: ExperimentVariant, index: number): string {
  if (variant.color) return variant.color;
  return index === 0 ? "var(--ui-primary)" : VARIANT_COLORS[index % VARIANT_COLORS.length]!;
}

export function findControlVariant(variants: readonly ExperimentVariant[]) {
  return variants.find((v) => v.control) ?? variants[0];
}

export function getMetricValue(variant: ExperimentVariant, metricId: string): number {
  const raw = variant.values[metricId];
  return typeof raw === "number" && Number.isFinite(raw) ? raw : 0;
}

export function computeRelativeLift(value: number, baseline: number): number {
  if (!Number.isFinite(baseline) || baseline === 0) return 0;
  return ((value - baseline) / Math.abs(baseline)) * 100;
}

export function resolveLiftSentiment(lift: number, lowerIsBetter: boolean): LiftSentiment {
  if (Math.abs(lift) < 0.05) return "neutral";
  return (lowerIsBetter ? lift < 0 : lift > 0) ? "positive" : "negative";
}

export function formatLift(lift: number): string {
  if (Math.abs(lift) < 0.05) return "0.0%";
  return `${lift > 0 ? "+" : "−"}${Math.abs(lift).toFixed(1)}%`;
}

export function formatMetricValue(value: number, metric?: ExperimentMetric): string {
  if (metric?.format) return metric.format(value);
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export interface LeadSummary {
  variant: ExperimentVariant;
  lift: number;
  sentiment: LiftSentiment;
  direction: "up" | "down" | "flat";
}

export function computeLeadSummary(
  variants: readonly ExperimentVariant[],
  metric: ExperimentMetric | undefined,
): LeadSummary | null {
  const control = findControlVariant(variants);
  if (!metric || !control) return null;
  const lower = Boolean(metric.lowerIsBetter);
  let leader = variants[0]!;
  let bestVal = getMetricValue(leader, metric.id);
  for (let i = 1; i < variants.length; i += 1) {
    const candidate = variants[i]!;
    const val = getMetricValue(candidate, metric.id);
    if (lower ? val < bestVal : val > bestVal) {
      leader = candidate;
      bestVal = val;
    }
  }
  const lift = computeRelativeLift(bestVal, getMetricValue(control, metric.id));
  const sentiment = resolveLiftSentiment(lift, lower);
  const direction = Math.abs(lift) < 0.05 ? "flat" : lift > 0 ? "up" : "down";
  return { variant: leader, lift, sentiment, direction };
}

export function computeMaxMetricValue(variants: readonly ExperimentVariant[], metricId: string) {
  let max = 0;
  for (const variant of variants) {
    const val = Math.abs(getMetricValue(variant, metricId));
    if (val > max) max = val;
  }
  return max > 0 ? max : 1;
}

export interface VariantMetricInput {
  variant: ExperimentVariant;
  index: number;
  metric: ExperimentMetric;
  controlValue: number;
  maxValue: number;
  isControl: boolean;
  isWinner: boolean;
}

export function buildVariantMetrics(input: VariantMetricInput) {
  const { variant, index, metric, controlValue, maxValue, isControl, isWinner } = input;
  const val = getMetricValue(variant, metric.id);
  const lift = isControl ? 0 : computeRelativeLift(val, controlValue);
  const sentiment = isControl
    ? "neutral"
    : resolveLiftSentiment(lift, Boolean(metric.lowerIsBetter));
  const barRatio = Math.max(0.06, Math.min(1, Math.abs(val) / maxValue));
  const color = getVariantColor(variant, index);
  const badgeStyle = isWinner
    ? {
        backgroundColor: getVariantSolidColor(variant, index),
        color: "var(--ui-primary-foreground)",
      }
    : { backgroundColor: `color-mix(in srgb, ${color} 18%, transparent)` };
  return { lift, sentiment, barRatio, color, badgeStyle };
}

export function useControllable<T>(
  controlled: T | undefined,
  initial: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] {
  const [inner, setInner] = useState(initial);
  const value = controlled !== undefined ? controlled : inner;
  const update = (next: T) => {
    if (controlled === undefined) setInner(next);
    onChange?.(next);
  };
  return [value, update];
}

export function formatVariantFootnote(
  variant: ExperimentVariant,
  metricId: string,
  isControl: boolean,
  labels: ExperimentCardLabels,
): string {
  const parts: string[] = [variant.key];
  if (typeof variant.visitors === "number") parts.push(labels.visitors(variant.visitors));
  if (isControl) {
    parts.push(labels.baselineGroup);
  } else {
    const conf = variant.confidence?.[metricId];
    if (typeof conf === "number") parts.push(labels.confidence(conf));
  }
  return parts.join(" · ");
}

export function stripExperimentCardProps<TSource>(props: ExperimentCardProps<TSource>) {
  const {
    data: _d,
    adapter: _a,
    status: _s,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    title: _t,
    metric: _m,
    defaultMetric: _dm,
    onMetricChange: _om,
    winner: _w,
    defaultWinner: _dw,
    onWinnerChange: _ow,
    action: _ac,
    hint: _h,
    trigger: _tr,
    open: _o,
    defaultOpen: _do,
    onOpenChange: _oo,
    surface: _sf,
    labels: _l,
    className: _c,
    ...rest
  } = props;
  return rest;
}

function interpolateRecord(
  from: Record<string, number>,
  to: Record<string, number>,
  progress: number,
): Record<string, number> {
  const next: Record<string, number> = {};
  for (const key of Object.keys(to)) {
    const target = to[key] ?? 0;
    const start = from[key] ?? target;
    next[key] = start + (target - start) * progress;
  }
  return next;
}

function hasValueDelta(from: Record<string, number>, to: Record<string, number>): boolean {
  const keys = Object.keys(to);
  if (keys.length !== Object.keys(from).length) return true;
  return keys.some((key) => Math.abs((from[key] ?? 0) - (to[key] ?? 0)) > 1e-4);
}

const ROLLING_DURATION_MS = 260;

export function useRollingNumbers(
  targets: Record<string, number>,
  reducedMotion: boolean,
): Record<string, number> {
  const [displayed, setDisplayed] = useState<Record<string, number>>(targets);
  const currentRef = useRef<Record<string, number>>(targets);

  useEffect(() => {
    if (reducedMotion || !hasValueDelta(currentRef.current, targets)) {
      currentRef.current = targets;
      setDisplayed(targets);
      return;
    }
    const startValues = { ...currentRef.current };
    const startedAt = performance.now();
    let frameId = 0;
    const tick = (now: number) => {
      const ratio = Math.min(1, (now - startedAt) / ROLLING_DURATION_MS);
      const next =
        ratio >= 1 ? targets : interpolateRecord(startValues, targets, 1 - (1 - ratio) ** 3);
      currentRef.current = next;
      setDisplayed(next);
      if (ratio < 1) frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [targets, reducedMotion]);

  return reducedMotion ? targets : displayed;
}
