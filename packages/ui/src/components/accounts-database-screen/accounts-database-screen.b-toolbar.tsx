"use client";

import { Search, Sparkles } from "lucide-react";
import { useId } from "react";
import {
  ACCOUNT_FIT_FILTER_ORDER,
  ACCOUNT_SORT_ORDER,
  formatAccountNumber,
} from "./accounts-database-screen.a-model.js";
import type {
  AccountFitFilter,
  AccountsDatabaseScreenLabels,
  AccountSortField,
} from "./accounts-database-screen.types.js";
import {
  accountsFitFilterButtonVariants,
  accountsSelectClass,
} from "./accounts-database-screen.variants.js";

export interface AccountsDatabaseToolbarProps {
  title?: string;
  subtitle?: string;
  agentStatusLabel?: string;
  lastSyncedLabel?: string;
  visibleCount: number;
  totalCount: number;
  searchQuery: string;
  industry: string;
  industries: readonly string[];
  fitFilter: AccountFitFilter;
  sortBy: AccountSortField;
  labels: AccountsDatabaseScreenLabels;
  formatValue?: (value: number) => string;
  onSearchChange: (query: string) => void;
  onIndustryChange: (industry: string) => void;
  onFitFilterChange: (tier: AccountFitFilter) => void;
  onSortChange: (sort: AccountSortField) => void;
}

const AccountsHeaderIntro = ({
  title,
  subtitle,
  agentStatusLabel,
  lastSyncedLabel,
}: Pick<
  AccountsDatabaseToolbarProps,
  "title" | "subtitle" | "agentStatusLabel" | "lastSyncedLabel"
>) => (
  <div className="flex flex-wrap items-start justify-between gap-3">
    <div className="min-w-0">
      {title && <h2 className="m-0 text-lg font-semibold text-foreground">{title}</h2>}
      {subtitle && <p className="m-0 mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
    </div>
    {(agentStatusLabel || lastSyncedLabel) && (
      <div className="flex flex-wrap items-center gap-2">
        {agentStatusLabel && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-info/12 px-2.5 py-1 text-xs font-medium text-info">
            <Sparkles className="size-3.5" aria-hidden="true" />
            <span>{agentStatusLabel}</span>
          </span>
        )}
        {lastSyncedLabel && (
          <span className="text-xs text-muted-foreground">{lastSyncedLabel}</span>
        )}
      </div>
    )}
  </div>
);

const AccountsSelectControl = ({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (next: string) => void;
}) => {
  const selectId = useId();
  return (
    <>
      <label htmlFor={selectId} className="sr-only">
        {label}
      </label>
      <select
        id={selectId}
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={accountsSelectClass}
      >
        {options.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
    </>
  );
};

const AccountsSearchSelectRow = (
  p: Pick<
    AccountsDatabaseToolbarProps,
    | "searchQuery"
    | "industry"
    | "industries"
    | "sortBy"
    | "labels"
    | "onSearchChange"
    | "onIndustryChange"
    | "onSortChange"
  >,
) => {
  const industryOptions = [
    { value: "all", label: p.labels.allIndustriesLabel },
    ...p.industries.map((item) => ({ value: item, label: item })),
  ];
  const sortOptions = ACCOUNT_SORT_ORDER.map((field) => ({
    value: field,
    label: p.labels.sortLabels[field],
  }));
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="box-border flex h-9 min-w-52 flex-1 items-center gap-2 rounded-xl border border-border shadow-xs bg-background px-3 transition-colors duration-(--ui-duration-fast) focus-within:ring-2 focus-within:ring-ring/25">
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          type="search"
          value={p.searchQuery}
          onChange={(event) => p.onSearchChange(event.target.value)}
          placeholder={p.labels.searchPlaceholder}
          aria-label={p.labels.searchAriaLabel}
          className="box-border w-full min-w-0 border-0 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>
      <AccountsSelectControl
        label={p.labels.industryFilterLabel}
        value={p.industry}
        options={industryOptions}
        onChange={p.onIndustryChange}
      />
      <AccountsSelectControl
        label={p.labels.sortLabel}
        value={p.sortBy}
        options={sortOptions}
        onChange={(val) => p.onSortChange(val as AccountSortField)}
      />
    </div>
  );
};

const AccountsFitFilterBar = (
  p: Pick<
    AccountsDatabaseToolbarProps,
    "fitFilter" | "visibleCount" | "totalCount" | "labels" | "formatValue" | "onFitFilterChange"
  >,
) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
      <legend className="sr-only">{p.labels.fitFilterLabel}</legend>
      {ACCOUNT_FIT_FILTER_ORDER.map((tier) => (
        <button
          key={tier}
          type="button"
          aria-pressed={p.fitFilter === tier}
          onClick={() => p.onFitFilterChange(tier)}
          className={accountsFitFilterButtonVariants({ active: p.fitFilter === tier })}
        >
          {p.labels.fitFilterLabels[tier]}
        </button>
      ))}
    </fieldset>
    <span className="font-mono text-xs text-muted-foreground">
      {p.labels.resultCountLabel(
        formatAccountNumber(p.visibleCount, p.formatValue),
        formatAccountNumber(p.totalCount, p.formatValue),
      )}
    </span>
  </div>
);

export const AccountsDatabaseToolbar = (p: AccountsDatabaseToolbarProps) => (
  <header className="flex flex-col gap-3">
    <AccountsHeaderIntro
      title={p.title}
      subtitle={p.subtitle}
      agentStatusLabel={p.agentStatusLabel}
      lastSyncedLabel={p.lastSyncedLabel}
    />
    <div
      data-slot="accounts-toolbar"
      className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3.5"
    >
      <AccountsSearchSelectRow
        searchQuery={p.searchQuery}
        industry={p.industry}
        industries={p.industries}
        sortBy={p.sortBy}
        labels={p.labels}
        onSearchChange={p.onSearchChange}
        onIndustryChange={p.onIndustryChange}
        onSortChange={p.onSortChange}
      />
      <AccountsFitFilterBar
        fitFilter={p.fitFilter}
        visibleCount={p.visibleCount}
        totalCount={p.totalCount}
        labels={p.labels}
        formatValue={p.formatValue}
        onFitFilterChange={p.onFitFilterChange}
      />
    </div>
  </header>
);
