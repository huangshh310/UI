"use client";

import { BookOpen, Building2, Pencil } from "lucide-react";
import type { ReactNode } from "react";
import {
  formatOnboardingReadyNumber,
  resolveReadyBrandMonogram,
} from "./onboarding-ready-screen.a-model.js";
import type {
  OnboardingReadyBrandSummary,
  OnboardingReadyScreenLabels,
  OnboardingReadySectionId,
  OnboardingReadySourceItem,
} from "./onboarding-ready-screen.types.js";
import {
  onboardingReadyCardClass,
  onboardingReadyEditBtnClass,
  onboardingReadyStatusPillVariants,
} from "./onboarding-ready-screen.variants.js";

export const ReadySummaryCardShell = ({
  sectionId,
  icon,
  title,
  description,
  labels,
  onEdit,
  children,
}: {
  sectionId: OnboardingReadySectionId;
  icon: ReactNode;
  title: string;
  description: string;
  labels: OnboardingReadyScreenLabels;
  onEdit?: (sectionId: OnboardingReadySectionId) => void;
  children: ReactNode;
}) => (
  <section
    data-slot="onboarding-ready-card"
    data-section={sectionId}
    className={onboardingReadyCardClass}
  >
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-2.5">
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
          {icon}
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="m-0 text-sm font-semibold text-foreground">{title}</h2>
          <p className="m-0 text-[11px] text-muted-foreground">{description}</p>
        </div>
      </div>
      <button
        type="button"
        aria-label={labels.editSectionAriaLabel(title)}
        data-slot="onboarding-ready-edit-section"
        onClick={() => onEdit?.(sectionId)}
        className={onboardingReadyEditBtnClass}
      >
        <Pencil className="size-3" aria-hidden="true" />
        {labels.editAction}
      </button>
    </div>
    <div className="flex flex-1 flex-col justify-between gap-2.5 border-t border-border pt-3">
      {children}
    </div>
  </section>
);

export const ReadyFieldTile = ({
  label,
  value,
  mono,
  spanFull,
}: {
  label: string;
  value: string;
  mono?: boolean;
  spanFull?: boolean;
}) => (
  <div
    className={
      spanFull
        ? "col-span-2 rounded-xl border border-border bg-background px-3 py-2"
        : "rounded-xl border border-border bg-background px-3 py-2"
    }
  >
    <dt className="text-[11px] text-muted-foreground">{label}</dt>
    <dd
      className={
        mono
          ? "m-0 mt-0.5 font-mono text-xs text-foreground"
          : "m-0 mt-0.5 font-medium text-foreground"
      }
    >
      {value}
    </dd>
  </div>
);

const resolveSourceBadge = (
  status: OnboardingReadySourceItem["status"],
  labels: OnboardingReadyScreenLabels,
): { tone: "success" | "warning" | "muted"; text: string } => {
  if (status === "syncing") return { tone: "warning", text: labels.sourceStatusSyncing };
  if (status === "attention") return { tone: "warning", text: labels.sourceStatusAttention };
  return { tone: "success", text: labels.sourceStatusReady };
};

const ReadySourceListRow = ({
  item,
  labels,
  formatValue,
}: {
  item: OnboardingReadySourceItem;
  labels: OnboardingReadyScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const badge = resolveSourceBadge(item.status, labels);
  const metaParts = [
    item.kind,
    item.itemCount !== undefined
      ? labels.sourceItemsCount(formatOnboardingReadyNumber(item.itemCount, formatValue))
      : undefined,
  ].filter(Boolean);

  return (
    <li className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-2 text-xs">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate font-medium text-foreground">{item.name}</span>
        <span className="text-[11px] text-muted-foreground">{metaParts.join(" · ")}</span>
      </div>
      <span className={onboardingReadyStatusPillVariants({ tone: badge.tone })}>{badge.text}</span>
    </li>
  );
};

export const ReadySourcesCard = ({
  sources,
  labels,
  formatValue,
  onEdit,
}: {
  sources: readonly OnboardingReadySourceItem[];
  labels: OnboardingReadyScreenLabels;
  formatValue?: (value: number) => string;
  onEdit?: (sectionId: OnboardingReadySectionId) => void;
}) => (
  <ReadySummaryCardShell
    sectionId="sources"
    icon={<BookOpen className="size-4" aria-hidden="true" />}
    title={labels.sourcesCardTitle}
    description={labels.sourcesCardDescription}
    labels={labels}
    onEdit={onEdit}
  >
    {sources.length === 0 ? (
      <p className="m-0 text-xs text-muted-foreground">{labels.sourcesEmptyHint}</p>
    ) : (
      <>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {sources.map((item) => (
            <ReadySourceListRow
              key={item.id}
              item={item}
              labels={labels}
              formatValue={formatValue}
            />
          ))}
        </ul>
        <p className="m-0 text-[11px] text-muted-foreground">
          {labels.sourcesCountSummary(formatOnboardingReadyNumber(sources.length, formatValue))}
        </p>
      </>
    )}
  </ReadySummaryCardShell>
);

export const ReadyBrandCard = ({
  brand,
  labels,
  onEdit,
}: {
  brand?: OnboardingReadyBrandSummary;
  labels: OnboardingReadyScreenLabels;
  onEdit?: (sectionId: OnboardingReadySectionId) => void;
}) => (
  <ReadySummaryCardShell
    sectionId="brand"
    icon={<Building2 className="size-4" aria-hidden="true" />}
    title={labels.brandCardTitle}
    description={labels.brandCardDescription}
    labels={labels}
    onEdit={onEdit}
  >
    {!brand ? (
      <p className="m-0 text-xs text-muted-foreground">{labels.brandEmptyHint}</p>
    ) : (
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-3">
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary font-mono text-sm font-semibold text-primary-foreground"
          >
            {resolveReadyBrandMonogram(brand.name, brand.monogram)}
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate text-sm font-semibold text-foreground">{brand.name}</span>
            {brand.tagline && (
              <span className="truncate text-[11px] text-muted-foreground">{brand.tagline}</span>
            )}
          </div>
        </div>
        <dl className="m-0 grid grid-cols-2 gap-2.5 text-xs">
          <ReadyFieldTile label={labels.brandNameField} value={brand.name} />
          <ReadyFieldTile label={labels.brandShortNameField} value={brand.shortName} />
          {brand.domain && (
            <ReadyFieldTile label={labels.brandDomainField} value={brand.domain} mono spanFull />
          )}
        </dl>
      </div>
    )}
  </ReadySummaryCardShell>
);
