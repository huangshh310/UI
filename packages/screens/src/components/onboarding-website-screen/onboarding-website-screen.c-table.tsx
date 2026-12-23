"use client";

import { Database, ExternalLink, ShieldAlert, Trash2 } from "lucide-react";
import {
  formatWebsiteNumber,
  getWebsiteCategoryLabel,
  getWebsiteDisplayLabel,
  getWebsiteStatusLabel,
  parseSafeWebsiteUrl,
} from "./onboarding-website-screen.a-model.js";
import type {
  OnboardingWebsiteScreenLabels,
  OnboardingWebsiteSourceItem,
} from "./onboarding-website-screen.types.js";
import {
  onboardingWebsiteScrollClass,
  onboardingWebsiteStatusBadgeVariants,
} from "./onboarding-website-screen.variants.js";

const WebsiteSourceUrlCell = ({
  item,
  labels,
}: {
  item: OnboardingWebsiteSourceItem;
  labels: OnboardingWebsiteScreenLabels;
}) => {
  const safe = parseSafeWebsiteUrl(item.url);
  if (!safe) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-warning">
        <ShieldAlert className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">{item.hostname ?? item.url}</span>
        <span className="rounded-[5px] bg-warning/14 px-1.5 py-0.5 text-[10px] font-medium text-warning">
          {labels.blockedUrlBadge}
        </span>
      </span>
    );
  }
  return (
    <a
      href={safe.href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex max-w-full items-center gap-1 rounded text-xs font-medium text-foreground no-underline transition-colors duration-(--ui-duration-fast) outline-none hover:text-info hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
    >
      <span className="truncate">{getWebsiteDisplayLabel(item)}</span>
      <ExternalLink className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
    </a>
  );
};

const WebsiteTableRow = ({
  item,
  labels,
  formatValue,
  onRemove,
}: {
  item: OnboardingWebsiteSourceItem;
  labels: OnboardingWebsiteScreenLabels;
  formatValue?: (value: number) => string;
  onRemove: (source: OnboardingWebsiteSourceItem) => void;
}) => (
  <tr
    data-source-id={item.id}
    data-crawl-status={item.status}
    className="border-b border-border/50 transition-colors duration-(--ui-duration-fast) last:border-b-0 hover:bg-secondary/25 motion-reduce:transition-none"
  >
    <td className="max-w-56 px-4 py-2.5 align-middle">
      <WebsiteSourceUrlCell item={item} labels={labels} />
    </td>
    <td className="px-3 py-2.5 align-middle">
      <span className="inline-flex rounded-[5px] bg-secondary/70 px-2 py-0.5 text-[11px] font-medium text-foreground">
        {item.categoryLabel ?? getWebsiteCategoryLabel(item.category, labels)}
      </span>
    </td>
    <td className="px-3 py-2.5 align-middle">
      <span className={onboardingWebsiteStatusBadgeVariants({ status: item.status })}>
        {getWebsiteStatusLabel(item.status, labels)}
      </span>
    </td>
    <td className="px-3 py-2.5 text-right align-middle font-mono text-xs text-foreground tabular-nums">
      {formatWebsiteNumber(item.pageCount, formatValue)}
    </td>
    <td className="px-3 py-2.5 text-right align-middle">
      <button
        type="button"
        aria-label={labels.removeSourceLabel(item.url)}
        onClick={() => onRemove(item)}
        className="box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/12 hover:text-destructive focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none"
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
      </button>
    </td>
  </tr>
);

export interface OnboardingWebsiteTablePaneProps {
  tableTitle?: string;
  tableSubtitle?: string;
  sources: readonly OnboardingWebsiteSourceItem[];
  labels: OnboardingWebsiteScreenLabels;
  formatValue?: (value: number) => string;
  onRemoveSource: (source: OnboardingWebsiteSourceItem) => void;
}

