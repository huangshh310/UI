import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";
import type {
  MetricsChartKind,
  MetricsDashboardLabels,
  MetricsDashboardStyleVariant,
} from "./metrics-dashboard.types.js";
import { metricsKindTrackClass } from "./metrics-dashboard.variants.js";

const CHART_KINDS: readonly MetricsChartKind[] = ["area", "bar"];

function ChartKindIcon({ item }: { item: MetricsChartKind }) {
  if (item === "area") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="size-3.5 fill-none stroke-current"
        strokeWidth="1.5"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M2 11.5 6 7l3 2.5 5-5.5" />
        <circle cx="6" cy="7" r="1.2" className="fill-current stroke-none" />
        <circle cx="9" cy="9.5" r="1.2" className="fill-current stroke-none" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 fill-current">
      <rect x="2" y="8" width="2.2" height="5.5" rx="0.6" />
      <rect x="5.4" y="5" width="2.2" height="8.5" rx="0.6" />
      <rect x="8.8" y="6.8" width="2.2" height="6.7" rx="0.6" />
      <rect x="12.2" y="3" width="2.2" height="10.5" rx="0.6" />
    </svg>
  );
}

interface ChartKindSwitchProps {
  kind: MetricsChartKind;
  variant: MetricsDashboardStyleVariant;
  labels: MetricsDashboardLabels;
  onChange: (next: MetricsChartKind) => void;
}

export function ChartKindSwitch({ kind, variant, labels, onChange }: ChartKindSwitchProps) {
  const groupId = useId();
  const reducedMotion = useReducedMotion();
  const transition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.28, ease: [0.32, 0.72, 0.24, 1] as const };

  return (
    <fieldset
      aria-label={labels.chartTypeGroupLabel}
      className={`m-0 border-0 ${metricsKindTrackClass(variant)}`}
    >
      {CHART_KINDS.map((item) => {
        const active = kind === item;
        return (
          <label
            key={item}
            className={`relative z-10 inline-flex size-6 cursor-pointer items-center justify-center rounded-md transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none [@media(pointer:coarse)]:size-8 ${
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <input
              type="radio"
              name={`md-kind-${groupId}`}
              value={item}
              checked={active}
              aria-label={item === "area" ? labels.chartTypeArea : labels.chartTypeBar}
              onChange={() => onChange(item)}
              className="peer sr-only"
            />
            {active ? (
              <motion.span
                layoutId={`md-kind-thumb-${groupId}`}
                transition={transition}
                className="pointer-events-none absolute inset-0 -z-10 rounded-[5px] bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)] peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-offset-1 peer-focus-visible:outline-ring"
              />
            ) : null}
            <ChartKindIcon item={item} />
          </label>
        );
      })}
    </fieldset>
  );
}

export function CompareToggle({
  checked,
  disabled,
  labels,
  onChange,
}: {
  checked: boolean;
  disabled: boolean;
  labels: MetricsDashboardLabels;
  onChange: (next: boolean) => void;
}) {
  return (
    <label
      className={`inline-flex items-center gap-2 text-xs text-muted-foreground select-none ${
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:text-foreground"
      }`}
    >
      <span className="relative inline-flex h-4 w-7 shrink-0 items-center">
        <input
          type="checkbox"
          role="switch"
          aria-checked={checked}
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
          className="peer sr-only"
        />
        <span className="h-4 w-7 rounded-full bg-border transition-colors duration-(--ui-duration-fast) peer-checked:bg-signal peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring motion-reduce:transition-none" />
        <span className="pointer-events-none absolute left-0.5 size-3 rounded-full bg-card shadow-xs transition-transform duration-(--ui-duration-fast) peer-checked:translate-x-3 motion-reduce:transition-none" />
      </span>
      <span className="hidden @[640px]:inline">{labels.compareFullLabel}</span>
      <span className="@[640px]:hidden">{labels.compareShortLabel}</span>
    </label>
  );
}

export function ChartLegend({
  metricName,
  variant,
  showCompare,
  previousLabel,
}: {
  metricName: string;
  variant: MetricsDashboardStyleVariant;
  showCompare: boolean;
  previousLabel: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="inline-flex items-center gap-2 text-[13px] font-medium text-foreground">
        {variant === "classic" ? (
          <span className="h-[2.5px] w-3.5 rounded-full bg-signal" aria-hidden="true" />
        ) : (
          <span
            className="size-2 rounded-full border-[1.5px] border-signal bg-transparent"
            aria-hidden="true"
          />
        )}
        {metricName}
      </span>
      {showCompare ? (
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <span
            className="h-0 w-3 border-t border-dashed border-muted-foreground"
            aria-hidden="true"
          />
          {previousLabel}
        </span>
      ) : null}
    </div>
  );
}
