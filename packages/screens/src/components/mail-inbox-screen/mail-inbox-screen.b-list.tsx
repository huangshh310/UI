"use client";

import { cn } from "@matt-ui/utils";
import { Bell, ChevronDown, ChevronRight, CircleAlert, Sparkles, Star } from "lucide-react";
import { useId } from "react";
import {
  formatMailNumber,
  resolveMailAvatarTone,
  resolveMailInitials,
  resolveMailUnread,
} from "./mail-inbox-screen.a-model.js";
import type {
  MailInboxItem,
  MailInboxScreenLabels,
  MailTriageGroup,
} from "./mail-inbox-screen.types.js";
import {
  mailInboxAvatarVariants,
  mailInboxGroupIconVariants,
  mailInboxOutlineButtonClass,
  mailInboxRowVariants,
  mailInboxScrollClass,
} from "./mail-inbox-screen.variants.js";

export interface MailInboxListPaneProps {
  subtitle?: string;
  grouped: readonly { group: MailTriageGroup; items: readonly MailInboxItem[] }[];
  totalVisible: number;
  collapsedSet: ReadonlySet<MailTriageGroup>;
  selectedMailId: string | null;
  readOverrides: ReadonlyMap<string, boolean>;
  starredIds: ReadonlySet<string>;
  labels: MailInboxScreenLabels;
  formatValue?: (value: number) => string;
  onToggleGroup: (group: MailTriageGroup) => void;
  onSelectMail: (mail: MailInboxItem) => void;
  onToggleStar: (mailId: string) => void;
  onResetFilters: () => void;
}

const MailGroupIcon = ({ group }: { group: MailTriageGroup }) => {
  if (group === "needs_you") return <CircleAlert className="size-3" aria-hidden="true" />;
  if (group === "drafted_reply") return <Sparkles className="size-3" aria-hidden="true" />;
  return <Bell className="size-3" aria-hidden="true" />;
};

const MailItemBadges = ({
  mail,
  labels,
}: {
  mail: MailInboxItem;
  labels: MailInboxScreenLabels;
}) => {
  const tags = mail.tags?.slice(0, 2) ?? [];
  const hasBadges = Boolean(mail.draftReply || mail.priority === "high" || tags.length > 0);
  if (!hasBadges) return null;
  return (
    <div className="mt-1 flex flex-wrap items-center gap-1">
      {mail.draftReply && (
        <span className="inline-flex items-center gap-1 rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[10px] font-medium leading-tight text-success">
          <Sparkles className="size-2.5 shrink-0" aria-hidden="true" />
          <span>{mail.draftConfidence ?? labels.draftReadyBadge}</span>
        </span>
      )}
      {mail.priority === "high" && (
        <span className="inline-flex items-center rounded-[5px] bg-warning/14 px-1.5 py-0.5 text-[10px] font-medium leading-tight text-warning">
          优先处理
        </span>
      )}
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10px] font-medium leading-tight text-muted-foreground"
        >
          {tag}
        </span>
      ))}
    </div>
  );
};

const MailItemContent = ({
  mail,
  unread,
  labels,
}: {
  mail: MailInboxItem;
  unread: boolean;
  labels: MailInboxScreenLabels;
}) => (
  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
    <div className="flex w-full items-center justify-between gap-2 pr-5">
      <div className="flex min-w-0 items-center gap-1.5">
        {unread && <span className="size-1.5 shrink-0 rounded-full bg-signal" aria-hidden="true" />}
        <span
          className={cn(
            "truncate text-xs text-foreground",
            unread ? "font-semibold" : "font-medium",
          )}
        >
          {mail.senderName}
        </span>
      </div>
      <span className="shrink-0 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {mail.receivedAt}
      </span>
    </div>
    <div
      className={cn(
        "truncate text-xs leading-snug text-foreground",
        unread ? "font-semibold" : "font-medium",
      )}
    >
      {mail.subject}
    </div>
    <div className="line-clamp-1 text-[11.5px] leading-snug text-muted-foreground">
      {mail.snippet}
    </div>
    <MailItemBadges mail={mail} labels={labels} />
  </div>
);

