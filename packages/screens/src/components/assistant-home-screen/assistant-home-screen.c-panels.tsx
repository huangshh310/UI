"use client";

import { Plug } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { extractSuggestionCategories, formatHomeCount } from "./assistant-home-screen.a-model.js";
import type {
  AssistantHomeApp,
  AssistantHomeScreenLabels,
  AssistantHomeSuggestion,
} from "./assistant-home-screen.types.js";
import {
  assistantHomeAppPillVariants,
  assistantHomeCategoryTabVariants,
  assistantHomeSuggestionCardClass,
} from "./assistant-home-screen.variants.js";

const HomeAppSwitchButton = ({
  app,
  enabled,
  onToggle,
}: {
  app: AssistantHomeApp;
  enabled: boolean;
  onToggle: () => void;
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={enabled}
    title={app.description}
    data-slot="assistant-home-app-toggle"
    onClick={onToggle}
    className={assistantHomeAppPillVariants({ enabled })}
  >
    {app.icon && (
      <span className="inline-flex shrink-0" aria-hidden="true">
        {app.icon}
      </span>
    )}
    <span>{app.name}</span>
    <span
      aria-hidden="true"
      className={
        enabled
          ? "size-1.5 shrink-0 rounded-full bg-success"
          : "size-1.5 shrink-0 rounded-full bg-muted-foreground/50"
      }
    />
  </button>
);

export interface AssistantHomeAppsBarProps {
  apps: readonly AssistantHomeApp[];
  enabledAppIds: readonly string[];
  labels: AssistantHomeScreenLabels;
  formatValue?: (value: number) => string;
  onToggleApp: (appId: string) => void;
}

export const AssistantHomeAppsBar = ({
  apps,
  enabledAppIds,
  labels,
  formatValue,
  onToggleApp,
}: AssistantHomeAppsBarProps) => {
  const sectionId = useId();
  if (apps.length === 0) return null;
  const enabledCount = apps.filter((app) => enabledAppIds.includes(app.id)).length;

  return (
    <section
      aria-label={`${labels.appsSectionTitle} (${sectionId})`}
      data-slot="assistant-home-apps"
      className="flex min-h-[38px] w-full flex-wrap items-center justify-between gap-2 px-3.5 py-1.5"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground">
          <Plug className="size-3.5 shrink-0 text-signal" aria-hidden="true" />
          <span>{labels.appsSectionTitle}</span>
        </span>
        <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
          <legend className="sr-only">{labels.appsGroupLabel}</legend>
          {apps.map((app) => (
            <HomeAppSwitchButton
              key={app.id}
              app={app}
              enabled={enabledAppIds.includes(app.id)}
              onToggle={() => onToggleApp(app.id)}
            />
          ))}
        </fieldset>
      </div>
      <span className="text-[11px] text-muted-foreground tabular-nums">
        {labels.appsEnabledSummary(
          formatHomeCount(enabledCount, formatValue),
          formatHomeCount(apps.length, formatValue),
        )}
      </span>
    </section>
  );
};

interface SuggestionCategoryBarProps {
  categories: readonly string[];
  activeCategory: string;
  allLabel: string;
  navLabel: string;
  onSelect: (category: string) => void;
}

const SuggestionCategoryBar = ({
  categories,
  activeCategory,
  allLabel,
  navLabel,
  onSelect,
}: SuggestionCategoryBarProps) => {
  const navId = useId();
  if (categories.length <= 1) return null;

  return (
    <nav
      aria-label={`${navLabel} (${navId})`}
      className="flex flex-wrap items-center justify-center gap-1"
    >
      <button
        type="button"
        aria-pressed={activeCategory === "__all__"}
        onClick={() => onSelect("__all__")}
        className={assistantHomeCategoryTabVariants({ active: activeCategory === "__all__" })}
      >
        {allLabel}
      </button>
      {categories.map((category) => (
        <button
          key={category}
          type="button"
          aria-pressed={activeCategory === category}
          onClick={() => onSelect(category)}
          className={assistantHomeCategoryTabVariants({ active: activeCategory === category })}
        >
          {category}
        </button>
      ))}
    </nav>
  );
};

const HomeSuggestionChip = ({
  item,
  onSelect,
}: {
  item: AssistantHomeSuggestion;
  onSelect: () => void;
}) => (
  <button
    type="button"
    title={item.description ?? item.prompt}
    data-slot="assistant-home-suggestion"
    onClick={onSelect}
    className={assistantHomeSuggestionCardClass}
  >
    {item.icon && (
      <span className="inline-flex shrink-0 text-muted-foreground" aria-hidden="true">
        {item.icon}
      </span>
    )}
    <span className="truncate">{item.title}</span>
  </button>
);

export interface AssistantHomeSuggestionsGridProps {
  suggestions: readonly AssistantHomeSuggestion[];
  labels: AssistantHomeScreenLabels;
  onSelectSuggestion: (item: AssistantHomeSuggestion) => void;
}

export const AssistantHomeSuggestionsGrid = ({
  suggestions,
  labels,
  onSelectSuggestion,
}: AssistantHomeSuggestionsGridProps) => {
  const sectionId = useId();
  const [activeCategory, setActiveCategory] = useState("__all__");
  const categories = useMemo(() => extractSuggestionCategories(suggestions), [suggestions]);
  const visible = useMemo(
    () =>
      activeCategory === "__all__"
        ? suggestions
        : suggestions.filter((item) => item.category === activeCategory),
    [suggestions, activeCategory],
  );
  if (suggestions.length === 0) return null;

  return (
    <section
      aria-label={`${labels.suggestionsSectionTitle} (${sectionId})`}
      data-slot="assistant-home-suggestions"
      className="flex w-full flex-col items-center gap-2.5"
    >
      <SuggestionCategoryBar
        categories={categories}
        activeCategory={activeCategory}
        allLabel={labels.allCategories}
        navLabel={labels.categoryNavLabel}
        onSelect={setActiveCategory}
      />
      <div className="flex max-w-[620px] flex-wrap items-center justify-center gap-x-2 gap-y-1.5">
        {visible.map((item) => (
          <HomeSuggestionChip key={item.id} item={item} onSelect={() => onSelectSuggestion(item)} />
        ))}
      </div>
    </section>
  );
};
