import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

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
