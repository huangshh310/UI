"use client";

import { Bookmark, Building2, MapPin, Send, UserRound, X } from "lucide-react";
import { useId } from "react";
import {
  clampAccountScore,
  formatAccountNumber,
  resolveAccountFitTier,
  resolveAccountMonogram,
  resolveAccountMonogramTone,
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
  accountsMonogramVariants,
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
}) => {
  const tone = resolveAccountMonogramTone(account.name);
  return (
    <div className="flex items-start justify-between gap-2 px-4 py-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <span aria-hidden="true" className={accountsMonogramVariants({ tone, size: "md" })}>
          {resolveAccountMonogram(account)}
        </span>
        <div className="min-w-0">
          <span className="block text-[11px] font-medium text-muted-foreground">
            {labels.detailPanelLabel}
          </span>
          <h2 id={headingId} className="m-0 truncate text-sm font-semibold text-foreground">
            {account.name}
          </h2>
          <span className="block truncate font-mono text-[11px] text-muted-foreground">
            {account.domain}
          </span>
        </div>
      </div>
      <button
        type="button"
        aria-label={labels.closeDetailLabel}
        onClick={onClose}
        className="box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
};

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
          <span className="font-mono tabular-nums">
            {formatAccountNumber(clampAccountScore(account.fitScore), formatValue)}
          </span>
        </span>
        <span className="inline-flex items-center gap-1">
          <Building2 className="size-3" aria-hidden="true" />
          <span>{account.industry}</span>
        </span>
        {account.stage && (
          <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[11px] text-foreground">
            {account.stage}
          </span>
        )}
        {account.headquarters && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3" aria-hidden="true" />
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
  <div className="flex flex-wrap items-center gap-1.5">
    <button
      type="button"
      aria-pressed={saved}
      onClick={() => onToggleSave(account)}
      className={accountsSaveButtonVariants({ saved })}
    >
      <Bookmark className="size-3" aria-hidden="true" />
      <span>{saved ? labels.savedAction : labels.saveAction}</span>
    </button>
    {onFollowUp && (
      <button
        type="button"
        onClick={() => onFollowUp(account)}
        className={accountsPrimaryButtonClass}
      >
        <Send className="size-3" aria-hidden="true" />
        <span>{labels.followUpAction}</span>
      </button>
    )}
    <AccountWebsiteLink websiteUrl={account.websiteUrl} labels={labels} />
  </div>
);

const AccountContactSection = ({
  keyContact,
  heading,
}: {
  keyContact?: string;
  heading: string;
}) => {
  if (!keyContact) return null;
  return (
    <section className="flex flex-col gap-1.5 border-t border-border/50 px-4 py-3">
      <h3 className="m-0 text-[11px] font-medium text-muted-foreground">{heading}</h3>
      <div className="flex items-center gap-2 text-xs">
        <UserRound className="size-3.5 shrink-0 text-info" aria-hidden="true" />
        <span className="truncate font-medium text-foreground">{keyContact}</span>
      </div>
    </section>
  );
};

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
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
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
      <div className="flex flex-col gap-3 border-t border-border/50 px-4 py-3">
        <AccountDetailMeta account={account} labels={labels} formatValue={formatValue} />
        <AccountDetailActions
          account={account}
          saved={saved}
          labels={labels}
          onToggleSave={onToggleSave}
          onFollowUp={onFollowUp}
        />
      </div>
      <AccountContactSection keyContact={account.keyContact} heading={labels.contactHeading} />
      <AccountFitBreakdownSection
        factors={account.fitFactors ?? []}
        labels={labels}
        formatValue={formatValue}
      />
      <AccountSignalsSection signals={allSignals} labels={labels} />
    </aside>
  );
};
