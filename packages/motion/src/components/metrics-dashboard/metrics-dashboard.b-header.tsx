import { Check, Download } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";
import { RANGE_KEYS, rangeShortLabel, rangeSubtitle } from "./metrics-dashboard.a-model.js";
import type {
  MetricsDashboardLabels,
  MetricsDashboardStyleVariant,
  MetricsRange,
} from "./metrics-dashboard.types.js";
import {
  metricsBarClass,
  metricsExportBtnClass,
  metricsRangeOptionClass,
  metricsRangeTrackClass,
  metricsTitleClass,
} from "./metrics-dashboard.variants.js";

export interface MetricsHeaderBarProps {
  title: string;
  site: string;
  range: MetricsRange;
  variant: MetricsDashboardStyleVariant;
  labels: MetricsDashboardLabels;
  exported: boolean;
  onRangeChange: (next: MetricsRange) => void;
  onExport: () => void;
}

function PeriodRangeGroup({
  range,
  variant,
  labels,
  onRangeChange,
}: Pick<MetricsHeaderBarProps, "range" | "variant" | "labels" | "onRangeChange">) {
  const groupId = useId();
  const reducedMotion = useReducedMotion();
  const transition = reducedMotion
    ? { duration: 0 }
    : variant === "classic"
      ? { type: "spring" as const, stiffness: 420, damping: 28 }
      : { duration: 0.34, ease: [0.32, 0.72, 0.24, 1] as const };

  return (
    <fieldset
      aria-label={labels.periodGroupLabel}
      className={`m-0 border-0 ${metricsRangeTrackClass(variant)}`}
    >
      {RANGE_KEYS.map((key) => {
        const active = range === key;
        return (
          <label key={key} className={metricsRangeOptionClass(active)}>
            <input
              type="radio"
              name={`md-range-${groupId}`}
              value={key}
              checked={active}
              onChange={() => onRangeChange(key)}
              className="peer sr-only"
            />
            {active ? (
              <motion.span
                layoutId={`md-range-thumb-${groupId}`}
                transition={transition}
                className="pointer-events-none absolute inset-0 -z-10 rounded-[6px] bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)] peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-offset-1 peer-focus-visible:outline-ring"
              />
            ) : null}
            <span>{rangeShortLabel(key, labels)}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

export function MetricsHeaderBar(props: MetricsHeaderBarProps) {
  const { title, site, range, variant, labels, exported, onRangeChange, onExport } = props;

  return (
    <header className={metricsBarClass(variant)}>
      <div className="min-w-0">
        <h2 className={metricsTitleClass(variant)}>{title}</h2>
        <p className="m-0 text-xs leading-4 text-muted-foreground">
          {site} · {rangeSubtitle(range, labels)}
        </p>
      </div>

      <div className="flex w-full items-center justify-between gap-2 @[460px]:w-auto @[460px]:justify-end">
        <PeriodRangeGroup
          range={range}
          variant={variant}
          labels={labels}
          onRangeChange={onRangeChange}
        />
        <button type="button" onClick={onExport} className={metricsExportBtnClass(variant)}>
          {exported ? (
            <Check className="size-3.5 text-success" strokeWidth={2} aria-hidden="true" />
          ) : (
            <Download
              className="size-3.5 text-muted-foreground"
              strokeWidth={1.6}
              aria-hidden="true"
            />
          )}
          <span aria-live="polite">{exported ? labels.exportedAction : labels.exportAction}</span>
        </button>
      </div>
    </header>
  );
}
