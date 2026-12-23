"use client";

import { Bookmark, Database, Search, Sparkles } from "lucide-react";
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
  accountsSearchInputClass,
  accountsSelectClass,
} from "./accounts-database-screen.variants.js";

export interface AccountsDatabaseToolbarProps {
  title?: string;
  subtitle?: string;
  agentStatusLabel?: string;
  lastSyncedLabel?: string;
  visibleCount: number;
  totalCount: number;
  savedCount: number;
  savedOnly: boolean;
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
  onToggleSavedOnly: () => void;
  onSortChange: (sort: AccountSortField) => void;
}

const AccountsHeaderBar = ({
  title,
  subtitle,
  agentStatusLabel,
  lastSyncedLabel,
  totalCount,
  formatValue,
}: Pick<
  AccountsDatabaseToolbarProps,
  "title" | "subtitle" | "agentStatusLabel" | "lastSyncedLabel" | "totalCount" | "formatValue"
>) => (
  <div
    data-slot="accounts-header"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <div className="flex min-w-0 items-center gap-1.5 text-xs">
      <Database className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      {subtitle && (
        <>
          <span className="hidden truncate text-muted-foreground @[720px]:inline">{subtitle}</span>
          <span className="hidden text-muted-foreground/50 @[720px]:inline" aria-hidden="true">
            /
          </span>
        </>
      )}
      {title && (
        <h2 className="m-0 truncate text-[13px] font-semibold tracking-[-0.01em] text-foreground">
          {title}
        </h2>
      )}
      <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground tabular-nums">
        {formatAccountNumber(totalCount, formatValue)}
      </span>
    </div>
    {(agentStatusLabel || lastSyncedLabel) && (
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {agentStatusLabel && (
          <span className="inline-flex items-center gap-1 rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[11px] font-medium text-info">
            <Sparkles className="size-3" aria-hidden="true" />
            <span>{agentStatusLabel}</span>
          </span>
        )}
        {lastSyncedLabel && (
          <span className="text-[11px] text-muted-foreground tabular-nums">{lastSyncedLabel}</span>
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

const AccountsFitFilterGroup = (
  p: Pick<
    AccountsDatabaseToolbarProps,
    | "fitFilter"
    | "savedOnly"
    | "savedCount"
    | "labels"
    | "formatValue"
    | "onFitFilterChange"
    | "onToggleSavedOnly"
  >,
) => (
  <div className="flex flex-wrap items-center gap-1">
    <fieldset className="m-0 flex flex-wrap items-center gap-0.5 border-0 p-0">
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
    <button
      type="button"
      aria-pressed={p.savedOnly}
      aria-label={`${p.labels.savedAction}筛选`}
      onClick={p.onToggleSavedOnly}
      className={accountsFitFilterButtonVariants({ active: p.savedOnly })}
    >
      <Bookmark className="size-3" aria-hidden="true" />
      <span>{p.labels.savedAction}</span>
      {p.savedCount > 0 && (
        <span className="rounded bg-secondary px-1 py-px font-mono text-[10px] text-muted-foreground tabular-nums">
          {formatAccountNumber(p.savedCount, p.formatValue)}
        </span>
      )}
    </button>
  </div>
);

const AccountsToolbarControls = (p: AccountsDatabaseToolbarProps) => {
  const industryOptions = [
    { value: "all", label: p.labels.allIndustriesLabel },
    ...p.industries.map((item) => ({ value: item, label: item })),
  ];
  const sortOptions = ACCOUNT_SORT_ORDER.map((field) => ({
    value: field,
    label: p.labels.sortLabels[field],
  }));

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <div className={accountsSearchInputClass}>
        <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          type="search"
          value={p.searchQuery}
          onChange={(event) => p.onSearchChange(event.target.value)}
          placeholder={p.labels.searchPlaceholder}
          aria-label={p.labels.searchAriaLabel}
          className="box-border w-full min-w-0 border-0 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>
      <AccountsFitFilterGroup
        fitFilter={p.fitFilter}
        savedOnly={p.savedOnly}
        savedCount={p.savedCount}
        labels={p.labels}
        formatValue={p.formatValue}
        onFitFilterChange={p.onFitFilterChange}
        onToggleSavedOnly={p.onToggleSavedOnly}
      />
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

export const AccountsDatabaseToolbar = (p: AccountsDatabaseToolbarProps) => (
  <header className="flex shrink-0 flex-col bg-card">
    <AccountsHeaderBar
      title={p.title}
      subtitle={p.subtitle}
      agentStatusLabel={p.agentStatusLabel}
      lastSyncedLabel={p.lastSyncedLabel}
      totalCount={p.totalCount}
      formatValue={p.formatValue}
    />
    <div
      data-slot="accounts-toolbar"
      className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
    >
      <AccountsToolbarControls {...p} />
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
        {p.labels.resultCountLabel(
          formatAccountNumber(p.visibleCount, p.formatValue),
          formatAccountNumber(p.totalCount, p.formatValue),
        )}
      </span>
    </div>
  </header>
);
