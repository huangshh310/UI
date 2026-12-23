"use client";

/**
 * IntegrationsScreen 分类分组双列无边框应用行与连接操作按钮。
 */
import { Check, ExternalLink, Plus, SearchX, Settings2, ShieldAlert } from "lucide-react";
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

const IntegrationDocsInline = (p: {
  item: ResolvedIntegrationItem;
  labels: IntegrationsScreenLabels;
  onOpenDocs?: (item: IntegrationAppItem, url: string) => void;
}) => {
  if (!p.item.docsUrl) return null;
  const safeUrl = isSafeIntegrationDocsUrl(p.item.docsUrl) ? p.item.docsUrl.trim() : undefined;
  if (!safeUrl) {
    return (
      <span
        data-slot="integrations-blocked-link"
        className="inline-flex items-center gap-0.5 text-[10.5px] font-medium text-warning"
      >
        <ShieldAlert className="size-3" aria-hidden="true" />
        <span>{p.labels.blockedDocsNotice}</span>
      </span>
    );
  }
  return (
    <a
      href={safeUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-slot="integrations-docs-link"
      onClick={() => p.onOpenDocs?.(p.item, safeUrl)}
      className="inline-flex items-center gap-0.5 rounded text-[11px] text-muted-foreground no-underline transition-colors duration-(--ui-duration-fast) outline-none hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span>{p.item.docsLabel ?? p.labels.docsLinkLabel}</span>
      <ExternalLink className="size-2.5" aria-hidden="true" />
    </a>
  );
};

const IntegrationCardActions = (p: {
  item: ResolvedIntegrationItem;
  labels: IntegrationsScreenLabels;
  onConnect: (item: IntegrationAppItem) => void;
  onConfigure: (item: IntegrationAppItem) => void;
  onDisconnect: (item: IntegrationAppItem) => void;
}) => {
  if (p.item.effectiveStatus === "disconnected") {
    return (
      <button
        type="button"
        data-slot="integrations-connect-btn"
        onClick={() => p.onConnect(p.item)}
        className={integrationsPrimaryBtnClass}
      >
        <Plus className="size-3.5" aria-hidden="true" />
        <span>{p.labels.connectAction}</span>
      </button>
    );
  }
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <button
        type="button"
        data-slot="integrations-configure-btn"
        onClick={() => p.onConfigure(p.item)}
        className={integrationsSecondaryBtnClass}
      >
        <Settings2 className="size-3" aria-hidden="true" />
        <span>{p.labels.configureAction}</span>
      </button>
      <button
        type="button"
        data-slot="integrations-disconnect-btn"
        onClick={() => p.onDisconnect(p.item)}
        className={integrationsDangerBtnClass}
      >
        <Check className="size-3" aria-hidden="true" />
        <span>{p.labels.disconnectAction}</span>
      </button>
    </div>
  );
};

const IntegrationAppRow = (p: {
  item: ResolvedIntegrationItem;
  labels: IntegrationsScreenLabels;
  onConnect: (item: IntegrationAppItem) => void;
  onConfigure: (item: IntegrationAppItem) => void;
  onDisconnect: (item: IntegrationAppItem) => void;
  onOpenDocs?: (item: IntegrationAppItem, url: string) => void;
}) => (
  <article
    data-slot="integrations-card"
    data-integration-id={p.item.id}
    data-connection-status={p.item.effectiveStatus}
    className={integrationsCardClass}
  >
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <span
        className={integrationsToneVariants({ tone: p.item.tone ?? "primary" })}
        aria-hidden="true"
      >
        {p.item.icon ?? getIntegrationMonogram(p.item)}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <h3 className="m-0 truncate text-[12.5px] font-semibold text-foreground">
            {p.item.name}
          </h3>
          {p.item.effectiveStatus !== "disconnected" && (
            <span className={integrationsStatusBadgeVariants({ status: p.item.effectiveStatus })}>
              {getIntegrationStatusLabel(p.item.effectiveStatus, p.labels)}
            </span>
          )}
          <IntegrationDocsInline item={p.item} labels={p.labels} onOpenDocs={p.onOpenDocs} />
        </div>
        <p className="m-0 mt-0.5 truncate text-[11.5px] text-muted-foreground">
          {p.item.accountHint && p.item.effectiveStatus !== "disconnected"
            ? `${p.item.accountHint} · ${p.item.description}`
            : p.item.description}
        </p>
      </div>
    </div>
    <IntegrationCardActions
      item={p.item}
      labels={p.labels}
      onConnect={p.onConnect}
      onConfigure={p.onConfigure}
      onDisconnect={p.onDisconnect}
    />
  </article>
);

const groupByCategory = (items: readonly ResolvedIntegrationItem[]) => {
  const map = new Map<string, { label: string; items: ResolvedIntegrationItem[] }>();
  for (const item of items) {
    const existing = map.get(item.categoryId);
    if (existing) existing.items.push(item);
    else map.set(item.categoryId, { label: item.categoryLabel, items: [item] });
  }
  return [...map.entries()];
};

export interface IntegrationsGridProps {
  items: readonly ResolvedIntegrationItem[];
  grouped?: boolean;
  labels: IntegrationsScreenLabels;
  onConnect: (item: IntegrationAppItem) => void;
  onConfigure: (item: IntegrationAppItem) => void;
  onDisconnect: (item: IntegrationAppItem) => void;
  onOpenDocs?: (item: IntegrationAppItem, url: string) => void;
  onResetFilters: () => void;
}

const IntegrationsFilteredEmpty = (p: {
  labels: IntegrationsScreenLabels;
  onResetFilters: () => void;
}) => (
  <div className="mx-auto w-full max-w-[820px] px-6 py-4 @[720px]:px-8">
    <div
      data-slot="integrations-filtered-empty"
      className="box-border flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-secondary/25 px-4 py-12 text-center"
    >
      <span className="inline-flex size-10 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
        <SearchX className="size-5" aria-hidden="true" />
      </span>
      <p className="m-0 text-[13px] font-semibold text-foreground">{p.labels.filteredEmptyTitle}</p>
      <p className="m-0 max-w-sm text-[12px] text-muted-foreground">
        {p.labels.filteredEmptyDescription}
      </p>
      <button type="button" onClick={p.onResetFilters} className={integrationsSecondaryBtnClass}>
        {p.labels.resetFiltersAction}
      </button>
    </div>
  </div>
);

export const IntegrationsGrid = (p: IntegrationsGridProps) => {
  if (p.items.length === 0) {
    return <IntegrationsFilteredEmpty labels={p.labels} onResetFilters={p.onResetFilters} />;
  }
  const sections = p.grouped
    ? groupByCategory(p.items)
    : ([["filtered", { label: "", items: [...p.items] }]] as const);

  return (
    <div
      data-slot="integrations-grid"
      className="mx-auto flex w-full max-w-[820px] flex-col gap-6 px-6 pt-2 pb-8 @[720px]:px-8"
    >
      {sections.map(([groupId, group]) => (
        <section key={groupId} className="flex flex-col gap-2">
          {group.label && (
            <h2 className="m-0 px-2.5 text-[12px] font-semibold text-foreground">{group.label}</h2>
          )}
          <div className="grid grid-cols-1 gap-x-6 gap-y-1 @[640px]:grid-cols-2">
            {group.items.map((item) => (
              <IntegrationAppRow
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
        </section>
      ))}
    </div>
  );
};
