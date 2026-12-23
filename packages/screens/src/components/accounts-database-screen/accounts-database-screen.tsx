"use client";

import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  collectAccountIndustries,
  DEFAULT_ACCOUNTS_DATABASE_LABELS,
  filterAndSortAccounts,
  isAccountsDatabaseEmpty,
  resolveInitialSavedIds,
  stripAccountsDatabaseProps,
  useAccountsControlledState,
} from "./accounts-database-screen.a-model.js";
import { AccountsDatabaseToolbar } from "./accounts-database-screen.b-toolbar.js";
import { AccountsDatabaseTable } from "./accounts-database-screen.c-table.js";
import { AccountsDetailPanel } from "./accounts-database-screen.e-detail.js";
import type {
  AccountFitFilter,
  AccountRecord,
  AccountsDatabaseScreenData,
  AccountsDatabaseScreenLabels,
  AccountsDatabaseScreenProps,
  AccountSortField,
} from "./accounts-database-screen.types.js";
import {
  accountsRootVariants,
  accountsScrollAreaClass,
} from "./accounts-database-screen.variants.js";

const mergeAccountsLabels = (
  custom?: Partial<AccountsDatabaseScreenLabels>,
): AccountsDatabaseScreenLabels => ({
  ...DEFAULT_ACCOUNTS_DATABASE_LABELS,
  ...custom,
  fitFilterLabels: {
    ...DEFAULT_ACCOUNTS_DATABASE_LABELS.fitFilterLabels,
    ...custom?.fitFilterLabels,
  },
  sortLabels: {
    ...DEFAULT_ACCOUNTS_DATABASE_LABELS.sortLabels,
    ...custom?.sortLabels,
  },
  fitTierLabels: {
    ...DEFAULT_ACCOUNTS_DATABASE_LABELS.fitTierLabels,
    ...custom?.fitTierLabels,
  },
});

const useAccountsFilters = <TSource,>(props: AccountsDatabaseScreenProps<TSource>) => {
  const [searchQuery, setSearchQuery] = useAccountsControlledState(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchChange,
  );
  const [industry, setIndustry] = useAccountsControlledState(
    props.industry,
    props.defaultIndustry ?? "all",
    props.onIndustryChange,
  );
  const [fitFilter, setFitFilter] = useAccountsControlledState<AccountFitFilter>(
    props.fitFilter,
    props.defaultFitFilter ?? "all",
    props.onFitFilterChange,
  );
  const [sortBy, setSortBy] = useAccountsControlledState<AccountSortField>(
    props.sortBy,
    props.defaultSortBy ?? "fitScore",
    props.onSortChange,
  );
  const [savedOnly, setSavedOnly] = useState(false);
  const onResetFilters = () => {
    setSearchQuery("");
    setIndustry("all");
    setFitFilter("all");
    setSavedOnly(false);
  };
  return {
    searchQuery,
    setSearchQuery,
    industry,
    setIndustry,
    fitFilter,
    setFitFilter,
    sortBy,
    setSortBy,
    savedOnly,
    setSavedOnly,
    onResetFilters,
  };
};

const useAccountsSelectionAndSaves = <TSource,>(
  props: AccountsDatabaseScreenProps<TSource>,
  accounts: readonly AccountRecord[],
) => {
  const [selectedId, setSelectedId] = useAccountsControlledState<string | null>(
    props.selectedAccountId,
    props.defaultSelectedAccountId ?? null,
  );
  const [savedList, setSavedList] = useAccountsControlledState<readonly string[]>(
    props.savedAccountIds,
    resolveInitialSavedIds(accounts, props.defaultSavedAccountIds),
  );
  const savedSet = useMemo(() => new Set(savedList), [savedList]);
  const selectedAccount = useMemo(
    () => accounts.find((item) => item.id === selectedId) ?? null,
    [accounts, selectedId],
  );
  const onSelectAccount = (account: AccountRecord | null) => {
    setSelectedId(account?.id ?? null);
    props.onSelectAccount?.(account);
  };
  const onToggleSave = (account: AccountRecord) => {
    const nextSaved = !savedSet.has(account.id);
    setSavedList(
      nextSaved ? [...savedList, account.id] : savedList.filter((id) => id !== account.id),
    );
    props.onSaveAccount?.(account, nextSaved);
  };
  return { selectedAccount, savedSet, onSelectAccount, onToggleSave };
};

