"use client";

import { ExternalLink, Plug, SearchX, Settings2, ShieldAlert, Unplug } from "lucide-react";
import {
  getIntegrationMonogram,
  getIntegrationStatusLabel,
  isSafeIntegrationDocsUrl,
  type ResolvedIntegrationItem,
} from "./integrations-screen.a-model.js";
import type { IntegrationAppItem, IntegrationsScreenLabels } from "./integrations-screen.types.js";
import {
  integrationsCardClass,
  integrationsDangerBtnClass,
  integrationsPrimaryBtnClass,
  integrationsSecondaryBtnClass,
  integrationsStatusBadgeVariants,
  integrationsToneVariants,
} from "./integrations-screen.variants.js";

const IntegrationDocsLink = ({
  item,
  labels,
  onOpenDocs,
}: {
  item: ResolvedIntegrationItem;
  labels: IntegrationsScreenLabels;
  onOpenDocs?: (item: IntegrationAppItem, url: string) => void;
}) => {
  if (!item.docsUrl) return null;
  const safeUrl = isSafeIntegrationDocsUrl(item.docsUrl) ? item.docsUrl.trim() : undefined;
  if (!safeUrl) {
    return (
      <span
        data-slot="integrations-blocked-link"
        className="inline-flex items-center gap-1 text-[11px] font-medium text-warning"
      >
        <ShieldAlert className="size-3.5" aria-hidden="true" />
        <span>{labels.blockedDocsNotice}</span>
      </span>
    );
  }
  return (
    <a
      href={safeUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-slot="integrations-docs-link"
      onClick={() => onOpenDocs?.(item, safeUrl)}
      className="inline-flex items-center gap-1 rounded text-xs font-medium text-info no-underline transition-colors duration-(--ui-duration-fast) outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span>{item.docsLabel ?? labels.docsLinkLabel}</span>
      <ExternalLink className="size-3" aria-hidden="true" />
    </a>
  );
};

const IntegrationCardActions = ({
  item,
  labels,
  onConnect,
  onConfigure,
  onDisconnect,
}: {
  item: ResolvedIntegrationItem;
  labels: IntegrationsScreenLabels;
  onConnect: (item: IntegrationAppItem) => void;
  onConfigure: (item: IntegrationAppItem) => void;
  onDisconnect: (item: IntegrationAppItem) => void;
}) => {
  if (item.effectiveStatus === "disconnected") {
    return (
      <button
        type="button"
        data-slot="integrations-connect-btn"
        onClick={() => onConnect(item)}
        className={integrationsPrimaryBtnClass}
      >
        <Plug className="size-3.5" aria-hidden="true" />
        <span>{labels.connectAction}</span>
      </button>
    );
  }
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        data-slot="integrations-configure-btn"
        onClick={() => onConfigure(item)}
        className={integrationsSecondaryBtnClass}
      >
        <Settings2 className="size-3.5" aria-hidden="true" />
        <span>{labels.configureAction}</span>
      </button>
      <button
        type="button"
        data-slot="integrations-disconnect-btn"
        onClick={() => onDisconnect(item)}
        className={integrationsDangerBtnClass}
      >
        <Unplug className="size-3.5" aria-hidden="true" />
        <span>{labels.disconnectAction}</span>
      </button>
    </div>
  );
};

interface IntegrationAppCardProps {
  item: ResolvedIntegrationItem;
  labels: IntegrationsScreenLabels;
  onConnect: (item: IntegrationAppItem) => void;
  onConfigure: (item: IntegrationAppItem) => void;
  onDisconnect: (item: IntegrationAppItem) => void;
  onOpenDocs?: (item: IntegrationAppItem, url: string) => void;
}

const IntegrationAppCard = (p: IntegrationAppCardProps) => (
  <article
    data-slot="integrations-card"
    data-integration-id={p.item.id}
    data-connection-status={p.item.effectiveStatus}
    className={integrationsCardClass}
  >
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={integrationsToneVariants({ tone: p.item.tone ?? "primary" })}
          aria-hidden="true"
        >
          {p.item.icon ?? getIntegrationMonogram(p.item)}
        </span>
        <div className="min-w-0">
          <h2 className="m-0 truncate text-sm font-semibold text-foreground">{p.item.name}</h2>
          <span className="mt-0.5 inline-flex items-center rounded-md bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-secondary-foreground">
            {p.item.categoryLabel}
          </span>
        </div>
      </div>
      <span className={integrationsStatusBadgeVariants({ status: p.item.effectiveStatus })}>
        {getIntegrationStatusLabel(p.item.effectiveStatus, p.labels)}
      </span>
    </div>
    <p className="m-0 line-clamp-2 text-xs text-muted-foreground">{p.item.description}</p>
    {p.item.accountHint && p.item.effectiveStatus !== "disconnected" && (
      <p className="m-0 truncate font-mono text-[11px] text-muted-foreground">
        {p.item.accountHint}
      </p>
    )}
    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
      <IntegrationDocsLink item={p.item} labels={p.labels} onOpenDocs={p.onOpenDocs} />
      <IntegrationCardActions
        item={p.item}
        labels={p.labels}
        onConnect={p.onConnect}
        onConfigure={p.onConfigure}
        onDisconnect={p.onDisconnect}
      />
    </div>
  </article>
);

export interface IntegrationsGridProps {
  items: readonly ResolvedIntegrationItem[];
  labels: IntegrationsScreenLabels;
  onConnect: (item: IntegrationAppItem) => void;
  onConfigure: (item: IntegrationAppItem) => void;
  onDisconnect: (item: IntegrationAppItem) => void;
  onOpenDocs?: (item: IntegrationAppItem, url: string) => void;
  onResetFilters: () => void;
}

export const IntegrationsGrid = (p: IntegrationsGridProps) => {
  if (p.items.length === 0) {
    return (
      <div className="p-4 @[640px]:p-6">
        <div
          data-slot="integrations-filtered-empty"
          className="box-border flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-12 text-center"
        >
          <span className="inline-flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <SearchX className="size-5" aria-hidden="true" />
          </span>
          <p className="m-0 text-sm font-semibold text-foreground">{p.labels.filteredEmptyTitle}</p>
          <p className="m-0 max-w-sm text-xs text-muted-foreground">
            {p.labels.filteredEmptyDescription}
          </p>
          <button
            type="button"
            onClick={p.onResetFilters}
            className={integrationsSecondaryBtnClass}
          >
            {p.labels.resetFiltersAction}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      data-slot="integrations-grid"
      className="grid grid-cols-1 gap-3.5 p-4 @[560px]:grid-cols-2 @[640px]:p-6 @[920px]:grid-cols-3"
    >
      {p.items.map((item) => (
        <IntegrationAppCard
          key={item.id}
          item={item}
          labels={p.labels}
          onConnect={p.onConnect}
          onConfigure={p.onConfigure}
          onDisconnect={p.onDisconnect}
          onOpenDocs={p.onOpenDocs}
        />
      ))}
    </div>
  );
};
