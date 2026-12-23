"use client";

import { Bot, MessageSquare, Tag } from "lucide-react";
import { useId } from "react";
import { deriveBrandMonogram, formatBrandNumber } from "./onboarding-brand-screen.a-model.js";
import type {
  OnboardingBrandScreenLabels,
  OnboardingBrandValue,
} from "./onboarding-brand-screen.types.js";
import { onboardingBrandPreviewCardClass } from "./onboarding-brand-screen.variants.js";

export interface OnboardingBrandPreviewPaneProps {
  brand: OnboardingBrandValue;
  samplePrompt?: string;
  labels: OnboardingBrandScreenLabels;
  formatValue?: (value: number) => string;
}

const BrandPreviewIdentity = ({
  brand,
  displayName,
  labels,
}: {
  brand: OnboardingBrandValue;
  displayName: string;
  labels: OnboardingBrandScreenLabels;
}) => (
  <div className="flex items-center gap-3">
    <span
      data-slot="onboarding-brand-monogram"
      aria-hidden="true"
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary font-mono text-sm font-semibold text-primary-foreground"
    >
      {deriveBrandMonogram(brand)}
    </span>
    <div className="min-w-0">
      <h2
        data-slot="onboarding-brand-preview-name"
        className="m-0 truncate text-base font-semibold text-foreground"
      >
        {displayName}
      </h2>
      <p className="m-0 mt-0.5 truncate text-xs text-muted-foreground">
        {brand.assistantTitle ?? `${displayName} · ${labels.previewAssistantSuffix}`}
      </p>
    </div>
  </div>
);

const BrandPreviewAliases = ({
  aliases,
  labels,
  formatValue,
}: {
  aliases: readonly string[];
  labels: OnboardingBrandScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex flex-col gap-2 border-t border-border/60 pt-3.5">
    <div className="flex items-center justify-between gap-2">
      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
        <Tag className="size-3" aria-hidden="true" />
        <span>{labels.previewAliasesHeading}</span>
      </span>
      <span className="font-mono text-[11px] text-muted-foreground">
        {labels.previewAliasCount(formatBrandNumber(aliases.length, formatValue))}
      </span>
    </div>
    {aliases.length === 0 ? (
      <p className="m-0 text-xs text-muted-foreground">{labels.previewAliasesEmpty}</p>
    ) : (
      <div data-slot="onboarding-brand-preview-aliases" className="flex flex-wrap gap-1.5">
        {aliases.map((alias) => (
          <span
            key={alias}
            className="rounded-[5px] bg-secondary/75 px-2 py-0.5 text-[11px] font-medium text-foreground"
          >
            {alias}
          </span>
        ))}
      </div>
    )}
  </div>
);

const BrandPreviewGreeting = ({
  greetingText,
  promptText,
  labels,
}: {
  greetingText: string;
  promptText: string;
  labels: OnboardingBrandScreenLabels;
}) => (
  <div className="flex flex-col gap-2 border-t border-border/60 pt-3.5">
    <div
      data-slot="onboarding-brand-preview-greeting"
      className="rounded-xl bg-secondary/35 px-3.5 py-3 text-xs leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      {greetingText}
    </div>
    <div className="flex items-start gap-2 rounded-xl bg-secondary/50 px-3 py-2 text-[11px] text-muted-foreground">
      <MessageSquare className="mt-0.5 size-3.5 shrink-0 text-info" aria-hidden="true" />
      <div className="min-w-0">
        <span className="font-medium text-foreground">{labels.previewSampleHeading}：</span>
        <span>{promptText}</span>
      </div>
    </div>
  </div>
);

export const OnboardingBrandPreviewPane = ({
  brand,
  samplePrompt,
  labels,
  formatValue,
}: OnboardingBrandPreviewPaneProps) => {
  const regionId = useId();
  const displayName = brand.companyName.trim() || labels.previewDefaultName;
  const greetingText = brand.greeting?.trim() || labels.previewDefaultGreeting(displayName);
  const highlightAlias = brand.aliases[0] ?? displayName;
  const promptText = samplePrompt?.trim() || labels.previewSampleFallback(highlightAlias);

  return (
    <section
      data-slot="onboarding-brand-preview-pane"
      aria-label={`${labels.previewBadge} (${regionId})`}
      className="box-border flex min-h-0 min-w-0 flex-1 flex-col items-center justify-center gap-4 bg-secondary/35 p-5 @[880px]:p-8"
    >
      <article
        data-slot="onboarding-brand-preview-card"
        className={onboardingBrandPreviewCardClass}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-[5px] bg-success/12 px-2 py-0.5 text-[11px] font-medium text-success">
            <Bot className="size-3" aria-hidden="true" />
            <span>{labels.previewBadge}</span>
          </span>
        </div>
        <BrandPreviewIdentity brand={brand} displayName={displayName} labels={labels} />
        <BrandPreviewAliases aliases={brand.aliases} labels={labels} formatValue={formatValue} />
        <BrandPreviewGreeting greetingText={greetingText} promptText={promptText} labels={labels} />
      </article>
    </section>
  );
};