const useAccountsDatabaseState = <TSource,>(props: AccountsDatabaseScreenProps<TSource>) => {
  const adapted = useAdaptedData<AccountsDatabaseScreenData, TSource>(props);
  const model = useMemo<AccountsDatabaseScreenData>(() => adapted ?? {}, [adapted]);
  const accounts = useMemo(() => model.accounts ?? [], [model.accounts]);
  const labels = useMemo(() => mergeAccountsLabels(props.labels), [props.labels]);
  const filters = useAccountsFilters(props);
  const selection = useAccountsSelectionAndSaves(props, accounts);
  const industries = useMemo(
    () => collectAccountIndustries(accounts, model.industries),
    [accounts, model.industries],
  );
  const filteredAccounts = useMemo(
    () =>
      filterAndSortAccounts(accounts, {
        searchQuery: filters.searchQuery,
        industry: filters.industry,
        fitFilter: filters.fitFilter,
        sortBy: filters.sortBy,
        savedOnly: filters.savedOnly,
        savedIds: selection.savedSet,
      }),
    [accounts, filters, selection.savedSet],
  );
  return {
    model,
    accounts,
    filteredAccounts,
    industries,
    labels,
    filters,
    ...selection,
    resolvedStatus: resolveDataStatus(props.status, isAccountsDatabaseEmpty(adapted)),
  };
};

const AccountsMainSplit = ({
  state: s,
  formatValue,
  onFollowUpAccount,
}: {
  state: ReturnType<typeof useAccountsDatabaseState>;
  formatValue?: (value: number) => string;
  onFollowUpAccount?: (account: AccountRecord) => void;
}) => (
  <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden @[980px]:flex-row">
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-card">
      <AccountsDatabaseTable
        accounts={s.filteredAccounts}
        selectedAccountId={s.selectedAccount?.id ?? null}
        savedIds={s.savedSet}
        labels={s.labels}
        formatValue={formatValue}
        onSelectAccount={(account) => s.onSelectAccount(account)}
        onToggleSave={s.onToggleSave}
        onResetFilters={s.filters.onResetFilters}
      />
    </div>
    {s.selectedAccount && (
      <AccountsDetailPanel
        account={s.selectedAccount}
        saved={s.savedSet.has(s.selectedAccount.id)}
        labels={s.labels}
        formatValue={formatValue}
        onToggleSave={s.onToggleSave}
        onFollowUp={onFollowUpAccount}
        onClose={() => s.onSelectAccount(null)}
      />
    )}
  </div>
);

const AccountsDatabaseBody = ({
  state: s,
  formatValue,
  onFollowUpAccount,
}: {
  state: ReturnType<typeof useAccountsDatabaseState>;
  formatValue?: (value: number) => string;
  onFollowUpAccount?: (account: AccountRecord) => void;
}) => (
  <div className={accountsScrollAreaClass}>
    <AccountsDatabaseToolbar
      title={s.model.title}
      subtitle={s.model.subtitle}
      agentStatusLabel={s.model.agentStatusLabel}
      lastSyncedLabel={s.model.lastSyncedLabel}
      visibleCount={s.filteredAccounts.length}
      totalCount={s.accounts.length}
      savedCount={s.savedSet.size}
      savedOnly={s.filters.savedOnly}
      searchQuery={s.filters.searchQuery}
      industry={s.filters.industry}
      industries={s.industries}
      fitFilter={s.filters.fitFilter}
      sortBy={s.filters.sortBy}
      labels={s.labels}
      formatValue={formatValue}
      onSearchChange={s.filters.setSearchQuery}
      onIndustryChange={s.filters.setIndustry}
      onFitFilterChange={s.filters.setFitFilter}
      onToggleSavedOnly={() => s.filters.setSavedOnly((prev) => !prev)}
      onSortChange={s.filters.setSortBy}
    />
    <AccountsMainSplit state={s} formatValue={formatValue} onFollowUpAccount={onFollowUpAccount} />
  </div>
);

export const AccountsDatabaseScreen = <TSource = AccountsDatabaseScreenData,>(
  props: AccountsDatabaseScreenProps<TSource>,
) => {
  const state = useAccountsDatabaseState(props);
  const content = (
    <div
      {...stripAccountsDatabaseProps(props)}
      data-slot="accounts-database-screen"
      className={cn(accountsRootVariants({ inShell: Boolean(props.shell) }), props.className)}
      style={props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <AccountsDatabaseBody
          state={state}
          formatValue={props.formatValue}
          onFollowUpAccount={props.onFollowUpAccount}
        />
      </DataState>
    </div>
  );
  return props.shell ? (
    <AppShell frame={props.shell} data={props.shellData} showWorkspace={false} header={false}>
      {content}
    </AppShell>
  ) : (
    content
  );
};
