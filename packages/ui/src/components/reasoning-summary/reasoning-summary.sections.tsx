"use client";

import { Check, Copy } from "lucide-react";
import type { CSSProperties, KeyboardEvent } from "react";
import { KindGlyph, ReasoningPixelMark } from "./reasoning-summary.icons.js";
import {
  type AggregatedKind,
  computeStepMs,
  formatCompactTokens,
  formatDurationMs,
  formatUsd,
  resolveKindMeta,
} from "./reasoning-summary.model.js";
import type {
  ReasonAgent,
  ReasonKindConfig,
  ReasonStep,
  ReasoningMetricMode,
} from "./reasoning-summary.types.js";

const MODE_LABELS: Record<ReasoningMetricMode, string> = {
  time: "耗时",
  tokens: "Tokens",
  cost: "费用",
};

function HeaderMetricsStrip({
  showMetrics,
  totalTokens,
  totalCost,
  metricModes,
  metricMode,
  onMetricModeChange,
}: {
  showMetrics: boolean;
  totalTokens: number;
  totalCost: number;
  metricModes?: readonly ReasoningMetricMode[];
  metricMode: ReasoningMetricMode;
  onMetricModeChange: (mode: ReasoningMetricMode) => void;
}) {
  const hasModes = Boolean(metricModes && metricModes.length > 1);
  if (!showMetrics && !hasModes) return null;
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]"
      style={{ color: "var(--rs-muted)" }}
    >
      {showMetrics && (
        <span>
          {formatCompactTokens(totalTokens)} tokens
          {totalCost > 0 ? ` · ${formatUsd(totalCost)}` : ""}
        </span>
      )}
      {hasModes && metricModes && (
        <fieldset data-slot="reasoning-summary-seg-ctrl" aria-label="度量视图">
          {metricModes.map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={metricMode === mode}
              onClick={() => onMetricModeChange(mode)}
            >
              {MODE_LABELS[mode]}
            </button>
          ))}
        </fieldset>
      )}
    </div>
  );
}

interface HeaderBarProps {
  agent?: ReasonAgent;
  running: boolean;
  totalMs: number;
  totalTokens: number;
  totalCost: number;
  showMetrics: boolean;
  metricModes?: readonly ReasoningMetricMode[];
  metricMode: ReasoningMetricMode;
  onMetricModeChange: (mode: ReasoningMetricMode) => void;
  copyable: boolean;
  copied: boolean;
  onCopy: () => void;
}

function CopySummaryButton({ copied, onCopy }: { copied: boolean; onCopy: () => void }) {
  return (
    <button
      type="button"
      aria-label={copied ? "已复制推理摘要" : "复制推理摘要"}
      onClick={onCopy}
      className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent transition-colors hover:bg-[var(--rs-subtle)]"
      style={{ color: "var(--rs-muted)" }}
    >
      {copied ? (
        <Check className="size-3.5" style={{ color: "#1e8a4f" }} />
      ) : (
        <Copy className="size-3.5" />
      )}
    </button>
  );
}

export function ReasoningSummaryHeader(props: HeaderBarProps) {
  const { agent, running, totalMs, copyable, copied } = props;
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <ReasoningPixelMark
            seed={agent?.id ?? "default-agent"}
            color={agent?.color}
            busy={running}
          />
          <span
            data-slot={running ? "reasoning-summary-live" : undefined}
            className="truncate font-medium"
            style={running ? undefined : { color: "var(--rs-text)" }}
          >
            {running ? "正在推理" : "推理耗时"}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {copyable && <CopySummaryButton copied={copied} onCopy={props.onCopy} />}
          <span className="font-semibold" style={{ color: "var(--rs-strong)" }}>
            {formatDurationMs(totalMs, !running)}
          </span>
        </div>
      </div>
      <HeaderMetricsStrip
        showMetrics={props.showMetrics}
        totalTokens={props.totalTokens}
        totalCost={props.totalCost}
        metricModes={props.metricModes}
        metricMode={props.metricMode}
        onMetricModeChange={props.onMetricModeChange}
      />
    </div>
  );
}

