"use client";

import { Bookmark, Building2, MapPin, Send, UserRound, X } from "lucide-react";
import { useId } from "react";
import {
  clampAccountScore,
  formatAccountNumber,
  resolveAccountFitTier,
  resolveAccountMonogram,
} from "./accounts-database-screen.a-model.js";
import {
  AccountFitBreakdownSection,
  AccountSignalsSection,
  AccountWebsiteLink,
} from "./accounts-database-screen.d-detail-sections.js";
import type {
  AccountRecord,
  AccountsDatabaseScreenLabels,
} from "./accounts-database-screen.types.js";
import {
  accountsDetailPanelClass,
  accountsFitTierBadgeVariants,
  accountsPrimaryButtonClass,
  accountsSaveButtonVariants,
} from "./accounts-database-screen.variants.js";

export interface AccountsDetailPanelProps {
  account: AccountRecord;
  saved: boolean;
  labels: AccountsDatabaseScreenLabels;
  formatValue?: (value: number) => string;
  onToggleSave: (account: AccountRecord) => void;
  onFollowUp?: (account: AccountRecord) => void;
  onClose: () => void;
}

const AccountDetailHeader = ({
  headingId,
  account,
  labels,
  onClose,
}: {
  headingId: string;
  account: AccountRecord;
  labels: AccountsDatabaseScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-secondary font-mono text-sm font-semibold text-foreground">
        {resolveAccountMonogram(account)}
      </span>
      <div className="min-w-0">
        <span className="text-[11px] font-medium text-muted-foreground">
          {labels.detailPanelLabel}
        </span>
        <h2 id={headingId} className="m-0 truncate text-base font-semibold text-foreground">
          {account.name}
        </h2>
      </div>
    </div>
    <button
      type="button"
      aria-label={labels.closeDetailLabel}
      onClick={onClose}
      className={accountsSaveButtonVariants({ saved: false })}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

const AccountDetailMeta = ({
  account,
  labels,
  formatValue,
}: {
  account: AccountRecord;
  labels: AccountsDatabaseScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const tier = resolveAccountFitTier(account);
  return (
    <>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span className={accountsFitTierBadgeVariants({ tier })}>
          {labels.fitTierLabels[tier]} ·{" "}
          {formatAccountNumber(clampAccountScore(account.fitScore), formatValue)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Building2 className="size-3.5" aria-hidden="true" />
          <span>{account.industry}</span>
        </span>
        {account.stage && (
          <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[11px] text-foreground">
            {account.stage}
          </span>
        )}
        {account.headquarters && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" aria-hidden="true" />
            <span>{account.headquarters}</span>
          </span>
        )}
      </div>
      {account.summary && (
        <p className="m-0 text-xs leading-relaxed text-foreground">{account.summary}</p>
      )}
    </>
  );
};

const AccountDetailActions = ({
  account,
  saved,
  labels,
  onToggleSave,
  onFollowUp,
}: Pick<
  AccountsDetailPanelProps,
  "account" | "saved" | "labels" | "onToggleSave" | "onFollowUp"
>) => (
  <div className="flex flex-wrap items-center gap-2">
    <button
      type="button"
      aria-pressed={saved}
      onClick={() => onToggleSave(account)}
      className={accountsSaveButtonVariants({ saved })}
    >
      <Bookmark className="size-3.5" aria-hidden="true" />
      <span>{saved ? labels.savedAction : labels.saveAction}</span>
    </button>
    {onFollowUp && (
      <button
        type="button"
        onClick={() => onFollowUp(account)}
        className={accountsPrimaryButtonClass}
      >
        <Send className="size-3.5" aria-hidden="true" />
        <span>{labels.followUpAction}</span>
      </button>
    )}
    <AccountWebsiteLink websiteUrl={account.websiteUrl} labels={labels} />
  </div>
);

export const AccountsDetailPanel = ({
  account,
  saved,
  labels,
  formatValue,
  onToggleSave,
  onFollowUp,
  onClose,
}: AccountsDetailPanelProps) => {
  const headingId = useId();
  const allSignals =
    account.signals && account.signals.length > 0 ? account.signals : [account.latestSignal];

  return (
    <aside
      data-slot="accounts-detail-panel"
      aria-labelledby={headingId}
      className={accountsDetailPanelClass}
    >
      <AccountDetailHeader
        headingId={headingId}
        account={account}
        labels={labels}
        onClose={onClose}
      />
      <AccountDetailMeta account={account} labels={labels} formatValue={formatValue} />
      <AccountDetailActions
        account={account}
        saved={saved}
        labels={labels}
        onToggleSave={onToggleSave}
        onFollowUp={onFollowUp}
      />
      {account.keyContact && (
        <div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-xs">
          <UserRound className="size-4 shrink-0 text-info" aria-hidden="true" />
          <div className="min-w-0">
            <div className="text-[11px] text-muted-foreground">{labels.contactHeading}</div>
            <div className="truncate font-medium text-foreground">{account.keyContact}</div>
          </div>
        </div>
      )}
      <AccountFitBreakdownSection
        factors={account.fitFactors ?? []}
        labels={labels}
        formatValue={formatValue}
      />
      <AccountSignalsSection signals={allSignals} labels={labels} />
    </aside>
  );
};
