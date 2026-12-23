"use client";

import { Plus, Sparkles, X } from "lucide-react";
import { useId } from "react";
import { hasBrandAlias } from "./onboarding-brand-screen.a-model.js";
import type { OnboardingBrandScreenLabels } from "./onboarding-brand-screen.types.js";
import {
  onboardingBrandAdoptBtnClass,
  onboardingBrandChipClass,
  onboardingBrandInputClass,
  onboardingBrandSecondaryBtnClass,
} from "./onboarding-brand-screen.variants.js";

export const BrandAliasChips = ({
  aliases,
  labels,
  onRemove,
}: {
  aliases: readonly string[];
  labels: OnboardingBrandScreenLabels;
  onRemove: (alias: string) => void;
}) => {
  if (aliases.length === 0) return null;
  return (
    <ul
      data-slot="onboarding-brand-alias-chips"
      className="m-0 flex list-none flex-wrap gap-1.5 p-0"
    >
      {aliases.map((alias) => (
        <li key={alias} className={onboardingBrandChipClass}>
          <span className="truncate">{alias}</span>
          <button
            type="button"
            aria-label={labels.removeAliasLabel(alias)}
            onClick={() => onRemove(alias)}
            className="box-border inline-flex size-4 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[4px] border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-card hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none"
          >
            <X className="size-3" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
};

const BrandRecommendedButtons = ({
  remaining,
  labels,
  onAdopt,
}: {
  remaining: readonly string[];
  labels: OnboardingBrandScreenLabels;
  onAdopt: (alias: string) => void;
}) => {
  if (remaining.length === 0) {
    return <p className="m-0 text-xs text-muted-foreground">{labels.recommendedAllAdopted}</p>;
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {remaining.map((alias) => (
        <button
          key={alias}
          type="button"
          aria-label={labels.adoptAliasLabel(alias)}
          onClick={() => onAdopt(alias)}
          className={onboardingBrandAdoptBtnClass}
        >
          <Plus className="size-3 text-info" aria-hidden="true" />
          <span>{alias}</span>
        </button>
      ))}
    </div>
  );
};

export const BrandRecommendedAliases = ({
  recommendedAliases,
  currentAliases,
  sourceDomain,
  labels,
  onAdopt,
}: {
  recommendedAliases: readonly string[];
  currentAliases: readonly string[];
  sourceDomain?: string;
  labels: OnboardingBrandScreenLabels;
  onAdopt: (alias: string) => void;
}) => {
  if (recommendedAliases.length === 0) return null;
  const remaining = recommendedAliases.filter((alias) => !hasBrandAlias(currentAliases, alias));
  return (
    <div
      data-slot="onboarding-brand-recommended"
      className="flex flex-col gap-2 rounded-xl bg-secondary/45 p-3 shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
          <Sparkles className="size-3.5 text-info" aria-hidden="true" />
          <span>{labels.recommendedHeading}</span>
        </span>
        {sourceDomain && (
          <span className="font-mono text-[11px] text-muted-foreground">
            {labels.recommendedFromDomain(sourceDomain)}
          </span>
        )}
      </div>
      <BrandRecommendedButtons remaining={remaining} labels={labels} onAdopt={onAdopt} />
    </div>
  );
};

const BrandAliasErrorNotice = ({ message }: { message: string }) =>
  message ? (
    <p
      role="alert"
      className="m-0 rounded-lg bg-destructive/12 px-3 py-1.5 text-xs text-destructive"
    >
      {message}
    </p>
  ) : null;

export const BrandAliasInputRow = ({
  aliasInput,
  aliasError,
  labels,
  onAliasInputChange,
  onAddAlias,
}: {
  aliasInput: string;
  aliasError: string;
  labels: OnboardingBrandScreenLabels;
  onAliasInputChange: (value: string) => void;
  onAddAlias: () => void;
}) => {
  const aliasInputId = useId();
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-0.5">
        <label htmlFor={aliasInputId} className="text-xs font-medium text-foreground">
          {labels.aliasesLabel}
        </label>
        <p className="m-0 text-[11px] text-muted-foreground">{labels.aliasesHint}</p>
      </div>
      <div className="flex gap-2">
        <input
          id={aliasInputId}
          type="text"
          value={aliasInput}
          onChange={(event) => onAliasInputChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            onAddAlias();
          }}
          placeholder={labels.aliasInputPlaceholder}
          aria-label={labels.aliasInputLabel}
          className={onboardingBrandInputClass}
        />
        <button type="button" onClick={onAddAlias} className={onboardingBrandSecondaryBtnClass}>
          <Plus className="size-3.5" aria-hidden="true" />
          <span>{labels.addAliasAction}</span>
        </button>
      </div>
      <BrandAliasErrorNotice message={aliasError} />
    </div>
  );
};
