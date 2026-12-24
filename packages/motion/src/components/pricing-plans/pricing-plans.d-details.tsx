import { Check } from "lucide-react";
import type { CSSProperties } from "react";
import type {
  PricingFeatureItem,
  PricingIntegrationsMeta,
  PricingPlansLabels,
  PricingPlansStyleVariant,
} from "./pricing-plans.types.js";

function IntegrationIconStrip({
  items,
  variant,
}: {
  items: PricingIntegrationsMeta["items"];
  variant: PricingPlansStyleVariant;
}) {
  return (
    <div
      className={`mt-0.5 flex flex-wrap items-center ${variant === "classic" ? "gap-2" : "gap-1.5"}`}
    >
      {items.map((item) => {
        const style: CSSProperties | undefined = item.accent
          ? item.filled
            ? { backgroundColor: item.accent, color: "#ffffff" }
            : { color: item.accent }
          : undefined;
        return (
          <span
            key={item.name}
            title={item.name}
            aria-label={item.name}
            style={style}
            className={`inline-flex shrink-0 items-center justify-center rounded-[5px] shadow-[0_0_0_0.5px_var(--ui-border)] ${
              variant === "classic" ? "size-7 [&>svg]:size-3.5" : "size-5 [&>svg]:size-3"
            } ${item.filled ? "" : "bg-card text-foreground"}`}
          >
            {item.icon}
          </span>
        );
      })}
    </div>
  );
}

function IntegrationsBlock({
  integrations,
  variant,
  labels,
}: {
  integrations: PricingIntegrationsMeta;
  variant: PricingPlansStyleVariant;
  labels: PricingPlansLabels;
}) {
  const heading = integrations.heading ?? labels.integrationsHeading;
  const syncLabel = integrations.syncLabel ?? labels.nativeSyncLabel;

  return (
    <div className="mb-3.5 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[10px] leading-4 font-medium tracking-[0.05em] text-muted-foreground uppercase">
          {heading}
        </span>
        <span
          className={
            variant === "classic"
              ? "shrink-0 rounded bg-secondary px-1.5 py-0.5 text-[11px] leading-none font-medium text-muted-foreground"
              : "shrink-0 text-[11px] leading-4 text-muted-foreground"
          }
        >
          {integrations.cadence}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span
          title={syncLabel}
          className="inline-flex h-5 max-w-[60%] items-center truncate rounded bg-info-soft px-1.5 text-[11px] leading-4 font-medium text-info"
        >
          {syncLabel}
        </span>
        <span className="shrink-0 text-[11px] leading-4 text-muted-foreground tabular-nums">
          {integrations.selectionNote}
        </span>
      </div>
      <IntegrationIconStrip items={integrations.items} variant={variant} />
    </div>
  );
}

function FeatureChecklist({
  features,
  labels,
}: {
  features: readonly PricingFeatureItem[];
  labels: PricingPlansLabels;
}) {
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {features.map((feature) => (
        <li
          key={feature.label}
          data-included={feature.included ? "true" : undefined}
          className={`flex items-start gap-2 text-xs leading-4.5 ${
            feature.included ? "text-foreground" : "text-muted-foreground"
          }`}
        >
          {feature.included ? (
            <Check
              aria-hidden="true"
              strokeWidth={1.8}
              className="mt-0.5 size-3.5 shrink-0 text-foreground"
            />
          ) : (
            <span
              aria-hidden="true"
              className="mt-0.5 inline-flex size-3.5 shrink-0 items-center justify-center"
            >
              —
            </span>
          )}
          <span>
            {feature.included ? null : <span className="sr-only">{labels.featureExcludedSr}</span>}
            {feature.label}
          </span>
        </li>
      ))}
    </ul>
  );
}

export interface PricingCardDetailsProps {
  detailsId: string;
  expanded: boolean;
  integrations?: PricingIntegrationsMeta;
  features: readonly PricingFeatureItem[];
  variant: PricingPlansStyleVariant;
  labels: PricingPlansLabels;
}

export function PricingCardDetails({
  detailsId,
  expanded,
  integrations,
  features,
  variant,
  labels,
}: PricingCardDetailsProps) {
  return (
    <div
      id={detailsId}
      aria-hidden={!expanded}
      inert={!expanded ? true : undefined}
      className={`grid transition-[grid-template-rows,opacity] duration-[440ms] ease-(--ui-ease-standard) motion-reduce:transition-none ${
        expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      }`}
    >
      <div className="overflow-hidden">
        <div className="pt-3.5 shadow-[inset_0_0.5px_0_0_var(--ui-border)]">
          {integrations ? (
            <IntegrationsBlock integrations={integrations} variant={variant} labels={labels} />
          ) : null}
          <FeatureChecklist features={features} labels={labels} />
        </div>
      </div>
    </div>
  );
}
