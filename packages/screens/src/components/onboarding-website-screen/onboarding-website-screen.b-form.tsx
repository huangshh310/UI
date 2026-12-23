"use client";

import { ArrowRight, Globe, Plus, X } from "lucide-react";
import { useId } from "react";
import {
  getWebsiteCategoryLabel,
  getWebsiteDisplayLabel,
  hasDuplicateWebsiteSource,
  parseSafeWebsiteUrl,
  WEBSITE_CATEGORY_OPTIONS,
} from "./onboarding-website-screen.a-model.js";
import type {
  OnboardingWebsiteCategory,
  OnboardingWebsiteScreenLabels,
  OnboardingWebsiteSourceItem,
  OnboardingWebsiteSuggestedUrl,
} from "./onboarding-website-screen.types.js";
import {
  onboardingWebsiteCategoryPillVariants,
  onboardingWebsiteChipClass,
  onboardingWebsiteInputClass,
  onboardingWebsitePrimaryBtnClass,
  onboardingWebsiteSecondaryBtnClass,
} from "./onboarding-website-screen.variants.js";

const WebsiteCategorySelector = ({
  category,
  labels,
  onSelect,
}: {
  category: OnboardingWebsiteCategory;
  labels: OnboardingWebsiteScreenLabels;
  onSelect: (next: OnboardingWebsiteCategory) => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
    <legend className="mb-2 text-xs font-medium text-foreground">
      {labels.categoryGroupLabel}
    </legend>
    {WEBSITE_CATEGORY_OPTIONS.map((item) => {
      const active = item === category;
      return (
        <button
          key={item}
          type="button"
          aria-pressed={active}
          onClick={() => onSelect(item)}
          className={onboardingWebsiteCategoryPillVariants({ active })}
        >
          {getWebsiteCategoryLabel(item, labels)}
        </button>
      );
    })}
  </fieldset>
);

const WebsiteSuggestedList = ({
  suggestedUrls,
  sources,
  labels,
  onQuickAdd,
}: {
  suggestedUrls: readonly OnboardingWebsiteSuggestedUrl[];
  sources: readonly OnboardingWebsiteSourceItem[];
  labels: OnboardingWebsiteScreenLabels;
  onQuickAdd: (url: string, category: OnboardingWebsiteCategory) => void;
}) => {
  const remaining = suggestedUrls.filter((item) => {
    const parsed = parseSafeWebsiteUrl(item.url);
    return parsed !== null && !hasDuplicateWebsiteSource(sources, parsed.normalizedKey);
  });
  if (remaining.length === 0) return null;

  return (
    <div data-slot="onboarding-website-suggested" className="flex flex-col gap-2">
      <p className="m-0 text-xs font-medium text-muted-foreground">{labels.suggestedHeading}</p>
      <div className="flex flex-wrap gap-1.5">
        {remaining.map((item) => (
          <button
            key={item.url}
            type="button"
            onClick={() => onQuickAdd(item.url, item.category)}
            className={onboardingWebsiteSecondaryBtnClass}
          >
            <Plus className="size-3" aria-hidden="true" />
            <span>{item.label ?? item.url}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

const WebsiteSourceChips = ({
  sources,
  labels,
  onRemove,
}: {
  sources: readonly OnboardingWebsiteSourceItem[];
  labels: OnboardingWebsiteScreenLabels;
  onRemove: (source: OnboardingWebsiteSourceItem) => void;
}) => (
  <div data-slot="onboarding-website-chips" className="flex flex-col gap-2">
    <p className="m-0 text-xs font-medium text-foreground">{labels.chipsHeading}</p>
    {sources.length === 0 ? (
      <p className="m-0 rounded-xl bg-secondary/30 px-3.5 py-3 text-xs text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {labels.chipsEmptyHint}
      </p>
    ) : (
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {sources.map((item) => (
          <li key={item.id} className={onboardingWebsiteChipClass}>
            <Globe className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="truncate">{getWebsiteDisplayLabel(item)}</span>
            <button
              type="button"
              aria-label={labels.removeSourceLabel(item.url)}
              onClick={() => onRemove(item)}
              className="box-border inline-flex size-4 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none"
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    )}
  </div>
);

export interface OnboardingWebsiteFormPaneProps {
  stepBadge?: string;
  title?: string;
  subtitle?: string;
  urlInput: string;
  category: OnboardingWebsiteCategory;
  errorMessage: string;
  sources: readonly OnboardingWebsiteSourceItem[];
  suggestedUrls: readonly OnboardingWebsiteSuggestedUrl[];
  labels: OnboardingWebsiteScreenLabels;
  onUrlInputChange: (value: string) => void;
  onCategoryChange: (next: OnboardingWebsiteCategory) => void;
  onSubmitUrl: () => void;
  onQuickAdd: (url: string, category: OnboardingWebsiteCategory) => void;
  onRemoveSource: (source: OnboardingWebsiteSourceItem) => void;
  onContinue: () => void;
}

const WebsiteUrlInputRow = ({
  urlInput,
  errorMessage,
  labels,
  onUrlInputChange,
}: {
  urlInput: string;
  errorMessage: string;
  labels: OnboardingWebsiteScreenLabels;
  onUrlInputChange: (value: string) => void;
}) => {
  const inputId = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-xs font-medium text-foreground">
        {labels.urlInputLabel}
      </label>
      <div className="flex flex-col gap-2 @[420px]:flex-row">
        <input
          id={inputId}
          type="text"
          inputMode="url"
          value={urlInput}
          onChange={(event) => onUrlInputChange(event.target.value)}
          placeholder={labels.urlInputPlaceholder}
          aria-invalid={errorMessage ? true : undefined}
          className={onboardingWebsiteInputClass}
        />
        <button type="submit" className={`${onboardingWebsiteSecondaryBtnClass} h-10 px-3.5`}>
          <Plus className="size-3.5" aria-hidden="true" />
          <span>{labels.addSourceAction}</span>
        </button>
      </div>
    </div>
  );
};

const WebsiteUrlAddForm = ({
  urlInput,
  category,
  errorMessage,
  labels,
  onUrlInputChange,
  onCategoryChange,
  onSubmitUrl,
}: {
  urlInput: string;
  category: OnboardingWebsiteCategory;
  errorMessage: string;
  labels: OnboardingWebsiteScreenLabels;
  onUrlInputChange: (value: string) => void;
  onCategoryChange: (next: OnboardingWebsiteCategory) => void;
  onSubmitUrl: () => void;
}) => (
  <form
    onSubmit={(event) => {
      event.preventDefault();
      onSubmitUrl();
    }}
    className="flex flex-col gap-4"
  >
    <WebsiteCategorySelector category={category} labels={labels} onSelect={onCategoryChange} />
    <WebsiteUrlInputRow
      urlInput={urlInput}
      errorMessage={errorMessage}
      labels={labels}
      onUrlInputChange={onUrlInputChange}
    />
    {errorMessage && (
      <p
        role="alert"
        className="m-0 rounded-lg bg-destructive/12 px-3 py-2 text-xs text-destructive"
      >
        {errorMessage}
      </p>
    )}
  </form>
);

const WebsiteStepIndicator = ({ badge }: { badge: string }) => (
  <div className="flex flex-col gap-2.5">
    <div aria-hidden="true" className="grid grid-cols-2 gap-1.5">
      <span className="h-[3px] rounded-full bg-primary" />
      <span className="h-[3px] rounded-full bg-secondary" />
    </div>
    <span className="text-[11px] font-medium text-muted-foreground">{badge}</span>
  </div>
);

export const OnboardingWebsiteFormPane = (p: OnboardingWebsiteFormPaneProps) => (
  <section
    data-slot="onboarding-website-form-pane"
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className="box-border flex min-h-0 min-w-0 flex-col justify-center overflow-y-auto bg-card p-6 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[880px]:border-r @[880px]:border-border/50 @[880px]:p-10"
  >
    <div className="mx-auto flex w-full max-w-[440px] flex-col gap-6">
      <header className="flex flex-col gap-2">
        <WebsiteStepIndicator badge={p.stepBadge ?? p.labels.defaultStepBadge} />
        <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground">
          {p.title ?? p.labels.defaultTitle}
        </h2>
        {p.subtitle && (
          <p className="m-0 text-xs leading-relaxed text-muted-foreground">{p.subtitle}</p>
        )}
      </header>
      <WebsiteUrlAddForm
        urlInput={p.urlInput}
        category={p.category}
        errorMessage={p.errorMessage}
        labels={p.labels}
        onUrlInputChange={p.onUrlInputChange}
        onCategoryChange={p.onCategoryChange}
        onSubmitUrl={p.onSubmitUrl}
      />
      <WebsiteSuggestedList
        suggestedUrls={p.suggestedUrls}
        sources={p.sources}
        labels={p.labels}
        onQuickAdd={p.onQuickAdd}
      />
      <WebsiteSourceChips sources={p.sources} labels={p.labels} onRemove={p.onRemoveSource} />
      <footer className="pt-2">
        <button
          type="button"
          onClick={p.onContinue}
          className={`${onboardingWebsitePrimaryBtnClass} w-full`}
        >
          <span>{p.labels.continueAction}</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </button>
      </footer>
    </div>
  </section>
);
