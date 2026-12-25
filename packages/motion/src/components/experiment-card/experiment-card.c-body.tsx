"use client";

import { cn } from "@matt-ui/utils";
import { useRef, type KeyboardEvent, type ReactNode } from "react";
import {
  buildVariantMetrics,
  computeMaxMetricValue,
  findControlVariant,
  formatLift,
  formatMetricValue,
  formatVariantFootnote,
  getMetricValue,
  type VariantMetricInput,
} from "./experiment-card.a-math.js";
import type {
  ExperimentAction,
  ExperimentCardLabels,
  ExperimentMetric,
  ExperimentVariant,
} from "./experiment-card.types.js";
import {
  ecActionBtn,
  ecBarFill,
  ecBarTrack,
  ecFooter,
  ecLiftBadge,
  ecMetricBtn,
  ecMetricSlider,
  ecVariantBadge,
  ecVariantBtn,
  LIFT_SENTIMENT_CLASSES,
} from "./experiment-card.variants.js";

const CheckIcon = () => (
  <svg viewBox="0 0 12 12" fill="none" className="size-3" aria-hidden="true">
    <path
      d="M2.5 6.3 4.9 8.6 9.5 3.6"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function moveMetricFocus(
  idx: number,
  e: KeyboardEvent<HTMLButtonElement>,
  metrics: readonly ExperimentMetric[],
  refs: (HTMLButtonElement | null)[],
  onSelect: (id: string) => void,
) {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  e.preventDefault();
  const nextIdx = (idx + (e.key === "ArrowRight" ? 1 : -1) + metrics.length) % metrics.length;
  const target = metrics[nextIdx];
  if (!target) return;
  onSelect(target.id);
  refs[nextIdx]?.focus();
}

interface MetricSwitcherProps {
  metrics: readonly ExperimentMetric[];
  activeMetricId: string;
  legend: string;
  onSelectMetric: (id: string) => void;
}

const MetricSwitcher = (p: MetricSwitcherProps) => {
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  if (p.metrics.length <= 1) return null;
  const activeIdx = Math.max(
    0,
    p.metrics.findIndex((m) => m.id === p.activeMetricId),
  );
  const sliderStyle = {
    width: `calc((100% - 4px) / ${p.metrics.length})`,
    transform: `translateX(${activeIdx * 100}%)`,
  };
  return (
    <fieldset data-slot="experiment-card-metrics" className="m-0 min-w-0 border-0 px-3 pt-2.5 pb-1">
      <legend className="sr-only">{p.legend}</legend>
      <div
        style={{ gridTemplateColumns: `repeat(${p.metrics.length}, minmax(0, 1fr))` }}
        className="relative grid rounded-lg bg-muted/80 p-0.5"
      >
        <span aria-hidden="true" style={sliderStyle} className={ecMetricSlider} />
        {p.metrics.map((m, idx) => (
          <button
            key={m.id}
            ref={(n) => {
              btnRefs.current[idx] = n;
            }}
            type="button"
            aria-pressed={m.id === p.activeMetricId}
            onClick={() => p.onSelectMetric(m.id)}
            onKeyDown={(e) => moveMetricFocus(idx, e, p.metrics, btnRefs.current, p.onSelectMetric)}
            className={cn(
              ecMetricBtn,
              m.id === p.activeMetricId
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {m.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
};

interface VariantRowProps extends VariantMetricInput {
  displayValue: number;
  isHot: boolean;
  isDimmed: boolean;
  baselineLabel: string;
  onToggleWinner: (id: string) => void;
  onHoverVariant: (id: string | null) => void;
}

const VariantRow = (p: VariantRowProps) => {
  const m = buildVariantMetrics(p);
  const rowCls = cn(
    ecVariantBtn,
    p.isHot ? "bg-muted/75" : "hover:bg-muted/60",
    p.isDimmed && "opacity-55",
  );
  return (
    <button
      type="button"
      data-slot="experiment-card-variant"
      data-variant={p.variant.id}
      aria-pressed={p.isWinner}
      onClick={() => p.onToggleWinner(p.variant.id)}
      onMouseEnter={() => p.onHoverVariant(p.variant.id)}
      onMouseLeave={() => p.onHoverVariant(null)}
      onFocus={() => p.onHoverVariant(p.variant.id)}
      onBlur={() => p.onHoverVariant(null)}
      className={rowCls}
    >
      <span
        aria-hidden="true"
        style={m.badgeStyle}
        className={cn(ecVariantBadge, !p.isWinner && "text-foreground")}
      >
        {p.isWinner ? <CheckIcon /> : p.variant.key}
      </span>
      <span className="truncate text-xs font-medium text-foreground">{p.variant.name}</span>
      <span
        data-slot="experiment-card-value"
        className="font-mono text-xs font-medium text-foreground tabular-nums"
      >
        {formatMetricValue(p.displayValue, p.metric)}
      </span>
      <span
        data-slot="experiment-card-lift"
        data-sentiment={m.sentiment}
        className={cn(ecLiftBadge, LIFT_SENTIMENT_CLASSES[m.sentiment])}
      >
        {p.isControl ? p.baselineLabel : formatLift(m.lift)}
      </span>
      <span className={cn("col-span-3 col-start-2", ecBarTrack)} aria-hidden="true">
        <span
          style={{ backgroundColor: m.color, transform: `scaleX(${m.barRatio})` }}
          className={ecBarFill}
        />
      </span>
    </button>
  );
};

const FooterBar = ({
  outputText,
  selectedWinner,
  action,
}: {
  outputText: ReactNode;
  selectedWinner?: ExperimentVariant;
  action?: ExperimentAction;
}) => {
  const label =
    selectedWinner && action
      ? typeof action.label === "function"
        ? action.label(selectedWinner)
        : action.label
      : null;
  return (
    <div data-slot="experiment-card-footer" className={ecFooter}>
      <output className="min-w-0 truncate">{outputText}</output>
      {selectedWinner && action && label && (
        <button
          type="button"
          data-slot="experiment-card-action"
          onClick={() => action.onClick(selectedWinner)}
          className={ecActionBtn}
        >
          {label}
        </button>
      )}
    </div>
  );
};

export interface ExperimentCardBodyProps {
  variants: readonly ExperimentVariant[];
  metrics: readonly ExperimentMetric[];
  activeMetric: ExperimentMetric;
  displayedValues: Record<string, number>;
  winnerId: string | null;
  hoveredId: string | null;
  hint?: ReactNode;
  action?: ExperimentAction;
  labels: ExperimentCardLabels;
  onSelectMetric: (id: string) => void;
  onToggleWinner: (id: string) => void;
  onHoverVariant: (id: string | null) => void;
}

export const ExperimentCardBody = (p: ExperimentCardBodyProps) => {
  const control = findControlVariant(p.variants);
  const controlVal = control ? getMetricValue(control, p.activeMetric.id) : 0;
  const maxVal = computeMaxMetricValue(p.variants, p.activeMetric.id);
  const selectedWinner = p.winnerId ? p.variants.find((v) => v.id === p.winnerId) : undefined;
  const focused = p.hoveredId ? p.variants.find((v) => v.id === p.hoveredId) : selectedWinner;
  const outputText = focused
    ? formatVariantFootnote(focused, p.activeMetric.id, focused.id === control?.id, p.labels)
    : (p.hint ?? p.labels.pickWinnerHint);
  return (
    <div data-slot="experiment-card-body" className="border-t border-border/70">
      <MetricSwitcher
        metrics={p.metrics}
        activeMetricId={p.activeMetric.id}
        legend={p.labels.metricsGroup}
        onSelectMetric={p.onSelectMetric}
      />
      <fieldset
        data-slot="experiment-card-variants"
        className="m-0 grid min-w-0 gap-0.5 border-0 px-2 py-2"
      >
        <legend className="sr-only">{p.labels.variantsGroup}</legend>
        {p.variants.map((variant, index) => (
          <VariantRow
            key={variant.id}
            variant={variant}
            index={index}
            metric={p.activeMetric}
            displayValue={
              p.displayedValues[variant.id] ?? getMetricValue(variant, p.activeMetric.id)
            }
            maxValue={maxVal}
            controlValue={controlVal}
            isControl={variant.id === control?.id}
            isWinner={p.winnerId === variant.id}
            isHot={p.hoveredId === variant.id}
            isDimmed={p.hoveredId !== null && p.hoveredId !== variant.id}
            baselineLabel={p.labels.baseline}
            onToggleWinner={p.onToggleWinner}
            onHoverVariant={p.onHoverVariant}
          />
        ))}
      </fieldset>
      <FooterBar outputText={outputText} selectedWinner={selectedWinner} action={p.action} />
    </div>
  );
};
