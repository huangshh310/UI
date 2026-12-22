"use client";

import {
  Bell,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Filter,
  Search,
  Sparkles,
} from "lucide-react";
import { useId } from "react";
import {
  formatMailNumber,
  resolveMailInitials,
  resolveMailUnread,
} from "./mail-inbox-screen.a-model.js";
import type {
  MailInboxItem,
  MailInboxScreenLabels,
  MailTriageGroup,
} from "./mail-inbox-screen.types.js";
import {
  mailInboxFilterButtonVariants,
  mailInboxGroupBadgeVariants,
  mailInboxOutlineButtonClass,
  mailInboxRowVariants,
} from "./mail-inbox-screen.variants.js";

export interface MailInboxListPaneProps {
  title?: string;
  subtitle?: string;
  agentSummary?: string;
  grouped: readonly { group: MailTriageGroup; items: readonly MailInboxItem[] }[];
  totalVisible: number;
  searchQuery: string;
  unreadOnly: boolean;
  collapsedSet: ReadonlySet<MailTriageGroup>;
  selectedMailId: string | null;
  readOverrides: ReadonlyMap<string, boolean>;
  labels: MailInboxScreenLabels;
  formatValue?: (value: number) => string;
  onSearchChange: (query: string) => void;
  onToggleUnreadOnly: () => void;
  onToggleGroup: (group: MailTriageGroup) => void;
  onSelectMail: (mail: MailInboxItem) => void;
  onResetFilters: () => void;
}

const MailGroupIcon = ({ group }: { group: MailTriageGroup }) => {
  if (group === "needs_you") return <CircleAlert className="size-3.5" aria-hidden="true" />;
  if (group === "drafted_reply") return <Sparkles className="size-3.5" aria-hidden="true" />;
  return <Bell className="size-3.5" aria-hidden="true" />;
};

const MailListItemButton = ({
  mail,
  selected,
  unread,
  labels,
  onSelect,
}: {
  mail: MailInboxItem;
  selected: boolean;
  unread: boolean;
  labels: MailInboxScreenLabels;
  onSelect: (mail: MailInboxItem) => void;
}) => (
  <button
    type="button"
    data-slot="mail-list-item"
    aria-pressed={selected}
    onClick={() => onSelect(mail)}
    className={mailInboxRowVariants({ selected })}
  >
    <div className="flex w-full items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-[10px] font-semibold text-foreground">
          {resolveMailInitials(mail)}
        </span>
        <span className="truncate text-xs font-semibold text-foreground">{mail.senderName}</span>
        {unread && (
          <span className="inline-flex shrink-0 items-center rounded-full bg-info/12 px-1.5 py-0.5 text-[10px] font-medium text-info">
            {labels.unreadBadge}
          </span>
        )}
      </div>
      <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
        {mail.receivedAt}
      </span>
    </div>
    <div className="line-clamp-1 w-full text-xs font-medium text-foreground">{mail.subject}</div>
    <div className="line-clamp-2 w-full text-[11px] leading-relaxed text-muted-foreground">
      {mail.snippet}
    </div>
  </button>
);

