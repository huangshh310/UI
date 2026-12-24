import { useReducedMotion } from "motion/react";
import { type KeyboardEvent as ReactKeyboardEvent, useEffect, useRef, useState } from "react";
import { formatMetricValue, type KpiCardModel, METRIC_KEYS } from "./metrics-dashboard.a-model.js";
import type {
  MetricsDashboardLabels,
  MetricsDashboardStyleVariant,
  MetricsKey,
} from "./metrics-dashboard.types.js";
import {
  metricsDeltaBadgeClass,
  metricsKpiCardClass,
  metricsKpiValueClass,
} from "./metrics-dashboard.variants.js";

export interface MetricsKpiGridProps {
  cards: readonly KpiCardModel[];
  activeMetric: MetricsKey;
  currency: string;
  variant: MetricsDashboardStyleVariant;
  labels: MetricsDashboardLabels;
  chartPanelId: string;
  onSelectMetric: (metric: MetricsKey) => void;
}

function useAnimatedValue(target: number, reducedMotion: boolean): number {
  const [display, setDisplay] = useState(target);
  const fromRef = useRef(target);

  useEffect(() => {
    const startVal = fromRef.current;
    if (reducedMotion || Math.abs(target - startVal) < 0.001) {
      fromRef.current = target;
      return;
    }
    let rafId = 0;
    const startTs = performance.now();
    const duration = 420;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTs) / duration);
      const eased = 1 - (1 - progress) ** 3;
      const next = startVal + (target - startVal) * eased;
      fromRef.current = next;
      setDisplay(next);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion, target]);

  return reducedMotion ? target : display;
}

const nextMetricIndex = (key: string, index: number): number | undefined => {
  if (key === "ArrowRight" || key === "ArrowDown") return (index + 1) % METRIC_KEYS.length;
  if (key === "ArrowLeft" || key === "ArrowUp") {
    return (index - 1 + METRIC_KEYS.length) % METRIC_KEYS.length;
  }
  if (key === "Home") return 0;
  if (key === "End") return METRIC_KEYS.length - 1;
  return undefined;
};

interface KpiCardItemProps {
  card: KpiCardModel;
  active: boolean;
  currency: string;
  variant: MetricsDashboardStyleVariant;
  labels: MetricsDashboardLabels;
  chartPanelId: string;
  reducedMotion: boolean;
  tabRef: (el: HTMLButtonElement | null) => void;
  onSelect: () => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}

function KpiDeltaBadge({ card, labels }: { card: KpiCardModel; labels: MetricsDashboardLabels }) {
  if (!card.deltaLabel || !card.direction) return null;
  return (
    <span className={metricsDeltaBadgeClass(Boolean(card.good))}>
      <svg aria-hidden="true" viewBox="0 0 8 8" className="size-2 shrink-0 fill-current">
        {card.direction === "up" ? (
          <path d="M4 1.2 7.2 6.6H.8L4 1.2Z" />
        ) : (
          <path d="M4 6.8.8 1.4h6.4L4 6.8Z" />
        )}
      </svg>
      <span className="sr-only">
        {card.direction === "up" ? labels.deltaUpSr : labels.deltaDownSr}
      </span>
      <span>{card.deltaLabel}</span>
    </span>
  );
}

function KpiCardItem(props: KpiCardItemProps) {
  const { card, active, currency, variant, labels, chartPanelId, reducedMotion, tabRef } = props;
  const animated = useAnimatedValue(card.value, reducedMotion);

  return (
    <div
      data-md-kpi={card.key}
      data-dim={active ? undefined : "true"}
      className={metricsKpiCardClass(variant, active)}
    >
      <button
        ref={tabRef}
        type="button"
        role="tab"
        aria-selected={active}
        aria-controls={chartPanelId}
        tabIndex={active ? 0 : -1}
        onClick={props.onSelect}
        onKeyDown={props.onKeyDown}
        className="absolute inset-0 z-10 cursor-pointer appearance-none rounded-[inherit] border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="sr-only">{card.label}</span>
      </button>

      <span className="truncate text-[13px] leading-5 text-muted-foreground">{card.label}</span>
      <span className={metricsKpiValueClass(active)}>
        {formatMetricValue(card.key, animated, currency)}
      </span>
      <KpiDeltaBadge card={card} labels={labels} />
    </div>
  );
}

export function MetricsKpiGrid({
  cards,
  activeMetric,
  currency,
  variant,
  labels,
  chartPanelId,
  onSelectMetric,
}: MetricsKpiGridProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    const nextIdx = nextMetricIndex(event.key, index);
    if (nextIdx === undefined) return;
    event.preventDefault();
    const nextKey = METRIC_KEYS[nextIdx];
    if (!nextKey) return;
    onSelectMetric(nextKey);
    tabRefs.current[nextIdx]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={labels.regionLabel}
      className="grid grid-cols-2 gap-3 @[640px]:grid-cols-4"
    >
      {cards.map((card, index) => (
        <KpiCardItem
          key={card.key}
          card={card}
          active={card.key === activeMetric}
          currency={currency}
          variant={variant}
          labels={labels}
          chartPanelId={chartPanelId}
          reducedMotion={reducedMotion}
          tabRef={(el) => {
            tabRefs.current[index] = el;
          }}
          onSelect={() => onSelectMetric(card.key)}
          onKeyDown={(event) => handleKeyDown(event, index)}
        />
      ))}
    </div>
  );
}
