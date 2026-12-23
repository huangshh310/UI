"use client";

/**
 * IntegrationsScreen 吸顶简洁标题、状态计数、分类筛选与搜索栏。
 */
import { Search, X } from "lucide-react";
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

const IntegrationsSearchField = (p: {
  query: string;
  labels: IntegrationsScreenLabels;
  onChange: (value: string) => void;
}) => (
  <div className="box-border flex h-8 min-w-44 flex-1 items-center gap-1.5 rounded-lg bg-card px-2.5 shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring)] @[680px]:max-w-60">
    <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    <input
      type="search"
      value={p.query}
      onChange={(event) => p.onChange(event.target.value)}
      placeholder={p.labels.searchPlaceholder}
      aria-label={p.labels.searchAriaLabel}
      className="box-border min-w-0 flex-1 border-0 bg-transparent text-[12px] text-foreground outline-none placeholder:text-muted-foreground"
    />
    {p.query.length > 0 && (
      <button
        type="button"
        aria-label={p.labels.clearSearchLabel}
        onClick={() => p.onChange("")}
        className="box-border inline-flex size-4 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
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

const IntegrationsCategoryPills = (p: {
  categories: readonly IntegrationCategoryOption[];
  activeCategory: string;
  allItems: readonly IntegrationAppItem[];
  labels: IntegrationsScreenLabels;
  formatValue?: (value: number) => string;
  onCategoryChange: (categoryId: string) => void;
}) => (
  <fieldset
    data-slot="integrations-categories"
    className="m-0 flex flex-wrap items-center gap-1 border-0 p-0"
  >
    <legend className="sr-only">{p.labels.categoryGroupLabel}</legend>
    {p.categories.map((cat) => {
      const active = p.activeCategory === cat.id;
      const count = countIntegrationsByCategory(p.allItems, cat.id);
      return (
        <button
          key={cat.id}
          type="button"
          aria-pressed={active}
          onClick={() => p.onCategoryChange(cat.id)}
          className={integrationsCategoryPillVariants({ active })}
        >
          <span>{cat.label}</span>
          <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
            {formatIntegrationsNumber(count, p.formatValue)}
          </span>
        </button>
      );
    })}
  </fieldset>
);

export const IntegrationsToolbar = (p: IntegrationsToolbarProps) => (
  <header data-slot="integrations-toolbar" className={integrationsStickyBarClass}>
    <div className="mx-auto flex w-full max-w-[820px] flex-col gap-4">
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h2 className="m-0 text-[19px] font-semibold tracking-tight text-foreground">
            {p.title ?? p.labels.defaultTitle}
          </h2>
          <span
            data-slot="integrations-connected-count"
            className="font-mono text-[11.5px] text-muted-foreground tabular-nums"
          >
            {p.labels.connectedSummary(
              formatIntegrationsNumber(p.connectedCount, p.formatValue),
              formatIntegrationsNumber(p.totalCount, p.formatValue),
            )}
          </span>
        </div>
        {p.subtitle && <p className="m-0 mt-1 text-[12.5px] text-muted-foreground">{p.subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <IntegrationsCategoryPills
          categories={p.categories}
          activeCategory={p.activeCategory}
          allItems={p.allItems}
          labels={p.labels}
          formatValue={p.formatValue}
          onCategoryChange={p.onCategoryChange}
        />
        <IntegrationsSearchField
          query={p.searchQuery}
          labels={p.labels}
          onChange={p.onSearchChange}
        />
      </div>
    </div>
  </header>
);
