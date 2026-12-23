"use client";

import { ArrowDownRight, ArrowUpRight, Bookmark, Minus, Sparkles } from "lucide-react";
import {
  clampAccountScore,
  formatAccountGrowthPercent,
  formatAccountNumber,
  resolveAccountFitTier,
  resolveAccountGrowthTrend,
  resolveAccountMonogram,
  resolveAccountMonogramTone,
} from "./accounts-database-screen.a-model.js";
import type {
  AccountRecord,
  AccountsDatabaseScreenLabels,
} from "./accounts-database-screen.types.js";
import {
  accountsFitFillVariants,
  accountsFitTierBadgeVariants,
  accountsGrowthToneVariants,
  accountsMonogramVariants,
  accountsRowVariants,
  accountsSaveButtonVariants,
  accountsSignalBadgeVariants,
  accountsTableScrollClass,
} from "./accounts-database-screen.variants.js";

export interface AccountsDatabaseTableProps {
  accounts: readonly AccountRecord[];
  selectedAccountId: string | null;
  savedIds: ReadonlySet<string>;
  labels: AccountsDatabaseScreenLabels;
  formatValue?: (value: number) => string;
  onSelectAccount: (account: AccountRecord) => void;
  onToggleSave: (account: AccountRecord) => void;
  onResetFilters: () => void;
}

const GrowthTrendIcon = ({ trend }: { trend: "up" | "down" | "flat" }) => {
  if (trend === "up") return <ArrowUpRight className="size-3" aria-hidden="true" />;
  if (trend === "down") return <ArrowDownRight className="size-3" aria-hidden="true" />;
  return <Minus className="size-3" aria-hidden="true" />;
};

