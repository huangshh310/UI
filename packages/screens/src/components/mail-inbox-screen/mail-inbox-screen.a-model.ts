import { useCallback, useMemo, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  MailInboxItem,
  MailInboxScreenBaseProps,
  MailInboxScreenData,
  MailInboxScreenLabels,
  MailTriageGroup,
} from "./mail-inbox-screen.types.js";

export const MAIL_TRIAGE_GROUP_ORDER: readonly MailTriageGroup[] = [
  "needs_you",
  "drafted_reply",
  "updates",
];

export const DEFAULT_MAIL_INBOX_LABELS: MailInboxScreenLabels = {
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

export type MailAvatarTone = "info" | "success" | "warning" | "destructive" | "neutral";

const AVATAR_TONES: readonly MailAvatarTone[] = ["info", "success", "warning", "neutral"];

export const resolveMailAvatarTone = (mail: MailInboxItem): MailAvatarTone => {
  const seed = `${mail.senderName}:${mail.senderEmail}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length] ?? "neutral";
};

export const countUnreadMails = (
  messages: readonly MailInboxItem[],
  archivedIds: ReadonlySet<string>,
  readOverrides: ReadonlyMap<string, boolean>,
): number =>
  messages.reduce((acc, mail) => {
    if (mail.archived || archivedIds.has(mail.id)) return acc;
    return acc + (resolveMailUnread(mail, readOverrides) ? 1 : 0);
  }, 0);

export const mergeMailLabels = (
  custom?: Partial<MailInboxScreenLabels>,
): MailInboxScreenLabels => ({
  ...DEFAULT_MAIL_INBOX_LABELS,
  ...custom,
  groupLabels: { ...DEFAULT_MAIL_INBOX_LABELS.groupLabels, ...custom?.groupLabels },
  groupDescriptions: {
    ...DEFAULT_MAIL_INBOX_LABELS.groupDescriptions,
    ...custom?.groupDescriptions,
  },
});

export const formatMailNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const isSafeMailHref = (href?: string): boolean => {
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

export const isMailInboxDataEmpty = (data?: MailInboxScreenData): boolean => {
  if (!data) return true;
  return (data.messages?.length ?? 0) === 0;
};

export const resolveMailInitials = (mail: MailInboxItem): string => {
  if (mail.senderInitials) return mail.senderInitials.slice(0, 2);
  return mail.senderName.trim().slice(0, 2).toUpperCase();
};

export const resolveMailUnread = (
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

export const filterMailMessages = (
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

export const groupMailMessages = (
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

export const useMailControlledState = <T>(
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

export const useMailDraftMap = () => {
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

export const useMailStarState = (messages: readonly MailInboxItem[]) => {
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

export const stripMailInboxProps = (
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
