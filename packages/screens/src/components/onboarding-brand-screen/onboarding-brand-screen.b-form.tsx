"use client";

import { cn } from "@matt-ui/utils";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useId } from "react";
import { resolveBrandStepProgress } from "./onboarding-brand-screen.a-model.js";
import {
  BrandAliasChips,
  BrandAliasInputRow,
  BrandRecommendedAliases,
} from "./onboarding-brand-screen.b-aliases.js";
import type {
  OnboardingBrandScreenLabels,
  OnboardingBrandValue,
} from "./onboarding-brand-screen.types.js";
import {
  onboardingBrandInputClass,
  onboardingBrandPrimaryBtnClass,
  onboardingBrandSecondaryBtnClass,
  onboardingBrandTextareaClass,
} from "./onboarding-brand-screen.variants.js";

const BrandFormHeader = ({
  stepBadge,
  title,
  subtitle,
  labels,
}: {
  stepBadge?: string;
  title?: string;
  subtitle?: string;
  labels: OnboardingBrandScreenLabels;
}) => {
  const badgeText = stepBadge ?? labels.defaultStepBadge;
  const progress = resolveBrandStepProgress(badgeText);
  return (
    <header className="flex flex-col gap-3">
      <div aria-hidden="true" className="h-[3px] w-full overflow-hidden rounded-full bg-secondary">
        <div
          style={{ width: `${progress}%` }}
          className="h-full rounded-full bg-primary transition-[width] duration-(--ui-duration-normal) motion-reduce:transition-none"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="w-fit rounded-[5px] bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
          {badgeText}
        </span>
        <h2 className="m-0 text-lg font-semibold tracking-tight text-foreground">
          {title ?? labels.defaultTitle}
        </h2>
        {subtitle && (
          <p className="m-0 text-xs leading-relaxed text-muted-foreground">{subtitle}</p>
        )}
      </div>
    </header>
  );
};

const BrandCompanyField = ({
  companyName,
  nameError,
  labels,
  onCompanyNameChange,
}: {
  companyName: string;
  nameError: string;
  labels: OnboardingBrandScreenLabels;
  onCompanyNameChange: (value: string) => void;
}) => {
  const companyId = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={companyId} className="text-xs font-medium text-foreground">
        {labels.companyNameLabel}
      </label>
      <input
        id={companyId}
        type="text"
        value={companyName}
        onChange={(event) => onCompanyNameChange(event.target.value)}
        placeholder={labels.companyNamePlaceholder}
        aria-invalid={nameError ? true : undefined}
        className={onboardingBrandInputClass}
      />
      {nameError && (
        <p
          role="alert"
          className="m-0 rounded-lg bg-destructive/12 px-3 py-1.5 text-xs text-destructive"
        >
          {nameError}
        </p>
      )}
    </div>
  );
};

const BrandGreetingField = ({
  greeting,
  labels,
  onGreetingChange,
}: {
  greeting: string;
  labels: OnboardingBrandScreenLabels;
  onGreetingChange: (value: string) => void;
}) => {
  const greetingId = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={greetingId} className="text-xs font-medium text-foreground">
        {labels.greetingLabel}
      </label>
      <textarea
        id={greetingId}
        rows={2}
        value={greeting}
        onChange={(event) => onGreetingChange(event.target.value)}
        placeholder={labels.greetingPlaceholder}
        className={onboardingBrandTextareaClass}
      />
    </div>
  );
};

const BrandFormFooter = ({
  labels,
  onBack,
  onContinue,
}: {
  labels: OnboardingBrandScreenLabels;
  onBack?: () => void;
  onContinue: () => void;
}) => (
  <footer className="mt-auto flex flex-wrap items-center gap-2.5 border-t border-border/60 pt-4">
    <button
      type="button"
      onClick={onBack}
      className={cn(onboardingBrandSecondaryBtnClass, "h-10 px-3.5")}
    >
      <ArrowLeft className="size-3.5" aria-hidden="true" />
      <span>{labels.backAction}</span>
    </button>
    <button
      type="button"
      onClick={onContinue}
      className={cn(onboardingBrandPrimaryBtnClass, "flex-1")}
    >
      <span>{labels.continueAction}</span>
      <ArrowRight className="size-3.5" aria-hidden="true" />
    </button>
  </footer>
);

export interface OnboardingBrandFormPaneProps {
  stepBadge?: string;
  title?: string;
  subtitle?: string;
  sourceDomain?: string;
  brand: OnboardingBrandValue;
  recommendedAliases: readonly string[];
  aliasInput: string;
  aliasError: string;
  nameError: string;
  labels: OnboardingBrandScreenLabels;
  onCompanyNameChange: (value: string) => void;
  onGreetingChange: (value: string) => void;
  onAliasInputChange: (value: string) => void;
  onAddAlias: () => void;
  onAdoptAlias: (alias: string) => void;
  onRemoveAlias: (alias: string) => void;
  onBack?: () => void;
  onContinue: () => void;
}

export const OnboardingBrandFormPane = (p: OnboardingBrandFormPaneProps) => (
  <section
    data-slot="onboarding-brand-form-pane"
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className="box-border flex min-h-0 min-w-0 flex-col overflow-y-auto border-b border-border/60 bg-card p-5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[880px]:border-r @[880px]:border-b-0 @[880px]:p-8"
  >
    <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col gap-5">
      <BrandFormHeader
        stepBadge={p.stepBadge}
        title={p.title}
        subtitle={p.subtitle}
        labels={p.labels}
      />
      <BrandCompanyField
        companyName={p.brand.companyName}
        nameError={p.nameError}
        labels={p.labels}
        onCompanyNameChange={p.onCompanyNameChange}
      />
      <div className="flex flex-col gap-2.5">
        <BrandAliasInputRow
          aliasInput={p.aliasInput}
          aliasError={p.aliasError}
          labels={p.labels}
          onAliasInputChange={p.onAliasInputChange}
          onAddAlias={p.onAddAlias}
        />
        <BrandAliasChips aliases={p.brand.aliases} labels={p.labels} onRemove={p.onRemoveAlias} />
        <BrandRecommendedAliases
          recommendedAliases={p.recommendedAliases}
          currentAliases={p.brand.aliases}
          sourceDomain={p.sourceDomain}
          labels={p.labels}
          onAdopt={p.onAdoptAlias}
        />
      </div>
      <BrandGreetingField
        greeting={p.brand.greeting ?? ""}
        labels={p.labels}
        onGreetingChange={p.onGreetingChange}
      />
      <BrandFormFooter labels={p.labels} onBack={p.onBack} onContinue={p.onContinue} />
    </div>
  </section>
);
