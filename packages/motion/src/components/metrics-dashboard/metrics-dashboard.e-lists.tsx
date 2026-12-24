import { type BreakdownRowModel, formatCurrencyValue } from "./metrics-dashboard.a-model.js";
import type {
  MetricsDashboardLabels,
  MetricsDashboardStyleVariant,
} from "./metrics-dashboard.types.js";
import { metricsListUnitClass, metricsSurfaceCardClass } from "./metrics-dashboard.variants.js";

interface BreakdownPanelProps {
  title: string;
  rows: readonly BreakdownRowModel[];
  currency: string;
  variant: MetricsDashboardStyleVariant;
  labels: MetricsDashboardLabels;
  embedded: boolean;
}

function BreakdownPanel({ title, rows, currency, variant, labels, embedded }: BreakdownPanelProps) {
  return (
    <div
      className={
        embedded
          ? "flex min-w-0 flex-col px-5 py-4 @[520px]:px-6 @[520px]:py-5"
          : `${metricsSurfaceCardClass(variant)} px-5 py-4`
      }
    >
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h3 className="m-0 text-[13px] leading-5 font-medium text-foreground">{title}</h3>
        <span className={metricsListUnitClass(variant)}>{labels.breakdownUnitLabel}</span>
      </div>

      {rows.length === 0 ? (
        <p className="m-0 py-4 text-center text-xs text-muted-foreground">
          {labels.emptyListLabel}
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {rows.map((row) => (
            <li
              key={row.name}
              className="relative flex min-h-8 items-center justify-between gap-3 overflow-hidden px-2.5 text-[13px] leading-5 [@media(pointer:coarse)]:min-h-10"
            >
              <span
                aria-hidden="true"
                style={{ width: `${row.widthPercent}%` }}
                className={`pointer-events-none absolute inset-y-0 left-0 bg-signal/8 transition-[width] duration-[600ms] ease-(--ui-ease-standard) motion-reduce:transition-none ${
                  variant === "classic" ? "rounded-lg" : "rounded-[6px]"
                }`}
              />
              <span className="relative z-10 truncate text-foreground">{row.name}</span>
              <span className="relative z-10 shrink-0 font-medium text-foreground tabular-nums">
                {formatCurrencyValue(row.amount, currency, 0)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export interface MetricsBreakdownListsProps {
  products: readonly BreakdownRowModel[];
  channels: readonly BreakdownRowModel[];
  currency: string;
  variant: MetricsDashboardStyleVariant;
  labels: MetricsDashboardLabels;
}

export function MetricsBreakdownLists({
  products,
  channels,
  currency,
  variant,
  labels,
}: MetricsBreakdownListsProps) {
  if (variant === "classic") {
    return (
      <div className="grid grid-cols-1 divide-y divide-border border-t border-border @[640px]:grid-cols-2 @[640px]:divide-x @[640px]:divide-y-0">
        <BreakdownPanel
          title={labels.productsTitle}
          rows={products}
          currency={currency}
          variant={variant}
          labels={labels}
          embedded
        />
        <BreakdownPanel
          title={labels.channelsTitle}
          rows={channels}
          currency={currency}
          variant={variant}
          labels={labels}
          embedded
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 @[640px]:grid-cols-2">
      <BreakdownPanel
        title={labels.productsTitle}
        rows={products}
        currency={currency}
        variant={variant}
        labels={labels}
        embedded={false}
      />
      <BreakdownPanel
        title={labels.channelsTitle}
        rows={channels}
        currency={currency}
        variant={variant}
        labels={labels}
        embedded={false}
      />
    </div>
  );
}
