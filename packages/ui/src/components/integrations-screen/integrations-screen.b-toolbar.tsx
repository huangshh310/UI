"use client";

import { CheckCircle2, Search, X } from "lucide-react";
import {
  countIntegrationsByCategory,
  formatIntegrationsNumber,
} from "./integrations-screen.a-model.js";
import type {
  IntegrationAppItem,
  IntegrationCategoryOption,
  IntegrationsScreenLabels,
} from "./integrations-screen.types.js";
import {
  integrationsCategoryPillVariants,
  integrationsStickyBarClass,
} from "./integrations-screen.variants.js";

const IntegrationsSearchField = ({
  query,
  labels,
  onChange,
}: {
  query: string;
  labels: IntegrationsScreenLabels;
  onChange: (value: string) => void;
}) => (
  <div className="box-border flex h-9 min-w-52 flex-1 items-center gap-2 rounded-lg border border-border bg-background px-2.5 transition-colors duration-(--ui-duration-fast) focus-within:border-ring/50 focus-within:ring-2 focus-within:ring-ring/20 @[680px]:max-w-72">
    <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    <input
      type="search"
      value={query}
      onChange={(event) => onChange(event.target.value)}
      placeholder={labels.searchPlaceholder}
      aria-label={labels.searchAriaLabel}
      className="box-border min-w-0 flex-1 border-0 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
    />
    {query.length > 0 && (
      <button
        type="button"
        aria-label={labels.clearSearchLabel}
        onClick={() => onChange("")}
        className="box-border inline-flex size-5 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    )}
  </div>
);

export interface IntegrationsToolbarProps {
  title?: string;
  subtitle?: string;
  connectedCount: number;
  totalCount: number;
  searchQuery: string;
  categories: readonly IntegrationCategoryOption[];
  activeCategory: string;
  allItems: readonly IntegrationAppItem[];
  labels: IntegrationsScreenLabels;
  formatValue?: (value: number) => string;
  onSearchChange: (query: string) => void;
  onCategoryChange: (categoryId: string) => void;
}

const IntegrationsCategoryPills = ({
  categories,
  activeCategory,
  allItems,
  labels,
  formatValue,
  onCategoryChange,
}: {
  categories: readonly IntegrationCategoryOption[];
  activeCategory: string;
  allItems: readonly IntegrationAppItem[];
  labels: IntegrationsScreenLabels;
  formatValue?: (value: number) => string;
  onCategoryChange: (categoryId: string) => void;
}) => (
  <fieldset
    data-slot="integrations-categories"
    className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0"
  >
    <legend className="sr-only">{labels.categoryGroupLabel}</legend>
    {categories.map((cat) => {
      const active = activeCategory === cat.id;
      const count = countIntegrationsByCategory(allItems, cat.id);
      return (
        <button
          key={cat.id}
          type="button"
          aria-pressed={active}
          onClick={() => onCategoryChange(cat.id)}
          className={integrationsCategoryPillVariants({ active })}
        >
          <span>{cat.label}</span>
          <span className="font-mono text-[11px] text-muted-foreground">
            {formatIntegrationsNumber(count, formatValue)}
          </span>
        </button>
      );
    })}
  </fieldset>
);

export const IntegrationsToolbar = (p: IntegrationsToolbarProps) => (
  <header data-slot="integrations-toolbar" className={integrationsStickyBarClass}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 text-lg font-semibold text-foreground">
            {p.title ?? p.labels.defaultTitle}
          </h2>
          <span
            data-slot="integrations-connected-count"
            className="inline-flex items-center gap-1 rounded-full bg-success/12 px-2.5 py-0.5 font-mono text-[11px] font-medium text-success"
          >
            <CheckCircle2 className="size-3" aria-hidden="true" />
            <span>
              {p.labels.connectedSummary(
                formatIntegrationsNumber(p.connectedCount, p.formatValue),
                formatIntegrationsNumber(p.totalCount, p.formatValue),
              )}
            </span>
          </span>
        </div>
        {p.subtitle && <p className="m-0 mt-1 text-xs text-muted-foreground">{p.subtitle}</p>}
      </div>
      <IntegrationsSearchField
        query={p.searchQuery}
        labels={p.labels}
        onChange={p.onSearchChange}
      />
    </div>
    <IntegrationsCategoryPills
      categories={p.categories}
      activeCategory={p.activeCategory}
      allItems={p.allItems}
      labels={p.labels}
      formatValue={p.formatValue}
      onCategoryChange={p.onCategoryChange}
    />
  </header>
);