interface StepBarProps {
  steps: readonly ReasonStep[];
  kinds: readonly AggregatedKind[];
  totalMs: number;
  estimate?: number;
  running: boolean;
  liveElapsedMs: number;
  customKinds?: Record<string, ReasonKindConfig>;
  focusKind: string | null;
  focusModel: string | null;
}

export function ReasoningStepBar({
  steps,
  kinds,
  totalMs,
  estimate,
  running,
  liveElapsedMs,
  customKinds,
  focusKind,
  focusModel,
}: StepBarProps) {
  const denom = Math.max(1, running && estimate ? Math.max(totalMs, estimate) : totalMs);
  const restMs = running && estimate ? Math.max(0, estimate - totalMs) : 0;
  const barLabel = kinds.map((k) => `${k.label} ${formatDurationMs(k.ms)}`).join("，");

  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 分段耗时条由多色 Flex 块组成，使用 role="img" 汇总无障碍语义
      role="img"
      aria-label={barLabel || "推理耗时分布"}
      data-slot="reasoning-summary-bar"
    >
      {steps.map((step) => {
        const ms = computeStepMs(step, liveElapsedMs);
        const meta = resolveKindMeta(step.kind, customKinds);
        const dimmed =
          (focusKind !== null && step.kind !== focusKind) ||
          (focusModel !== null && step.model !== focusModel);
        return (
          <span
            key={step.id}
            data-slot="reasoning-summary-seg"
            data-running={step.running ? "true" : undefined}
            data-dim={dimmed ? "true" : undefined}
            title={`${step.label ?? meta.label} · ${formatDurationMs(ms)}`}
            style={{ flexGrow: Math.max(0.05, ms / denom), "--rs-k": meta.color } as CSSProperties}
          />
        );
      })}
      {restMs > 0 && (
        <span data-slot="reasoning-summary-rest" style={{ flexGrow: restMs / denom }} />
      )}
    </div>
  );
}

interface KindGridProps {
  kinds: readonly AggregatedKind[];
  customKinds?: Record<string, ReasonKindConfig>;
  lockedKind: string | null;
  focusKind: string | null;
  focusModel: string | null;
  onToggleKind: (key: string) => void;
  onHoverKind: (key: string | null) => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>, idx: number) => void;
}

export function ReasoningKindGrid({
  kinds,
  customKinds,
  lockedKind,
  focusKind,
  focusModel,
  onToggleKind,
  onHoverKind,
  onKeyDown,
}: KindGridProps) {
  return (
    <fieldset data-slot="reasoning-summary-kinds" aria-label="推理阶段分布">
      {kinds.map((kind, idx) => {
        const meta = resolveKindMeta(kind.key, customKinds);
        const dimmed =
          (focusKind !== null && focusKind !== kind.key) ||
          (focusModel !== null && !kind.modelIds.includes(focusModel));
        return (
          <button
            key={kind.key}
            type="button"
            data-slot="reasoning-summary-kind"
            data-dim={dimmed ? "true" : undefined}
            aria-pressed={lockedKind === kind.key}
            title={`${kind.label} · ${formatDurationMs(kind.ms)}`}
            style={{ "--rs-k": kind.color } as CSSProperties}
            onClick={() => onToggleKind(kind.key)}
            onPointerEnter={() => onHoverKind(kind.key)}
            onPointerLeave={() => onHoverKind(null)}
            onFocus={() => onHoverKind(kind.key)}
            onBlur={() => onHoverKind(null)}
            onKeyDown={(e) => onKeyDown(e, idx)}
          >
            <span data-slot="reasoning-summary-kind-icon">
              <KindGlyph kindKey={kind.key} config={meta} />
            </span>
            <span className="min-w-0 flex-1 truncate" style={{ color: "var(--rs-ink)" }}>
              {kind.label}
            </span>
            <span className="shrink-0 font-medium" style={{ color: "var(--rs-strong)" }}>
              {formatDurationMs(kind.ms)}
            </span>
          </button>
        );
      })}
    </fieldset>
  );
}
