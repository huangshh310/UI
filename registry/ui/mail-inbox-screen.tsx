// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  Archive,
  Bell,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  ExternalLink,
  Filter,
  Mail,
  MailOpen,
  RotateCcw,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { type ComponentProps, type FormEvent, useCallback, useId, useMemo, useState } from "react";

export const mailInboxRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-background text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full bg-card",
        false: "min-h-[680px] overflow-hidden rounded-2xl border border-border",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const mailInboxScrollClass =
  "flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-5";

export const mailInboxFilterButtonVariants = cva(
  "box-border inline-flex h-9 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "border-ring/50/35 bg-info/12 text-info",
        false: "border-border bg-card text-foreground hover:bg-accent",
      },
    },
    defaultVariants: { active: false },
  },
);

export const mailInboxGroupBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      group: {
        needs_you: "bg-warning/14 text-warning",
        drafted_reply: "bg-success/12 text-success",
        updates: "bg-secondary text-foreground",
      },
    },
    defaultVariants: { group: "updates" },
  },
);

export const mailInboxRowVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-1 rounded-xl border px-3 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  {
    variants: {
      selected: {
        true: "border-info/30 bg-accent",
        false: "border-transparent bg-transparent hover:border-border hover:bg-accent/50",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const mailInboxOutlineButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground no-underline transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const mailInboxPrimaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

export const mailInboxDraftBoxClass =
  "box-border w-full min-h-28 resize-y rounded-xl border border-border shadow-xs bg-background p-3 text-xs leading-relaxed text-foreground outline-none transition-colors duration-(--ui-duration-fast) placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
export type MailTriageGroup = "needs_you" | "drafted_reply" | "updates";
export type MailPriority = "high" | "normal" | "low";

export interface MailReferenceLink {
  id: string;
  label: string;
  href: string;
}

export interface MailInboxItem {
  id: string;
  group: MailTriageGroup;
  senderName: string;
  senderEmail: string;
  senderInitials?: string;
  recipients?: readonly string[];
  subject: string;
  snippet: string;
  body: string;
  receivedAt: string;
  unread?: boolean;
  archived?: boolean;
  priority?: MailPriority;
  triageReason?: string;
  draftReply?: string;
  draftConfidence?: string;
  tags?: readonly string[];
  links?: readonly MailReferenceLink[];
}

export interface MailInboxScreenData {
  title?: string;
  subtitle?: string;
  agentSummary?: string;
  messages?: readonly MailInboxItem[];
}

export interface MailInboxScreenLabels extends DataStateLabels {
  searchPlaceholder: string;
  searchAriaLabel: string;
  unreadOnlyAction: string;
  listRegionLabel: string;
  readerRegionLabel: string;
  groupLabels: Record<MailTriageGroup, string>;
  groupDescriptions: Record<MailTriageGroup, string>;
  markReadAction: string;
  markUnreadAction: string;
  archiveAction: string;
  triageReasonLabel: string;
  draftHeading: string;
  draftReadyBadge: string;
  draftPlaceholder: string;
  draftAriaLabel: string;
  resetDraftAction: string;
  sendReplyAction: string;
  sentNotice: string;
  emptySelectionHint: string;
  noMatchingMails: string;
  resetFiltersAction: string;
  unreadBadge: string;
  blockedLinkNotice: string;
  linksHeading: string;
  fromLabel: string;
  toLabel: string;
  countSuffix: (count: string) => string;
}

export interface MailInboxScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  searchQuery?: string;
  defaultSearchQuery?: string;
  onSearchChange?: (query: string) => void;
  unreadOnly?: boolean;
  defaultUnreadOnly?: boolean;
  onUnreadOnlyChange?: (unreadOnly: boolean) => void;
  collapsedGroups?: readonly MailTriageGroup[];
  defaultCollapsedGroups?: readonly MailTriageGroup[];
  onToggleGroup?: (group: MailTriageGroup, collapsed: boolean) => void;
  selectedMailId?: string | null;
  defaultSelectedMailId?: string | null;
  onSelectMail?: (mail: MailInboxItem | null) => void;
  onSendReply?: (mail: MailInboxItem, replyBody: string) => void;
  onArchiveMail?: (mail: MailInboxItem) => void;
  onMarkRead?: (mail: MailInboxItem, read: boolean) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<MailInboxScreenLabels>;
}

export type MailInboxScreenProps<TSource = MailInboxScreenData> = MailInboxScreenBaseProps &
  DataSourceProps<MailInboxScreenData, TSource>;
const MAIL_TRIAGE_GROUP_ORDER: readonly MailTriageGroup[] = [
  "needs_you",
  "drafted_reply",
  "updates",
];

const DEFAULT_MAIL_INBOX_LABELS: MailInboxScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  searchPlaceholder: "搜索发件人、主题或邮件正文…",
  searchAriaLabel: "搜索收件箱邮件",
  unreadOnlyAction: "仅看未读",
  listRegionLabel: "智能分拣邮件列表",
  readerRegionLabel: "邮件阅读与回复面板",
  groupLabels: {
    needs_you: "需要你处理",
    drafted_reply: "已起草回复",
    updates: "仅知会更新",
  },
  groupDescriptions: {
    needs_you: "涉及审批、决策或明确等待你回复的来信",
    drafted_reply: "智能体已结合上下文准备好回复草稿，可直接审阅发送",
    updates: "通知、订阅与进度播报，可集中浏览后归档",
  },
  markReadAction: "标为已读",
  markUnreadAction: "标为未读",
  archiveAction: "归档",
  triageReasonLabel: "智能分拣依据",
  draftHeading: "回复草稿",
  draftReadyBadge: "智能体已起草",
  draftPlaceholder: "输入或编辑回复内容…",
  draftAriaLabel: "回复邮件内容",
  resetDraftAction: "恢复智能体草稿",
  sendReplyAction: "发送回复",
  sentNotice: "回复已提交发送",
  emptySelectionHint: "从左侧选择一封邮件查看原文或审阅回复草稿",
  noMatchingMails: "当前筛选条件下没有匹配的邮件",
  resetFiltersAction: "重置筛选",
  unreadBadge: "未读",
  blockedLinkNotice: "链接协议受限，已拦截跳转",
  linksHeading: "相关链接",
  fromLabel: "发件人",
  toLabel: "收件人",
  countSuffix: (count) => `${count} 封`,
};

const formatMailNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const isSafeMailHref = (href?: string): boolean => {
  if (!href) return false;
  const trimmed = href.trim();
  if (trimmed.length === 0 || trimmed.length > 2048) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const isMailInboxDataEmpty = (data?: MailInboxScreenData): boolean => {
  if (!data) return true;
  return (data.messages?.length ?? 0) === 0;
};

const resolveMailInitials = (mail: MailInboxItem): string => {
  if (mail.senderInitials) return mail.senderInitials.slice(0, 2);
  return mail.senderName.trim().slice(0, 2).toUpperCase();
};

const resolveMailUnread = (
  mail: MailInboxItem,
  readOverrides: ReadonlyMap<string, boolean>,
): boolean => {
  const override = readOverrides.get(mail.id);
  if (override !== undefined) return !override;
  return Boolean(mail.unread);
};

const matchesMailSearch = (mail: MailInboxItem, needle: string): boolean => {
  if (!needle) return true;
  const fields = [mail.subject, mail.senderName, mail.senderEmail, mail.snippet, mail.body];
  return fields.some((field) => field.toLowerCase().includes(needle));
};

const filterMailMessages = (
  messages: readonly MailInboxItem[],
  options: {
    searchQuery: string;
    unreadOnly: boolean;
    archivedIds: ReadonlySet<string>;
    readOverrides: ReadonlyMap<string, boolean>;
  },
): readonly MailInboxItem[] => {
  const needle = options.searchQuery.trim().toLowerCase();
  return messages.filter((mail) => {
    if (mail.archived || options.archivedIds.has(mail.id)) return false;
    if (options.unreadOnly && !resolveMailUnread(mail, options.readOverrides)) return false;
    return matchesMailSearch(mail, needle);
  });
};

const groupMailMessages = (
  messages: readonly MailInboxItem[],
): readonly { group: MailTriageGroup; items: readonly MailInboxItem[] }[] => {
  const buckets = new Map<MailTriageGroup, MailInboxItem[]>();
  for (const group of MAIL_TRIAGE_GROUP_ORDER) {
    buckets.set(group, []);
  }
  for (const mail of messages) {
    buckets.get(mail.group)?.push(mail);
  }
  return MAIL_TRIAGE_GROUP_ORDER.map((group) => ({
    group,
    items: buckets.get(group) ?? [],
  }));
};

const useMailControlledState = <T,>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

const stripMailInboxProps = (
  props: MailInboxScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    searchQuery: _sq,
    defaultSearchQuery: _dsq,
    onSearchChange: _osc,
    unreadOnly: _uo,
    defaultUnreadOnly: _duo,
    onUnreadOnlyChange: _ouoc,
    collapsedGroups: _cg,
    defaultCollapsedGroups: _dcg,
    onToggleGroup: _otg,
    selectedMailId: _smi,
    defaultSelectedMailId: _dsmi,
    onSelectMail: _osm,
    onSendReply: _osr,
    onArchiveMail: _oam,
    onMarkRead: _omr,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface MailInboxListPaneProps {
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

const MailInboxListPane = (p: MailInboxListPaneProps) => {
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
interface MailDraftComposerProps {
  mail: MailInboxItem;
  draftText: string;
  sentBanner: boolean;
  labels: MailInboxScreenLabels;
  onDraftChange: (value: string) => void;
  onResetDraft: () => void;
  onSendReply: () => void;
}

const MailDraftHeaderBar = ({
  textareaId,
  mail,
  labels,
  onResetDraft,
}: {
  textareaId: string;
  mail: MailInboxItem;
  labels: MailInboxScreenLabels;
  onResetDraft: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div className="flex items-center gap-2">
      <label htmlFor={textareaId} className="text-xs font-semibold text-foreground">
        {labels.draftHeading}
      </label>
      {mail.draftReply && (
        <span className="inline-flex items-center gap-1 rounded-full bg-success/12 px-2 py-0.5 text-[11px] font-medium text-success">
          <Sparkles className="size-3" aria-hidden="true" />
          <span>{labels.draftReadyBadge}</span>
        </span>
      )}
      {mail.draftConfidence && (
        <span className="font-mono text-[11px] text-muted-foreground">{mail.draftConfidence}</span>
      )}
    </div>
    {mail.draftReply && (
      <button type="button" onClick={onResetDraft} className={mailInboxOutlineButtonClass}>
        <RotateCcw className="size-3" aria-hidden="true" />
        <span>{labels.resetDraftAction}</span>
      </button>
    )}
  </div>
);

const MailDraftFooterBar = ({
  mail,
  sentBanner,
  canSend,
  labels,
}: {
  mail: MailInboxItem;
  sentBanner: boolean;
  canSend: boolean;
  labels: MailInboxScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    {sentBanner ? (
      <output className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
        <CheckCircle2 className="size-3.5" aria-hidden="true" />
        <span>{labels.sentNotice}</span>
      </output>
    ) : (
      <span className="text-[11px] text-muted-foreground">
        {labels.toLabel}：{mail.senderName} ({mail.senderEmail})
      </span>
    )}
    <button type="submit" disabled={!canSend} className={mailInboxPrimaryButtonClass}>
      <Send className="size-3.5" aria-hidden="true" />
      <span>{labels.sendReplyAction}</span>
    </button>
  </div>
);

const MailDraftComposer = (p: MailDraftComposerProps) => {
  const textareaId = useId();
  const canSend = p.draftText.trim().length > 0;
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canSend) p.onSendReply();
  };
  return (
    <form
      onSubmit={handleSubmit}
      data-slot="mail-reply-composer"
      className="flex flex-col gap-2.5 rounded-2xl border border-border bg-muted/60 p-3.5"
    >
      <MailDraftHeaderBar
        textareaId={textareaId}
        mail={p.mail}
        labels={p.labels}
        onResetDraft={p.onResetDraft}
      />
      <textarea
        id={textareaId}
        value={p.draftText}
        onChange={(event) => p.onDraftChange(event.target.value)}
        placeholder={p.labels.draftPlaceholder}
        aria-label={p.labels.draftAriaLabel}
        className={mailInboxDraftBoxClass}
      />
      <MailDraftFooterBar
        mail={p.mail}
        sentBanner={p.sentBanner}
        canSend={canSend}
        labels={p.labels}
      />
    </form>
  );
};
interface MailInboxReaderPaneProps {
  mail: MailInboxItem | null;
  unread: boolean;
  draftText: string;
  sentBanner: boolean;
  labels: MailInboxScreenLabels;
  onDraftChange: (value: string) => void;
  onResetDraft: () => void;
  onSendReply: () => void;
  onArchiveMail: (mail: MailInboxItem) => void;
  onToggleRead: (mail: MailInboxItem) => void;
}

const MailReferenceLinksSection = ({
  links,
  labels,
}: {
  links: readonly MailReferenceLink[];
  labels: MailInboxScreenLabels;
}) => {
  if (links.length === 0) return null;
  return (
    <section className="flex flex-col gap-1.5 border-t border-border pt-3">
      <h3 className="m-0 text-xs font-semibold text-muted-foreground">{labels.linksHeading}</h3>
      <div className="flex flex-wrap gap-2">
        {links.map((link) =>
          isSafeMailHref(link.href) ? (
            <a
              key={link.id}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={mailInboxOutlineButtonClass}
            >
              <span>{link.label}</span>
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          ) : (
            <span
              key={link.id}
              className="inline-flex items-center gap-1 rounded-lg bg-warning/14 px-2.5 py-1 text-xs font-medium text-warning"
            >
              <ShieldAlert className="size-3.5" aria-hidden="true" />
              <span>{labels.blockedLinkNotice}</span>
            </span>
          ),
        )}
      </div>
    </section>
  );
};

const MailReaderActions = ({
  mail,
  unread,
  labels,
  onToggleRead,
  onArchiveMail,
}: {
  mail: MailInboxItem;
  unread: boolean;
  labels: MailInboxScreenLabels;
  onToggleRead: (mail: MailInboxItem) => void;
  onArchiveMail: (mail: MailInboxItem) => void;
}) => (
  <div className="flex flex-wrap items-center gap-2">
    <button
      type="button"
      onClick={() => onToggleRead(mail)}
      className={mailInboxOutlineButtonClass}
    >
      {unread ? (
        <MailOpen className="size-3.5" aria-hidden="true" />
      ) : (
        <Mail className="size-3.5" aria-hidden="true" />
      )}
      <span>{unread ? labels.markReadAction : labels.markUnreadAction}</span>
    </button>
    <button
      type="button"
      onClick={() => onArchiveMail(mail)}
      className={mailInboxOutlineButtonClass}
    >
      <Archive className="size-3.5" aria-hidden="true" />
      <span>{labels.archiveAction}</span>
    </button>
  </div>
);

const MailReaderSenderRow = ({
  mail,
  labels,
}: {
  mail: MailInboxItem;
  labels: MailInboxScreenLabels;
}) => (
  <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary font-semibold text-foreground">
      {resolveMailInitials(mail)}
    </span>
    <span className="font-medium text-foreground">
      {labels.fromLabel}：{mail.senderName}
    </span>
    <span className="font-mono">{mail.senderEmail}</span>
    {mail.recipients && mail.recipients.length > 0 && (
      <span>
        · {labels.toLabel}：{mail.recipients.join("、")}
      </span>
    )}
  </div>
);

const MailReaderHeader = ({
  headingId,
  mail,
  unread,
  labels,
  onToggleRead,
  onArchiveMail,
}: {
  headingId: string;
  mail: MailInboxItem;
  unread: boolean;
  labels: MailInboxScreenLabels;
  onToggleRead: (mail: MailInboxItem) => void;
  onArchiveMail: (mail: MailInboxItem) => void;
}) => (
  <header className="flex flex-col gap-3 border-b border-border pb-3.5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className={mailInboxGroupBadgeVariants({ group: mail.group })}>
            {labels.groupLabels[mail.group]}
          </span>
          {unread && (
            <span className="rounded-full bg-info/12 px-2 py-0.5 text-[11px] font-medium text-info">
              {labels.unreadBadge}
            </span>
          )}
          <span className="font-mono text-xs text-muted-foreground">{mail.receivedAt}</span>
        </div>
        <h2 id={headingId} className="m-0 text-base font-semibold text-foreground">
          {mail.subject}
        </h2>
      </div>
      <MailReaderActions
        mail={mail}
        unread={unread}
        labels={labels}
        onToggleRead={onToggleRead}
        onArchiveMail={onArchiveMail}
      />
    </div>
    <MailReaderSenderRow mail={mail} labels={labels} />
  </header>
);

const MailBodyContent = ({
  mail,
  labels,
}: {
  mail: MailInboxItem;
  labels: MailInboxScreenLabels;
}) => {
  const paragraphs = mail.body.split("\n").filter((line) => line.trim().length > 0);
  return (
    <>
      {mail.triageReason && (
        <div className="flex items-start gap-2 rounded-xl border border-border bg-secondary/60 px-3 py-2 text-xs text-foreground">
          <Sparkles className="mt-0.5 size-3.5 shrink-0 text-info" aria-hidden="true" />
          <div>
            <span className="font-semibold">{labels.triageReasonLabel}：</span>
            <span>{mail.triageReason}</span>
          </div>
        </div>
      )}
      <div className="flex flex-col gap-2.5 text-sm leading-relaxed text-foreground">
        {paragraphs.map((paragraph, idx) => (
          <p key={`${mail.id}-p-${idx}`} className="m-0">
            {paragraph}
          </p>
        ))}
      </div>
      <MailReferenceLinksSection links={mail.links ?? []} labels={labels} />
    </>
  );
};

const MailInboxReaderPane = (p: MailInboxReaderPaneProps) => {
  const headingId = useId();
  if (!p.mail) {
    return (
      <section className="flex min-h-72 flex-1 items-center justify-center rounded-2xl border border-dashed border-border bg-card p-6 text-center text-xs text-muted-foreground">
        {p.labels.emptySelectionHint}
      </section>
    );
  }
  return (
    <article
      data-slot="mail-reader-pane"
      aria-labelledby={headingId}
      className="flex min-w-0 flex-1 flex-col gap-4 rounded-2xl border border-border bg-card p-4 @[640px]:p-5"
    >
      <MailReaderHeader
        headingId={headingId}
        mail={p.mail}
        unread={p.unread}
        labels={p.labels}
        onToggleRead={p.onToggleRead}
        onArchiveMail={p.onArchiveMail}
      />
      <MailBodyContent mail={p.mail} labels={p.labels} />
      <MailDraftComposer
        mail={p.mail}
        draftText={p.draftText}
        sentBanner={p.sentBanner}
        labels={p.labels}
        onDraftChange={p.onDraftChange}
        onResetDraft={p.onResetDraft}
        onSendReply={p.onSendReply}
      />
    </article>
  );
};
const mergeMailLabels = (custom?: Partial<MailInboxScreenLabels>): MailInboxScreenLabels => ({
  ...DEFAULT_MAIL_INBOX_LABELS,
  ...custom,
  groupLabels: { ...DEFAULT_MAIL_INBOX_LABELS.groupLabels, ...custom?.groupLabels },
  groupDescriptions: {
    ...DEFAULT_MAIL_INBOX_LABELS.groupDescriptions,
    ...custom?.groupDescriptions,
  },
});

const useMailDraftMap = () => {
  const [drafts, setDrafts] = useState<Map<string, string>>(() => new Map());
  const [sentIds, setSentIds] = useState<Set<string>>(() => new Set());
  const setDraftFor = (id: string, value: string) => {
    setDrafts((prev) => new Map(prev).set(id, value));
    setSentIds((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };
  const resetDraftFor = (id: string) => {
    setDrafts((prev) => {
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
  };
  const markSentFor = (id: string) => setSentIds((prev) => new Set(prev).add(id));
  return { drafts, sentIds, setDraftFor, resetDraftFor, markSentFor };
};

const useMailInboxFilters = <TSource,>(props: MailInboxScreenProps<TSource>) => {
  const [searchQuery, setSearchQuery] = useMailControlledState(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchChange,
  );
  const [unreadOnly, setUnreadOnly] = useMailControlledState(
    props.unreadOnly,
    props.defaultUnreadOnly ?? false,
    props.onUnreadOnlyChange,
  );
  const [collapsedList, setCollapsedList] = useMailControlledState<readonly MailTriageGroup[]>(
    props.collapsedGroups,
    props.defaultCollapsedGroups ?? [],
  );
  const collapsedSet = useMemo(() => new Set(collapsedList), [collapsedList]);
  const onToggleGroup = (group: MailTriageGroup) => {
    const nextCollapsed = !collapsedSet.has(group);
    setCollapsedList(
      nextCollapsed ? [...collapsedList, group] : collapsedList.filter((item) => item !== group),
    );
    props.onToggleGroup?.(group, nextCollapsed);
  };
  const onResetFilters = () => {
    setSearchQuery("");
    setUnreadOnly(false);
  };
  return {
    searchQuery,
    setSearchQuery,
    unreadOnly,
    setUnreadOnly,
    collapsedSet,
    onToggleGroup,
    onResetFilters,
  };
};

const useMailMutationActions = <TSource,>(
  props: MailInboxScreenProps<TSource>,
  visibleMessages: readonly MailInboxItem[],
  readOverrides: ReadonlyMap<string, boolean>,
  setReadOverrides: (updater: (prev: Map<string, boolean>) => Map<string, boolean>) => void,
  setArchivedIds: (updater: (prev: Set<string>) => Set<string>) => void,
  setSelectedId: (id: string | null) => void,
) => {
  const onSelectMail = (mail: MailInboxItem) => {
    setSelectedId(mail.id);
    props.onSelectMail?.(mail);
  };
  const onToggleRead = (mail: MailInboxItem) => {
    const nextRead = resolveMailUnread(mail, readOverrides);
    setReadOverrides((prev) => new Map(prev).set(mail.id, nextRead));
    props.onMarkRead?.(mail, nextRead);
  };
  const onArchiveMail = (mail: MailInboxItem) => {
    setArchivedIds((prev) => new Set(prev).add(mail.id));
    const remaining = visibleMessages.filter((item) => item.id !== mail.id);
    setSelectedId(remaining[0]?.id ?? null);
    props.onArchiveMail?.(mail);
  };
  return { onSelectMail, onToggleRead, onArchiveMail };
};

const useMailDerivedLists = (
  messages: readonly MailInboxItem[],
  searchQuery: string,
  unreadOnly: boolean,
  archivedIds: ReadonlySet<string>,
  readOverrides: ReadonlyMap<string, boolean>,
  selectedId: string | null,
) => {
  const visibleMessages = useMemo(
    () => filterMailMessages(messages, { searchQuery, unreadOnly, archivedIds, readOverrides }),
    [messages, searchQuery, unreadOnly, archivedIds, readOverrides],
  );
  const grouped = useMemo(() => groupMailMessages(visibleMessages), [visibleMessages]);
  const activeMail = useMemo(
    () =>
      visibleMessages.find((item) => item.id === selectedId) ??
      (selectedId === null ? null : (visibleMessages[0] ?? null)),
    [visibleMessages, selectedId],
  );
  return { visibleMessages, grouped, activeMail };
};

const useMailReplyBindings = (
  activeMail: MailInboxItem | null,
  onSendCallback?: (mail: MailInboxItem, replyBody: string) => void,
) => {
  const draftState = useMailDraftMap();
  const activeDraft = activeMail
    ? (draftState.drafts.get(activeMail.id) ?? activeMail.draftReply ?? "")
    : "";
  const onSendReply = () => {
    if (!activeMail || !activeDraft.trim()) return;
    onSendCallback?.(activeMail, activeDraft.trim());
    draftState.markSentFor(activeMail.id);
  };
  return {
    activeDraft,
    sentBanner: activeMail ? draftState.sentIds.has(activeMail.id) : false,
    onSendReply,
    onDraftChange: (value: string) => activeMail && draftState.setDraftFor(activeMail.id, value),
    onResetDraft: () => activeMail && draftState.resetDraftFor(activeMail.id),
  };
};

const useMailInboxState = <TSource,>(props: MailInboxScreenProps<TSource>) => {
  const adapted = useAdaptedData<MailInboxScreenData, TSource>(props);
  const model = useMemo<MailInboxScreenData>(() => adapted ?? {}, [adapted]);
  const messages = useMemo(() => model.messages ?? [], [model.messages]);
  const labels = useMemo(() => mergeMailLabels(props.labels), [props.labels]);
  const filters = useMailInboxFilters(props);
  const [archivedIds, setArchivedIds] = useState<Set<string>>(() => new Set());
  const [readOverrides, setReadOverrides] = useState<Map<string, boolean>>(() => new Map());
  const [selectedId, setSelectedId] = useMailControlledState<string | null>(
    props.selectedMailId,
    props.defaultSelectedMailId ?? messages[0]?.id ?? null,
  );
  const lists = useMailDerivedLists(
    messages,
    filters.searchQuery,
    filters.unreadOnly,
    archivedIds,
    readOverrides,
    selectedId,
  );
  const actions = useMailMutationActions(
    props,
    lists.visibleMessages,
    readOverrides,
    setReadOverrides,
    setArchivedIds,
    setSelectedId,
  );
  const reply = useMailReplyBindings(lists.activeMail, props.onSendReply);
  return {
    model,
    labels,
    filters,
    readOverrides,
    ...lists,
    ...actions,
    ...reply,
    resolvedStatus: resolveDataStatus(props.status, isMailInboxDataEmpty(adapted)),
  };
};

const MailInboxBody = ({
  state: s,
  formatValue,
}: {
  state: ReturnType<typeof useMailInboxState>;
  formatValue?: (value: number) => string;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={mailInboxScrollClass}
  >
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 @[880px]:flex-row @[880px]:items-start">
      <MailInboxListPane
        title={s.model.title}
        subtitle={s.model.subtitle}
        agentSummary={s.model.agentSummary}
        grouped={s.grouped}
        totalVisible={s.visibleMessages.length}
        searchQuery={s.filters.searchQuery}
        unreadOnly={s.filters.unreadOnly}
        collapsedSet={s.filters.collapsedSet}
        selectedMailId={s.activeMail?.id ?? null}
        readOverrides={s.readOverrides}
        labels={s.labels}
        formatValue={formatValue}
        onSearchChange={s.filters.setSearchQuery}
        onToggleUnreadOnly={() => s.filters.setUnreadOnly(!s.filters.unreadOnly)}
        onToggleGroup={s.filters.onToggleGroup}
        onSelectMail={s.onSelectMail}
        onResetFilters={s.filters.onResetFilters}
      />
      <MailInboxReaderPane
        mail={s.activeMail}
        unread={s.activeMail ? resolveMailUnread(s.activeMail, s.readOverrides) : false}
        draftText={s.activeDraft}
        sentBanner={s.sentBanner}
        labels={s.labels}
        onDraftChange={s.onDraftChange}
        onResetDraft={s.onResetDraft}
        onSendReply={s.onSendReply}
        onArchiveMail={s.onArchiveMail}
        onToggleRead={s.onToggleRead}
      />
    </div>
  </div>
);

export const MailInboxScreen = <TSource = MailInboxScreenData,>(
  props: MailInboxScreenProps<TSource>,
) => {
  const state = useMailInboxState(props);
  const content = (
    <div
      {...stripMailInboxProps(props)}
      data-slot="mail-inbox-screen"
      className={cn(mailInboxRootVariants({ inShell: Boolean(props.shell) }), props.className)}
      style={props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-full flex-1 flex-col"
      >
        <MailInboxBody state={state} formatValue={props.formatValue} />
      </DataState>
    </div>
  );
  return props.shell ? (
    <AppShell frame={props.shell} data={props.shellData}>
      {content}
    </AppShell>
  ) : (
    content
  );
};