const MailListItemRow = ({
  mail,
  selected,
  unread,
  starred,
  labels,
  onSelect,
  onToggleStar,
}: {
  mail: MailInboxItem;
  selected: boolean;
  unread: boolean;
  starred: boolean;
  labels: MailInboxScreenLabels;
  onSelect: (mail: MailInboxItem) => void;
  onToggleStar: (mailId: string) => void;
}) => (
  <div className="relative">
    <button
      type="button"
      data-slot="mail-list-item"
      aria-pressed={selected}
      onClick={() => onSelect(mail)}
      className={mailInboxRowVariants({ selected })}
    >
      <span
        aria-hidden="true"
        className={mailInboxAvatarVariants({ tone: resolveMailAvatarTone(mail), size: "sm" })}
      >
        {resolveMailInitials(mail)}
      </span>
      <MailItemContent mail={mail} unread={unread} labels={labels} />
    </button>
    <button
      type="button"
      aria-label={starred ? (labels.unstarAction ?? "取消标星") : (labels.starAction ?? "标星")}
      aria-pressed={starred}
      onClick={() => onToggleStar(mail.id)}
      className="absolute top-2 right-2.5 box-border inline-flex size-5 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary hover:text-warning focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none"
    >
      <Star className={cn("size-3", starred && "fill-warning text-warning")} aria-hidden="true" />
    </button>
  </div>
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
    className="box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 border-0 border-b border-border/50 bg-secondary/45 px-3 py-1.5 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/75 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
  >
    <div className="flex min-w-0 items-center gap-1.5">
      {collapsed ? (
        <ChevronRight className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
      ) : (
        <ChevronDown className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
      )}
      <span className={mailInboxGroupIconVariants({ group })}>
        <MailGroupIcon group={group} />
      </span>
      <span className="truncate text-[11.5px] font-semibold text-foreground">{label}</span>
    </div>
    <span className="shrink-0 rounded-[5px] bg-card px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground tabular-nums shadow-[0_0_0_0.5px_var(--ui-border)]">
      {countText}
    </span>
  </button>
);

interface MailGroupSectionProps {
  group: MailTriageGroup;
  items: readonly MailInboxItem[];
  collapsed: boolean;
  selectedMailId: string | null;
  readOverrides: ReadonlyMap<string, boolean>;
  starredIds: ReadonlySet<string>;
  labels: MailInboxScreenLabels;
  formatValue?: (value: number) => string;
  onToggleGroup: (group: MailTriageGroup) => void;
  onSelectMail: (mail: MailInboxItem) => void;
  onToggleStar: (mailId: string) => void;
}

const MailGroupSection = (p: MailGroupSectionProps) => {
  const panelId = useId();
  return (
    <section data-slot="mail-group-section" data-group={p.group} className="flex flex-col">
      <MailGroupToggleButton
        group={p.group}
        countText={p.labels.countSuffix(formatMailNumber(p.items.length, p.formatValue))}
        collapsed={p.collapsed}
        panelId={panelId}
        label={p.labels.groupLabels[p.group]}
        onToggle={() => p.onToggleGroup(p.group)}
      />
      {!p.collapsed && (
        <div id={panelId} className="flex flex-col">
          {p.items.map((mail) => (
            <MailListItemRow
              key={mail.id}
              mail={mail}
              selected={p.selectedMailId === mail.id}
              unread={resolveMailUnread(mail, p.readOverrides)}
              starred={p.starredIds.has(mail.id)}
              labels={p.labels}
              onSelect={p.onSelectMail}
              onToggleStar={p.onToggleStar}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export const MailInboxListPane = (p: MailInboxListPaneProps) => (
  <section
    aria-label={p.labels.listRegionLabel}
    data-slot="mail-list-pane"
    className="flex min-h-0 min-w-0 flex-col bg-card"
  >
    {p.subtitle && (
      <div className="shrink-0 border-b border-border/50 bg-card px-3.5 py-1.5 text-[11px] leading-snug text-muted-foreground">
        {p.subtitle}
      </div>
    )}
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={mailInboxScrollClass}
    >
      {p.totalVisible === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2.5 px-6 py-12 text-center">
          <p className="m-0 text-xs text-muted-foreground">{p.labels.noMatchingMails}</p>
          <button type="button" onClick={p.onResetFilters} className={mailInboxOutlineButtonClass}>
            {p.labels.resetFiltersAction}
          </button>
        </div>
      ) : (
        <div className="flex flex-col">
          {p.grouped.map(({ group, items }) => (
            <MailGroupSection
              key={group}
              group={group}
              items={items}
              collapsed={p.collapsedSet.has(group)}
              selectedMailId={p.selectedMailId}
              readOverrides={p.readOverrides}
              starredIds={p.starredIds}
              labels={p.labels}
              formatValue={p.formatValue}
              onToggleGroup={p.onToggleGroup}
              onSelectMail={p.onSelectMail}
              onToggleStar={p.onToggleStar}
            />
          ))}
        </div>
      )}
    </div>
  </section>
);
