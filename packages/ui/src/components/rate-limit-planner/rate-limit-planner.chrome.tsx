"use client";

import { Undo2 } from "lucide-react";
import {
  formatClockMinutes,
  formatRateCompact,
  formatTokensCompact,
  fromWindowRel,
} from "./rate-limit-planner.math.js";
import { METRIC_META } from "./rate-limit-planner.metrics.js";
import type { RateLimitMetric } from "./rate-limit-planner.types.js";

function SpreadWaveGlyph() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.5 11.5c1.6 0 2-6 3.5-6s1.9 6 3.5 6 1.9-6 3.5-6" />
      <path d="M2.5 13.5h11" />
    </svg>
  );
}

export function buildBadgeLabel(
  status: "ok" | "close" | "over",
  peakRatio: number,
  firstOver: { startRel: number; endRel: number } | undefined,
  startHour: number,
): string {
  const pct = Math.round(peakRatio * 100);
  if (status === "over" && firstOver) {
    const from = formatClockMinutes(fromWindowRel(firstOver.startRel, startHour));
    const to = formatClockMinutes(fromWindowRel(firstOver.endRel, startHour));
    return `超出上限 · ${from}–${to}`;
  }
  if (status === "close") return `接近上限 · 峰值 ${pct}%`;
  return `正常裕度 · 峰值 ${pct}%`;
}

interface HeaderProps {
  title: string;
  runCount: number;
  totalTokens: number;
  baseLimit: number;
  metric: RateLimitMetric;
  avgUtilization: number;
  costPerMillionTokens?: number;
  status: "ok" | "close" | "over";
  badgeText: string;
  hasMovable: boolean;
  canUndo: boolean;
  onUndo: () => void;
  onSpreadOut: () => void;
  onPreviewSpread: (active: boolean) => void;
}

export function RateLimitPlannerHeader(props: HeaderProps) {
  const costText =
    props.costPerMillionTokens !== undefined
      ? ` · 预估 $${((props.totalTokens / 1_000_000) * props.costPerMillionTokens).toFixed(2)} · 均值 ${Math.round(props.avgUtilization * 100)}%`
      : "";
  const unit = METRIC_META[props.metric].shortUnit;

  return (
    <div data-slot="rate-limit-planner-head">
      <div className="min-w-0">
        <h3 data-slot="rate-limit-planner-title">{props.title}</h3>
        <p className="mt-0.5 text-[12px] leading-[18px]" style={{ color: "var(--rlp-muted)" }}>
          {props.runCount} 个任务 · {formatTokensCompact(props.totalTokens)} tokens ·{" "}
          {formatRateCompact(props.baseLimit)} {unit}
          {costText}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <span
          data-testid="rate-limit-badge"
          data-slot="rate-limit-planner-badge"
          data-state={props.status === "ok" ? undefined : props.status}
        >
          {props.badgeText}
        </span>
        {props.canUndo && (
          <button type="button" data-slot="rate-limit-planner-undo" onClick={props.onUndo}>
            <Undo2 className="size-3.5" aria-hidden="true" />
            <span>撤销</span>
          </button>
        )}
        <button
          type="button"
          data-slot="rate-limit-planner-spread"
          disabled={!props.hasMovable}
          onClick={props.onSpreadOut}
          onPointerEnter={() => props.onPreviewSpread(true)}
          onPointerLeave={() => props.onPreviewSpread(false)}
          onFocus={() => props.onPreviewSpread(true)}
          onBlur={() => props.onPreviewSpread(false)}
        >
          <SpreadWaveGlyph />
          <span>错峰排期</span>
        </button>
      </div>
    </div>
  );
}

interface FooterProps {
  verdictId: string;
  text: string;
  fixRunId: string | null;
  fixStart: number | null;
  altPoolId: string | null;
  altPoolLabel: string | null;
  onApplyFix: (id: string, start: number) => void;
  onSwitchPool: (id: string, poolId: string) => void;
  onPreviewFix: (active: boolean) => void;
  onPreviewPool: (active: boolean) => void;
}

export function RateLimitPlannerFooter(props: FooterProps) {
  return (
    <div data-slot="rate-limit-planner-foot">
      <p
        id={props.verdictId}
        data-testid="rate-limit-verdict"
        aria-live="polite"
        className="m-0 min-w-0 text-[12.5px] leading-[18px]"
      >
        {props.text}
      </p>
      {props.fixRunId && (props.fixStart !== null || props.altPoolId) && (
        <div className="flex flex-none items-center gap-2">
          {props.altPoolId && props.altPoolLabel && (
            <button
              type="button"
              data-slot="rate-limit-planner-alt"
              onClick={() => props.onSwitchPool(props.fixRunId!, props.altPoolId!)}
              onPointerEnter={() => props.onPreviewPool(true)}
              onPointerLeave={() => props.onPreviewPool(false)}
              onFocus={() => props.onPreviewPool(true)}
              onBlur={() => props.onPreviewPool(false)}
            >
              转至 {props.altPoolLabel}
            </button>
          )}
          {props.fixStart !== null && (
            <button
              type="button"
              data-slot="rate-limit-planner-fix"
              onClick={() => props.onApplyFix(props.fixRunId!, props.fixStart!)}
              onPointerEnter={() => props.onPreviewFix(true)}
              onPointerLeave={() => props.onPreviewFix(false)}
              onFocus={() => props.onPreviewFix(true)}
              onBlur={() => props.onPreviewFix(false)}
            >
              移至 {formatClockMinutes(props.fixStart)}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
