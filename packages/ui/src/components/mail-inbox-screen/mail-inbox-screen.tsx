"use client";

import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  DEFAULT_MAIL_INBOX_LABELS,
  filterMailMessages,
  groupMailMessages,
  isMailInboxDataEmpty,
  resolveMailUnread,
  stripMailInboxProps,
  useMailControlledState,
} from "./mail-inbox-screen.a-model.js";
import { MailInboxListPane } from "./mail-inbox-screen.b-list.js";
import { MailInboxReaderPane } from "./mail-inbox-screen.d-reader.js";
import type {
  MailInboxItem,
  MailInboxScreenData,
  MailInboxScreenLabels,
  MailInboxScreenProps,
  MailTriageGroup,
} from "./mail-inbox-screen.types.js";
import { mailInboxRootVariants, mailInboxScrollClass } from "./mail-inbox-screen.variants.js";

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
