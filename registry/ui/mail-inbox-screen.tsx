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
  Inbox,
  Mail,
  MailOpen,
  RotateCcw,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  SquarePen,
  Star,
} from "lucide-react";
import {
  type ComponentProps,
  type FormEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const mailInboxRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "h-[700px] min-h-[580px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const mailInboxScrollClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const mailInboxFilterButtonVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 px-2 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-info/12 text-info shadow-[0_0_0_0.5px_var(--ui-signal)]",
        false:
          "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const mailInboxGroupBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-tight",
  {
    variants: {
      group: {
        needs_you: "bg-warning/14 text-warning",
        drafted_reply: "bg-success/12 text-success",
        updates: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { group: "updates" },
  },
);

export const mailInboxGroupIconVariants = cva(
  "inline-flex size-4.5 shrink-0 items-center justify-center rounded-[5px]",
  {
    variants: {
      group: {
        needs_you: "bg-warning/14 text-warning",
        drafted_reply: "bg-success/12 text-success",
        updates: "bg-info/12 text-info",
      },
    },
    defaultVariants: { group: "updates" },
  },
);

export const mailInboxAvatarVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-full font-semibold leading-none",
  {
    variants: {
      tone: {
        info: "bg-info/12 text-info",
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        destructive: "bg-destructive/12 text-destructive",
        neutral: "bg-secondary text-foreground",
      },
      size: {
        sm: "size-7 text-[10.5px]",
        md: "size-8 text-xs",
      },
    },
    defaultVariants: { tone: "neutral", size: "sm" },
  },
);

export const mailInboxRowVariants = cva(
  "relative box-border flex w-full cursor-pointer appearance-none items-start gap-2.5 border-0 border-b border-border/50 px-3.5 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-secondary/60 before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-signal",
        false: "bg-card hover:bg-secondary/35",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const mailInboxOutlineButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2 text-xs font-medium text-muted-foreground no-underline shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const mailInboxPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const mailInboxComposerCardClass =
  "flex flex-col overflow-hidden rounded-xl bg-secondary/35 shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) focus-within:bg-card focus-within:shadow-[0_0_0_1px_var(--ui-ring)] motion-reduce:transition-none";

export const mailInboxDraftBoxClass =
  "box-border min-h-20 w-full resize-y border-0 bg-transparent px-3 py-2 text-xs leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const mailInboxSearchWrapClass =
  "box-border flex h-7 w-40 min-w-0 items-center gap-1.5 rounded-md bg-secondary/45 px-2 shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) focus-within:bg-card focus-within:shadow-[0_0_0_1px_var(--ui-ring)] @[760px]:w-52 motion-reduce:transition-none";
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
  breadcrumbRoot?: string;
  composeAction?: string;
  starAction?: string;
  unstarAction?: string;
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
  onCompose?: () => void;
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
  breadcrumbRoot: "邮件",
  composeAction: "撰写邮件",
  starAction: "标星",
  unstarAction: "取消标星",
};

type MailAvatarTone = "info" | "success" | "warning" | "destructive" | "neutral";

const AVATAR_TONES: readonly MailAvatarTone[] = ["info", "success", "warning", "neutral"];

const resolveMailAvatarTone = (mail: MailInboxItem): MailAvatarTone => {
  const seed = `${mail.senderName}:${mail.senderEmail}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length] ?? "neutral";
};

const countUnreadMails = (
  messages: readonly MailInboxItem[],
  archivedIds: ReadonlySet<string>,
  readOverrides: ReadonlyMap<string, boolean>,
): number =>
  messages.reduce((acc, mail) => {
    if (mail.archived || archivedIds.has(mail.id)) return acc;
    return acc + (resolveMailUnread(mail, readOverrides) ? 1 : 0);
  }, 0);

const mergeMailLabels = (custom?: Partial<MailInboxScreenLabels>): MailInboxScreenLabels => ({
  ...DEFAULT_MAIL_INBOX_LABELS,
  ...custom,
  groupLabels: { ...DEFAULT_MAIL_INBOX_LABELS.groupLabels, ...custom?.groupLabels },
  groupDescriptions: {
    ...DEFAULT_MAIL_INBOX_LABELS.groupDescriptions,
    ...custom?.groupDescriptions,
  },
});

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

const useMailStarState = (messages: readonly MailInboxItem[]) => {
  const [starOverrides, setStarOverrides] = useState<Map<string, boolean>>(() => new Map());
  const starredIds = useMemo(() => {
    const next = new Set<string>();
    for (const mail of messages) {
      const override = starOverrides.get(mail.id);
      if (override !== undefined ? override : mail.priority === "high") {
        next.add(mail.id);
      }
    }
    return next;
  }, [messages, starOverrides]);
  const onToggleStar = (mailId: string) => {
    const currentlyStarred = starredIds.has(mailId);
    setStarOverrides((prev) => new Map(prev).set(mailId, !currentlyStarred));
  };
  return { starredIds, onToggleStar };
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
    onCompose: _oc,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface MailInboxHeaderBarProps {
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

const MailInboxHeaderBar = (p: MailInboxHeaderBarProps) => (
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
interface MailInboxListPaneProps {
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

const MailInboxListPane = (p: MailInboxListPaneProps) => (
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
interface MailDraftComposerProps {
  mail: MailInboxItem;
  draftText: string;
  sentBanner: boolean;
  labels: MailInboxScreenLabels;
  focusTrigger?: number;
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
  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 px-3 py-2">
    <div className="flex items-center gap-1.5">
      <label htmlFor={textareaId} className="text-xs font-semibold text-foreground">
        {labels.draftHeading}
      </label>
      {mail.draftReply && (
        <span className="inline-flex items-center gap-1 rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[10.5px] font-medium leading-tight text-success">
          <Sparkles className="size-2.5" aria-hidden="true" />
          <span>{labels.draftReadyBadge}</span>
        </span>
      )}
      {mail.draftConfidence && (
        <span className="font-mono text-[10.5px] text-muted-foreground">
          {mail.draftConfidence}
        </span>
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
  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/40 px-3 py-2">
    {sentBanner ? (
      <output className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
        <CheckCircle2 className="size-3.5" aria-hidden="true" />
        <span>{labels.sentNotice}</span>
      </output>
    ) : (
      <span className="truncate text-[11px] text-muted-foreground">
        {labels.toLabel}：{mail.senderName} ({mail.senderEmail})
      </span>
    )}
    <button type="submit" disabled={!canSend} className={mailInboxPrimaryButtonClass}>
      <Send className="size-3" aria-hidden="true" />
      <span>{labels.sendReplyAction}</span>
    </button>
  </div>
);

const MailDraftComposer = ({
  mail,
  draftText,
  sentBanner,
  labels,
  focusTrigger,
  onDraftChange,
  onResetDraft,
  onSendReply,
}: MailDraftComposerProps) => {
  const textareaId = useId();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const canSend = draftText.trim().length > 0;
  useEffect(() => {
    if (focusTrigger && focusTrigger > 0) {
      textareaRef.current?.focus();
    }
  }, [focusTrigger]);
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canSend) onSendReply();
  };
  return (
    <div className="shrink-0 border-t border-border/60 bg-card px-5 py-3.5">
      <form
        onSubmit={handleSubmit}
        data-slot="mail-reply-composer"
        className={mailInboxComposerCardClass}
      >
        <MailDraftHeaderBar
          textareaId={textareaId}
          mail={mail}
          labels={labels}
          onResetDraft={onResetDraft}
        />
        <textarea
          ref={textareaRef}
          id={textareaId}
          value={draftText}
          onChange={(event) => onDraftChange(event.target.value)}
          placeholder={labels.draftPlaceholder}
          aria-label={labels.draftAriaLabel}
          className={mailInboxDraftBoxClass}
        />
        <MailDraftFooterBar mail={mail} sentBanner={sentBanner} canSend={canSend} labels={labels} />
      </form>
    </div>
  );
};
interface MailInboxReaderPaneProps {
  mail: MailInboxItem | null;
  unread: boolean;
  draftText: string;
  sentBanner: boolean;
  labels: MailInboxScreenLabels;
  focusTrigger?: number;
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
    <section className="mt-5 flex flex-col gap-2 border-t border-border/50 pt-4">
      <h3 className="m-0 text-[11px] font-semibold text-muted-foreground">{labels.linksHeading}</h3>
      <div className="flex flex-wrap gap-1.5">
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
              className="inline-flex items-center gap-1 rounded-[5px] bg-warning/14 px-2 py-1 text-xs font-medium text-warning"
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
  <div className="flex flex-wrap items-center gap-1.5">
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

const MailReaderToolbar = ({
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
  <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-5 py-2">
    <div className="flex flex-wrap items-center gap-1.5">
      <span className={mailInboxGroupBadgeVariants({ group: mail.group })}>
        {labels.groupLabels[mail.group]}
      </span>
      {unread && (
        <span className="inline-flex items-center gap-1 rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[11px] font-medium leading-tight text-info">
          <span className="size-1.5 rounded-full bg-signal" aria-hidden="true" />
          <span>{labels.unreadBadge}</span>
        </span>
      )}
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
        {mail.receivedAt}
      </span>
    </div>
    <MailReaderActions
      mail={mail}
      unread={unread}
      labels={labels}
      onToggleRead={onToggleRead}
      onArchiveMail={onArchiveMail}
    />
  </div>
);

const MailReaderSenderHeader = ({
  headingId,
  mail,
  labels,
}: {
  headingId: string;
  mail: MailInboxItem;
  labels: MailInboxScreenLabels;
}) => (
  <header className="flex flex-col gap-3 border-b border-border/50 pb-4">
    <h2
      id={headingId}
      className="m-0 text-base font-semibold leading-snug tracking-[-0.01em] text-foreground"
    >
      {mail.subject}
    </h2>
    <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
      <span
        aria-hidden="true"
        className={mailInboxAvatarVariants({ tone: resolveMailAvatarTone(mail), size: "md" })}
      >
        {resolveMailInitials(mail)}
      </span>
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className="font-semibold text-foreground">
          {labels.fromLabel}：{mail.senderName}
        </span>
        <span className="font-mono text-[11px]">{mail.senderEmail}</span>
        {mail.recipients && mail.recipients.length > 0 && (
          <span className="text-[11px]">
            · {labels.toLabel}：{mail.recipients.join("、")}
          </span>
        )}
      </div>
    </div>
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
        <div className="mt-4 flex items-start gap-2 rounded-lg bg-secondary/45 px-3 py-2 text-xs leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
          <Sparkles className="mt-0.5 size-3.5 shrink-0 text-info" aria-hidden="true" />
          <div>
            <span className="font-semibold">{labels.triageReasonLabel}：</span>
            <span>{mail.triageReason}</span>
          </div>
        </div>
      )}
      <div className="mt-4 flex max-w-[68ch] flex-col gap-3 text-[13.5px] leading-7 text-foreground">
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
      <section
        aria-label={p.labels.readerRegionLabel}
        className="flex min-h-60 flex-1 items-center justify-center border-t border-border/60 bg-card p-6 text-center text-xs text-muted-foreground @[820px]:border-t-0 @[820px]:border-l"
      >
        {p.labels.emptySelectionHint}
      </section>
    );
  }
  return (
    <article
      data-slot="mail-reader-pane"
      aria-labelledby={headingId}
      className="flex min-h-0 min-w-0 flex-1 flex-col border-t border-border/60 bg-card @[820px]:border-t-0 @[820px]:border-l"
    >
      <MailReaderToolbar
        mail={p.mail}
        unread={p.unread}
        labels={p.labels}
        onToggleRead={p.onToggleRead}
        onArchiveMail={p.onArchiveMail}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={cn(mailInboxScrollClass, "px-5 py-5 @[640px]:px-6")}
      >
        <MailReaderSenderHeader headingId={headingId} mail={p.mail} labels={p.labels} />
        <MailBodyContent mail={p.mail} labels={p.labels} />
      </div>
      <MailDraftComposer
        mail={p.mail}
        draftText={p.draftText}
        sentBanner={p.sentBanner}
        labels={p.labels}
        focusTrigger={p.focusTrigger}
        onDraftChange={p.onDraftChange}
        onResetDraft={p.onResetDraft}
        onSendReply={p.onSendReply}
      />
    </article>
  );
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
  const unreadCount = useMemo(
    () => countUnreadMails(messages, archivedIds, readOverrides),
    [messages, archivedIds, readOverrides],
  );
  const activeMail = useMemo(
    () =>
      visibleMessages.find((item) => item.id === selectedId) ??
      (selectedId === null ? null : (visibleMessages[0] ?? null)),
    [visibleMessages, selectedId],
  );
  return { visibleMessages, grouped, unreadCount, activeMail };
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
  const stars = useMailStarState(messages);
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
    stars,
    readOverrides,
    setSelectedId,
    ...lists,
    ...actions,
    ...reply,
    resolvedStatus: resolveDataStatus(props.status, isMailInboxDataEmpty(adapted)),
  };
};

const MailInboxWorkspace = ({
  state: s,
  formatValue,
  focusTrigger,
}: {
  state: ReturnType<typeof useMailInboxState>;
  formatValue?: (value: number) => string;
  focusTrigger: number;
}) => (
  <div className="grid min-h-0 flex-1 grid-cols-1 @[820px]:grid-cols-[minmax(320px,380px)_minmax(0,1fr)]">
    <MailInboxListPane
      subtitle={s.model.subtitle}
      grouped={s.grouped}
      totalVisible={s.visibleMessages.length}
      collapsedSet={s.filters.collapsedSet}
      selectedMailId={s.activeMail?.id ?? null}
      readOverrides={s.readOverrides}
      starredIds={s.stars.starredIds}
      labels={s.labels}
      formatValue={formatValue}
      onToggleGroup={s.filters.onToggleGroup}
      onSelectMail={s.onSelectMail}
      onToggleStar={s.stars.onToggleStar}
      onResetFilters={s.filters.onResetFilters}
    />
    <MailInboxReaderPane
      mail={s.activeMail}
      unread={s.activeMail ? resolveMailUnread(s.activeMail, s.readOverrides) : false}
      draftText={s.activeDraft}
      sentBanner={s.sentBanner}
      labels={s.labels}
      focusTrigger={focusTrigger}
      onDraftChange={s.onDraftChange}
      onResetDraft={s.onResetDraft}
      onSendReply={s.onSendReply}
      onArchiveMail={s.onArchiveMail}
      onToggleRead={s.onToggleRead}
    />
  </div>
);

const MailInboxBody = ({
  state: s,
  formatValue,
  onCompose,
}: {
  state: ReturnType<typeof useMailInboxState>;
  formatValue?: (value: number) => string;
  onCompose?: () => void;
}) => {
  const [focusTrigger, setFocusTrigger] = useState(0);
  const handleCompose = () => {
    onCompose?.();
    if (!s.activeMail && s.visibleMessages[0]) {
      s.setSelectedId(s.visibleMessages[0].id);
    }
    setFocusTrigger((count) => count + 1);
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-card">
      <MailInboxHeaderBar
        title={s.model.title}
        agentSummary={s.model.agentSummary}
        unreadCount={s.unreadCount}
        totalVisible={s.visibleMessages.length}
        searchQuery={s.filters.searchQuery}
        unreadOnly={s.filters.unreadOnly}
        labels={s.labels}
        formatValue={formatValue}
        onSearchChange={s.filters.setSearchQuery}
        onToggleUnreadOnly={() => s.filters.setUnreadOnly(!s.filters.unreadOnly)}
        onCompose={handleCompose}
      />
      <MailInboxWorkspace state={s} formatValue={formatValue} focusTrigger={focusTrigger} />
    </div>
  );
};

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
        className="flex min-h-0 flex-1 flex-col"
      >
        <MailInboxBody state={state} formatValue={props.formatValue} onCompose={props.onCompose} />
      </DataState>
    </div>
  );
  return props.shell ? (
    <AppShell frame={props.shell} data={props.shellData} showWorkspace={false} header={false}>
      {content}
    </AppShell>
  ) : (
    content
  );
};
