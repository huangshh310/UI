"use client";

import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  countUnreadMails,
  filterMailMessages,
  groupMailMessages,
  isMailInboxDataEmpty,
  mergeMailLabels,
  resolveMailUnread,
  stripMailInboxProps,
  useMailControlledState,
  useMailDraftMap,
  useMailStarState,
} from "./mail-inbox-screen.a-model.js";
import { MailInboxHeaderBar } from "./mail-inbox-screen.b-header.js";
import { MailInboxListPane } from "./mail-inbox-screen.b-list.js";
import { MailInboxReaderPane } from "./mail-inbox-screen.d-reader.js";
import type {
  MailInboxItem,
  MailInboxScreenData,
  MailInboxScreenProps,
  MailTriageGroup,
} from "./mail-inbox-screen.types.js";
import { mailInboxRootVariants } from "./mail-inbox-screen.variants.js";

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