const WebsiteTableEmptyState = ({ labels }: { labels: OnboardingWebsiteScreenLabels }) => (
  <div
    data-slot="onboarding-website-table-empty"
    className="box-border flex flex-1 flex-col items-center justify-center gap-2 bg-card px-5 py-14 text-center"
  >
    <span className="inline-flex size-9 items-center justify-center rounded-xl bg-secondary/60 text-muted-foreground">
      <Database className="size-4" aria-hidden="true" />
    </span>
    <p className="m-0 text-sm font-semibold text-foreground">{labels.tableEmptyTitle}</p>
    <p className="m-0 max-w-xs text-xs text-muted-foreground">{labels.tableEmptyDescription}</p>
  </div>
);

const WebsiteKnowledgeTableHead = ({ labels }: { labels: OnboardingWebsiteScreenLabels }) => (
  <thead>
    <tr className="border-b border-border/50 bg-secondary/25 text-[11px] font-medium text-muted-foreground">
      <th scope="col" className="px-4 py-2.5 font-medium">
        {labels.colSource}
      </th>
      <th scope="col" className="px-3 py-2.5 font-medium">
        {labels.colCategory}
      </th>
      <th scope="col" className="px-3 py-2.5 font-medium">
        {labels.colStatus}
      </th>
      <th scope="col" className="px-3 py-2.5 text-right font-medium">
        {labels.colPages}
      </th>
      <th scope="col" className="px-3 py-2.5 text-right font-medium">
        {labels.colAction}
      </th>
    </tr>
  </thead>
);

const WebsiteKnowledgeTableBody = ({
  sources,
  labels,
  formatValue,
  onRemoveSource,
}: {
  sources: readonly OnboardingWebsiteSourceItem[];
  labels: OnboardingWebsiteScreenLabels;
  formatValue?: (value: number) => string;
  onRemoveSource: (source: OnboardingWebsiteSourceItem) => void;
}) => {
  if (sources.length === 0) return <WebsiteTableEmptyState labels={labels} />;
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={onboardingWebsiteScrollClass}
    >
      <table data-slot="onboarding-website-table" className="w-full border-collapse text-left">
        <WebsiteKnowledgeTableHead labels={labels} />
        <tbody>
          {sources.map((item) => (
            <WebsiteTableRow
              key={item.id}
              item={item}
              labels={labels}
              formatValue={formatValue}
              onRemove={onRemoveSource}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const OnboardingWebsiteTablePane = (p: OnboardingWebsiteTablePaneProps) => {
  const totalPages = p.sources.reduce((sum, item) => sum + item.pageCount, 0);

  return (
    <section
      data-slot="onboarding-website-table-pane"
      className="box-border flex min-h-0 min-w-0 flex-1 flex-col bg-card p-6 @[880px]:p-8"
    >
      <div className="box-border flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-secondary/20 p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)] @[880px]:p-5">
        <div className="box-border flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_4px_rgba(0,0,0,0.03)]">
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 px-4 py-3">
            <div className="min-w-0">
              <h2 className="m-0 text-sm font-semibold text-foreground">
                {p.tableTitle ?? p.labels.defaultTableTitle}
              </h2>
              {p.tableSubtitle && (
                <p className="m-0 mt-0.5 text-[11px] text-muted-foreground">{p.tableSubtitle}</p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                data-slot="onboarding-website-source-count"
                className="rounded-[5px] bg-secondary/70 px-2 py-0.5 font-mono text-[11px] font-medium text-foreground tabular-nums"
              >
                {p.labels.summarySources(formatWebsiteNumber(p.sources.length, p.formatValue))}
              </span>
              <span
                data-slot="onboarding-website-page-count"
                className="rounded-[5px] bg-success/12 px-2 py-0.5 font-mono text-[11px] font-medium text-success tabular-nums"
              >
                {p.labels.summaryPages(formatWebsiteNumber(totalPages, p.formatValue))}
              </span>
            </div>
          </header>

          <WebsiteKnowledgeTableBody
            sources={p.sources}
            labels={p.labels}
            formatValue={p.formatValue}
            onRemoveSource={p.onRemoveSource}
          />
        </div>
      </div>
    </section>
  );
};