const MailGroupToggleButton = ({
  group,
  countText,
  collapsed,
  panelId,
  label,
  onToggle,
}: {
  group: MailTriageGroup;
  countText: string;
  collapsed: boolean;
  panelId: string;
  label: string;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-expanded={!collapsed}
    aria-controls={panelId}
    onClick={onToggle}
    className="box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-transparent px-1.5 py-1 text-left outline-none hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
  >
    <div className="flex min-w-0 items-center gap-1.5">
      {collapsed ? (
        <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      ) : (
        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      )}
      <span className={mailInboxGroupBadgeVariants({ group })}>
        <MailGroupIcon group={group} />
        <span>{label}</span>
      </span>
    </div>
    <span className="font-mono text-[11px] text-muted-foreground">{countText}</span>
  </button>
);

interface MailGroupSectionProps {
  group: MailTriageGroup;
  items: readonly MailInboxItem[];
  collapsed: boolean;
  selectedMailId: string | null;
  readOverrides: ReadonlyMap<string, boolean>;
  labels: MailInboxScreenLabels;
  formatValue?: (value: number) => string;
  onToggleGroup: (group: MailTriageGroup) => void;
  onSelectMail: (mail: MailInboxItem) => void;
}

const MailGroupSection = (p: MailGroupSectionProps) => {
  const panelId = useId();
  return (
    <section
      data-slot="mail-group-section"
      data-group={p.group}
      className="flex flex-col gap-1.5 rounded-2xl border border-border bg-card p-2.5"
    >
      <MailGroupToggleButton
        group={p.group}
        countText={p.labels.countSuffix(formatMailNumber(p.items.length, p.formatValue))}
        collapsed={p.collapsed}
        panelId={panelId}
        label={p.labels.groupLabels[p.group]}
        onToggle={() => p.onToggleGroup(p.group)}
      />
      {!p.collapsed && (
        <div id={panelId} className="flex flex-col gap-1">
          {p.items.map((mail) => (
            <MailListItemButton
              key={mail.id}
              mail={mail}
              selected={p.selectedMailId === mail.id}
              unread={resolveMailUnread(mail, p.readOverrides)}
              labels={p.labels}
              onSelect={p.onSelectMail}
            />
          ))}
        </div>
      )}
    </section>
  );
};

const MailSearchToolbar = ({
  searchQuery,
  unreadOnly,
  labels,
  onSearchChange,
  onToggleUnreadOnly,
}: {
  searchQuery: string;
  unreadOnly: boolean;
  labels: MailInboxScreenLabels;
  onSearchChange: (query: string) => void;
  onToggleUnreadOnly: () => void;
}) => (
  <div className="flex items-center gap-2">
    <div className="box-border flex h-9 min-w-0 flex-1 items-center gap-2 rounded-xl border border-border shadow-xs bg-card px-3 transition-colors duration-(--ui-duration-fast) focus-within:ring-2 focus-within:ring-ring/25">
      <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <input
        type="search"
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder={labels.searchPlaceholder}
        aria-label={labels.searchAriaLabel}
        className="box-border w-full min-w-0 border-0 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
      />
    </div>
    <button
      type="button"
      aria-pressed={unreadOnly}
      onClick={onToggleUnreadOnly}
      className={mailInboxFilterButtonVariants({ active: unreadOnly })}
    >
      <Filter className="size-3.5" aria-hidden="true" />
      <span>{labels.unreadOnlyAction}</span>
    </button>
  </div>
);

const MailListHeader = ({
  regionLabelId,
  title,
  fallbackTitle,
  subtitle,
  agentSummary,
}: {
  regionLabelId: string;
  title?: string;
  fallbackTitle: string;
  subtitle?: string;
  agentSummary?: string;
}) => (
  <header className="flex flex-col gap-1">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 id={regionLabelId} className="m-0 text-lg font-semibold text-foreground">
        {title ?? fallbackTitle}
      </h2>
      {agentSummary && (
        <span className="inline-flex items-center gap-1 rounded-full bg-info/12 px-2.5 py-0.5 text-[11px] font-medium text-info">
          <Sparkles className="size-3" aria-hidden="true" />
          <span>{agentSummary}</span>
        </span>
      )}
    </div>
    {subtitle && <p className="m-0 text-xs text-muted-foreground">{subtitle}</p>}
  </header>
);

export const MailInboxListPane = (p: MailInboxListPaneProps) => {
  const regionLabelId = useId();
  return (
    <section
      aria-labelledby={regionLabelId}
      className="flex min-w-0 flex-col gap-3 @[880px]:w-96 @[880px]:shrink-0"
    >
      <MailListHeader
        regionLabelId={regionLabelId}
        title={p.title}
        fallbackTitle={p.labels.listRegionLabel}
        subtitle={p.subtitle}
        agentSummary={p.agentSummary}
      />
      <MailSearchToolbar
        searchQuery={p.searchQuery}
        unreadOnly={p.unreadOnly}
        labels={p.labels}
        onSearchChange={p.onSearchChange}
        onToggleUnreadOnly={p.onToggleUnreadOnly}
      />
      {p.totalVisible === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-border bg-card p-6 text-center">
          <p className="m-0 text-xs text-muted-foreground">{p.labels.noMatchingMails}</p>
          <button type="button" onClick={p.onResetFilters} className={mailInboxOutlineButtonClass}>
            {p.labels.resetFiltersAction}
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {p.grouped.map(({ group, items }) => (
            <MailGroupSection
              key={group}
              group={group}
              items={items}
              collapsed={p.collapsedSet.has(group)}
              selectedMailId={p.selectedMailId}
              readOverrides={p.readOverrides}
              labels={p.labels}
              formatValue={p.formatValue}
              onToggleGroup={p.onToggleGroup}
              onSelectMail={p.onSelectMail}
            />
          ))}
        </div>
      )}
    </section>
  );
};