const AccountCompanyCell = ({
  account,
  selected,
  onSelectAccount,
}: {
  account: AccountRecord;
  selected: boolean;
  onSelectAccount: (account: AccountRecord) => void;
}) => {
  const tone = resolveAccountMonogramTone(account.name);
  return (
    <td className="px-4 py-2.5 align-middle">
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`${account.name} ${account.domain}`}
        onClick={() => onSelectAccount(account)}
        className="box-border flex w-full cursor-pointer appearance-none items-center gap-2.5 rounded border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span aria-hidden="true" className={accountsMonogramVariants({ tone, size: "sm" })}>
          {resolveAccountMonogram(account)}
        </span>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-[13px] font-medium text-foreground">{account.name}</span>
          <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className="truncate font-mono">{account.domain}</span>
            {account.headquarters && (
              <>
                <span aria-hidden="true">·</span>
                <span className="shrink-0">{account.headquarters}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="shrink-0">{account.industry}</span>
          </span>
        </span>
      </button>
    </td>
  );
};

const AccountSignalCell = ({ account }: { account: AccountRecord }) => (
  <td className="px-4 py-2.5 align-middle">
    <div className="flex flex-col items-start gap-0.5">
      <span
        className={accountsSignalBadgeVariants({ tone: account.latestSignal.tone ?? "primary" })}
      >
        <Sparkles className="size-3 shrink-0" aria-hidden="true" />
        <span className="truncate">{account.latestSignal.label}</span>
      </span>
      {account.latestSignal.detectedAt && (
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {account.latestSignal.detectedAt}
        </span>
      )}
    </div>
  </td>
);

const AccountGrowthCell = ({
  account,
  labels,
  formatValue,
}: {
  account: AccountRecord;
  labels: AccountsDatabaseScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const trend = resolveAccountGrowthTrend(account.teamGrowthPercent);
  const sizeText = labels.teamSizeLabel(formatAccountNumber(account.teamSize, formatValue));
  const growthText = formatAccountGrowthPercent(account.teamGrowthPercent, formatValue);
  return (
    <td
      aria-label={`${sizeText} ${growthText}`}
      className="px-4 py-2.5 align-middle whitespace-nowrap"
    >
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs font-medium text-foreground tabular-nums">
          {sizeText}
        </span>
        <span className={accountsGrowthToneVariants({ trend })}>
          <GrowthTrendIcon trend={trend} />
          <span>{growthText}</span>
        </span>
      </div>
    </td>
  );
};

const AccountFitScoreCell = ({
  account,
  labels,
  formatValue,
}: {
  account: AccountRecord;
  labels: AccountsDatabaseScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const score = clampAccountScore(account.fitScore);
  const tier = resolveAccountFitTier(account);
  const formattedScore = formatAccountNumber(score, formatValue);
  const scoreLabel = labels.fitScoreAriaLabel(account.name, formattedScore);
  return (
    <td aria-label={scoreLabel} className="px-4 py-2.5 align-middle">
      <div className="flex min-w-36 items-center gap-2.5">
        <div className="relative h-1.5 w-16 shrink-0 overflow-hidden rounded-full bg-secondary">
          <progress value={score} max={100} aria-label={scoreLabel} className="sr-only" />
          <div
            aria-hidden="true"
            className={accountsFitFillVariants({ tier })}
            style={{ width: `${score}%` }}
          />
        </div>
        <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
          {formattedScore}
        </span>
        <span className={accountsFitTierBadgeVariants({ tier })}>{labels.fitTierLabels[tier]}</span>
      </div>
    </td>
  );
};

const AccountTableRow = ({
  account,
  selected,
  saved,
  labels,
  formatValue,
  onSelectAccount,
  onToggleSave,
}: {
  account: AccountRecord;
  selected: boolean;
  saved: boolean;
  labels: AccountsDatabaseScreenLabels;
  formatValue?: (value: number) => string;
  onSelectAccount: (account: AccountRecord) => void;
  onToggleSave: (account: AccountRecord) => void;
}) => (
  <tr
    data-slot="accounts-row"
    data-selected={selected ? "true" : "false"}
    className={accountsRowVariants({ selected })}
  >
    <AccountCompanyCell account={account} selected={selected} onSelectAccount={onSelectAccount} />
    <AccountSignalCell account={account} />
    <AccountGrowthCell account={account} labels={labels} formatValue={formatValue} />
    <AccountFitScoreCell account={account} labels={labels} formatValue={formatValue} />
    <td className="px-4 py-2.5 text-right align-middle whitespace-nowrap">
      <button
        type="button"
        aria-pressed={saved}
        onClick={() => onToggleSave(account)}
        className={accountsSaveButtonVariants({ saved })}
      >
        <Bookmark className="size-3" aria-hidden="true" />
        <span>{saved ? labels.savedAction : labels.saveAction}</span>
      </button>
    </td>
  </tr>
);

const AccountsTableHead = ({ labels }: { labels: AccountsDatabaseScreenLabels }) => (
  <thead className="sticky top-0 z-10 bg-card">
    <tr className="border-b border-border/60 bg-card text-[11px] font-medium text-muted-foreground">
      <th scope="col" className="px-4 py-2 font-medium">
        {labels.colCompany}
      </th>
      <th scope="col" className="px-4 py-2 font-medium">
        {labels.colSignal}
      </th>
      <th scope="col" className="px-4 py-2 font-medium">
        {labels.colTeamGrowth}
      </th>
      <th scope="col" className="px-4 py-2 font-medium">
        {labels.colFitScore}
      </th>
      <th scope="col" className="px-4 py-2 text-right font-medium">
        {labels.colActions}
      </th>
    </tr>
  </thead>
);

export const AccountsDatabaseTable = (p: AccountsDatabaseTableProps) => {
  if (p.accounts.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-card px-6 py-16 text-center">
        <p className="m-0 text-xs text-muted-foreground">{p.labels.noMatchesTitle}</p>
        <button
          type="button"
          onClick={p.onResetFilters}
          className={accountsSaveButtonVariants({ saved: false })}
        >
          {p.labels.resetFiltersAction}
        </button>
      </div>
    );
  }
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={accountsTableScrollClass}
    >
      <table className="w-full min-w-[660px] border-collapse text-left">
        <caption className="sr-only">{p.labels.tableCaption}</caption>
        <AccountsTableHead labels={p.labels} />
        <tbody>
          {p.accounts.map((account) => (
            <AccountTableRow
              key={account.id}
              account={account}
              selected={p.selectedAccountId === account.id}
              saved={p.savedIds.has(account.id)}
              labels={p.labels}
              formatValue={p.formatValue}
              onSelectAccount={p.onSelectAccount}
              onToggleSave={p.onToggleSave}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};
