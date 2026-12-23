"use client";

import { ExternalLink, Link2 } from "lucide-react";
import {
  formatSettingsPrivacyNumber,
  isSafeSettingsPrivacyHref,
} from "./settings-privacy-screen.a-model.js";
import type {
  SettingsPrivacyScreenLabels,
  SettingsPrivacySharedChatItem,
} from "./settings-privacy-screen.types.js";
import {
  settingsPrivacyBadgeVariants,
  settingsPrivacyCardClass,
  settingsPrivacyDangerGhostBtnClass,
} from "./settings-privacy-screen.variants.js";

const PrivacySharedChatMeta = ({
  item,
  safeHref,
  labels,
  formatValue,
}: {
  item: SettingsPrivacySharedChatItem;
  safeHref?: string;
  labels: SettingsPrivacyScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
    {safeHref && (
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={labels.openShareLinkLabel(item.title)}
        className="inline-flex max-w-full items-center gap-1 truncate font-mono text-info underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="truncate">{safeHref}</span>
        <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
      </a>
    )}
    <span>{item.sharedAt}</span>
    {item.viewCount !== undefined && (
      <span className="font-mono">
        {labels.shareViewsCount(formatSettingsPrivacyNumber(item.viewCount, formatValue))}
      </span>
    )}
    {item.expiresAt && <span>{labels.shareExpiresPrefix(item.expiresAt)}</span>}
  </div>
);

const PrivacySharedChatRow = ({
  item,
  labels,
  formatValue,
  onRevoke,
}: {
  item: SettingsPrivacySharedChatItem;
  labels: SettingsPrivacyScreenLabels;
  formatValue?: (value: number) => string;
  onRevoke: () => void;
}) => {
  const safeHref = isSafeSettingsPrivacyHref(item.shareUrl) ? item.shareUrl : undefined;

  return (
    <li
      data-slot="settings-privacy-share-row"
      data-share-id={item.id}
      className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link2 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="truncate text-[13px] font-medium text-foreground">{item.title}</span>
          {!safeHref && (
            <span className={settingsPrivacyBadgeVariants({ tone: "warning" })}>
              {labels.invalidShareLinkBadge}
            </span>
          )}
        </div>
        <PrivacySharedChatMeta
          item={item}
          safeHref={safeHref}
          labels={labels}
          formatValue={formatValue}
        />
      </div>
      <button
        type="button"
        aria-label={labels.revokeShareAriaLabel(item.title)}
        onClick={onRevoke}
        className={settingsPrivacyDangerGhostBtnClass}
      >
        {labels.revokeShareAction}
      </button>
    </li>
  );
};

export interface SettingsPrivacySharesSectionProps {
  sharedChats: readonly SettingsPrivacySharedChatItem[];
  labels: SettingsPrivacyScreenLabels;
  formatValue?: (value: number) => string;
  onRevokeShare: (shareId: string) => void;
}

export const SettingsPrivacySharesSection = ({
  sharedChats,
  labels,
  formatValue,
  onRevokeShare,
}: SettingsPrivacySharesSectionProps) => (
  <section data-slot="settings-privacy-shares-section" className="flex min-w-0 flex-col gap-2.5">
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div className="flex flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.sharesSectionTitle}</h2>
        <p className="m-0 text-xs text-muted-foreground">{labels.sharesSectionDescription}</p>
      </div>
      <span className="inline-flex shrink-0 items-center rounded-[5px] bg-secondary px-2 py-0.5 font-mono text-[11px] font-medium leading-none text-muted-foreground">
        {labels.sharesCount(formatSettingsPrivacyNumber(sharedChats.length, formatValue))}
      </span>
    </div>
    <div className={settingsPrivacyCardClass}>
      {sharedChats.length === 0 ? (
        <div className="p-3">
          <p className="m-0 rounded-[10px] bg-secondary/45 px-4 py-4 text-center text-xs text-muted-foreground">
            {labels.sharesEmpty}
          </p>
        </div>
      ) : (
        <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
          {sharedChats.map((item) => (
            <PrivacySharedChatRow
              key={item.id}
              item={item}
              labels={labels}
              formatValue={formatValue}
              onRevoke={() => onRevokeShare(item.id)}
            />
          ))}
        </ul>
      )}
    </div>
  </section>
);
