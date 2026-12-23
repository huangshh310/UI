"use client";

import { ExternalLink, ShieldAlert, Sparkles } from "lucide-react";
import {
  clampAccountScore,
  formatAccountNumber,
  isSafeAccountHref,
} from "./accounts-database-screen.a-model.js";
import type {
  AccountBusinessSignal,
  AccountFitFactor,
  AccountsDatabaseScreenLabels,
} from "./accounts-database-screen.types.js";
import {
  accountsFitFillVariants,
  accountsSaveButtonVariants,
  accountsSignalBadgeVariants,
} from "./accounts-database-screen.variants.js";

export const AccountWebsiteLink = ({
  websiteUrl,
  labels,
}: {
  websiteUrl?: string;
  labels: AccountsDatabaseScreenLabels;
}) => {
  if (!websiteUrl) return null;
  if (!isSafeAccountHref(websiteUrl)) {
    return (
      <span className="inline-flex items-center gap-1 rounded-[5px] bg-warning/15 px-1.5 py-0.5 text-[11px] font-medium text-warning">
        <ShieldAlert className="size-3" aria-hidden="true" />
        <span>{labels.blockedLinkNotice}</span>
      </span>
    );
  }
  return (
    <a
      href={websiteUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={accountsSaveButtonVariants({ saved: false })}
    >
      <span>{labels.visitWebsiteAction}</span>
      <ExternalLink className="size-3" aria-hidden="true" />
    </a>
  );
};

export const AccountSignalsSection = ({
  signals,
  labels,
}: {
  signals: readonly AccountBusinessSignal[];
  labels: AccountsDatabaseScreenLabels;
}) => (
  <section className="flex flex-col gap-2 border-t border-border/50 px-4 py-3">
    <h3 className="m-0 text-[11px] font-medium text-muted-foreground">{labels.signalsHeading}</h3>
    <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
      {signals.map((signal) => (
        <li key={signal.id} className="flex flex-col gap-1 py-2.5 first:pt-0 last:pb-0">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className={accountsSignalBadgeVariants({ tone: signal.tone ?? "primary" })}>
              <Sparkles className="size-3 shrink-0" aria-hidden="true" />
              <span>{signal.label}</span>
            </span>
            {signal.detectedAt && (
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {signal.detectedAt}
              </span>
            )}
          </div>
          {signal.detail && (
            <p className="m-0 text-xs leading-relaxed text-foreground">{signal.detail}</p>
          )}
          {signal.sourceUrl && isSafeAccountHref(signal.sourceUrl) && (
            <a
              href={signal.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-1 text-[11px] font-medium text-info underline-offset-2 hover:underline"
            >
              <span>{signal.sourceUrl}</span>
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          )}
        </li>
      ))}
    </ul>
  </section>
);

export const AccountFitBreakdownSection = ({
  factors,
  labels,
  formatValue,
}: {
  factors: readonly AccountFitFactor[];
  labels: AccountsDatabaseScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  if (factors.length === 0) return null;
  return (
    <section className="flex flex-col gap-2.5 border-t border-border/50 px-4 py-3">
      <h3 className="m-0 text-[11px] font-medium text-muted-foreground">
        {labels.fitBreakdownHeading}
      </h3>
      <div className="flex flex-col gap-2">
        {factors.map((factor) => {
          const val = clampAccountScore(factor.score);
          const tier = val >= 80 ? "high" : val >= 55 ? "medium" : "low";
          return (
            <div key={factor.id} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-foreground">{factor.label}</span>
                <span className="font-mono font-medium text-muted-foreground tabular-nums">
                  {formatAccountNumber(val, formatValue)}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                <div className={accountsFitFillVariants({ tier })} style={{ width: `${val}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
