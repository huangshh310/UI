"use client";

import { Filter, Inbox, Search, Sparkles, SquarePen } from "lucide-react";
import { formatMailNumber } from "./mail-inbox-screen.a-model.js";
import type { MailInboxScreenLabels } from "./mail-inbox-screen.types.js";
import {
  mailInboxFilterButtonVariants,
  mailInboxPrimaryButtonClass,
  mailInboxSearchWrapClass,
} from "./mail-inbox-screen.variants.js";

export interface MailInboxHeaderBarProps {
  title?: string;
  agentSummary?: string;
  unreadCount: number;
  totalVisible: number;
  searchQuery: string;
  unreadOnly: boolean;
  labels: MailInboxScreenLabels;
  formatValue?: (value: number) => string;
  onSearchChange: (query: string) => void;
  onToggleUnreadOnly: () => void;
  onCompose: () => void;
}

const MailHeaderBreadcrumb = ({
  title,
  agentSummary,
  unreadCount,
  totalVisible,
  labels,
  formatValue,
}: {
  title?: string;
  agentSummary?: string;
  unreadCount: number;
  totalVisible: number;
  labels: MailInboxScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex min-w-0 items-center gap-1.5 text-xs">
    <Inbox className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    <span className="hidden truncate text-muted-foreground @[560px]:inline">
      {labels.breadcrumbRoot ?? "邮件"}
    </span>
    <span className="hidden text-muted-foreground/50 @[560px]:inline" aria-hidden="true">
      /
    </span>
    <h2 className="m-0 truncate text-[13px] font-semibold tracking-[-0.01em] text-foreground">
      {title ?? "收件箱"}
    </h2>
    {unreadCount > 0 && (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[10.5px] font-medium text-info tabular-nums">
        <span className="size-1.5 rounded-full bg-signal" aria-hidden="true" />
        <span>
          {formatMailNumber(unreadCount, formatValue)} {labels.unreadBadge}
        </span>
      </span>
    )}
    <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground tabular-nums">
      {labels.countSuffix(formatMailNumber(totalVisible, formatValue))}
    </span>
    {agentSummary && (
      <span className="hidden items-center gap-1 rounded-[5px] bg-secondary/70 px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground @[1100px]:inline-flex">
        <Sparkles className="size-2.5 text-info" aria-hidden="true" />
        <span>{agentSummary}</span>
      </span>
    )}
  </div>
);

const MailHeaderToolbar = ({
  searchQuery,
  unreadOnly,
  labels,
  onSearchChange,
  onToggleUnreadOnly,
  onCompose,
}: {
  searchQuery: string;
  unreadOnly: boolean;
  labels: MailInboxScreenLabels;
  onSearchChange: (query: string) => void;
  onToggleUnreadOnly: () => void;
  onCompose: () => void;
}) => (
  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
    <div className={mailInboxSearchWrapClass}>
      <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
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
      <Filter className="size-3" aria-hidden="true" />
      <span>{labels.unreadOnlyAction}</span>
    </button>
    <button type="button" onClick={onCompose} className={mailInboxPrimaryButtonClass}>
      <SquarePen className="size-3.5" aria-hidden="true" />
      <span>{labels.composeAction ?? "撰写邮件"}</span>
    </button>
  </div>
);

export const MailInboxHeaderBar = (p: MailInboxHeaderBarProps) => (
  <header
    data-slot="mail-inbox-header"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <MailHeaderBreadcrumb
      title={p.title}
      agentSummary={p.agentSummary}
      unreadCount={p.unreadCount}
      totalVisible={p.totalVisible}
      labels={p.labels}
      formatValue={p.formatValue}
    />
    <MailHeaderToolbar
      searchQuery={p.searchQuery}
      unreadOnly={p.unreadOnly}
      labels={p.labels}
      onSearchChange={p.onSearchChange}
      onToggleUnreadOnly={p.onToggleUnreadOnly}
      onCompose={p.onCompose}
    />
  </header>
);
