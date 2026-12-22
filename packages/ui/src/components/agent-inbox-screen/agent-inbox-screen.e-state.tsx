"use client";

/**
 * AgentInboxScreen 队列状态 Hook、决策提交构造与键盘快捷键绑定。
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  clampInboxIndex,
  DEFAULT_AGENT_INBOX_SCREEN_LABELS,
  findNextPendingIndex,
  isAgentInboxScreenEmpty,
  resolveDefaultInboxSelection,
  resolveInboxChoices,
  useInboxControlledState,
} from "./agent-inbox-screen.a-model.js";
import type {
  AgentInboxDecisionItem,
  AgentInboxDecisionSubmission,
  AgentInboxScreenData,
  AgentInboxScreenLabels,
  AgentInboxScreenProps,
} from "./agent-inbox-screen.types.js";

const EMPTY_INBOX_DATA: AgentInboxScreenData = { title: "", items: [] };

const isEditableElement = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
};

const isNativeControlBtn = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  target.tagName === "BUTTON" &&
  target.dataset.inboxOption !== "true";

const buildInboxSubmission = (
  item: AgentInboxDecisionItem,
  selectionId: string,
  note: string,
  labels: AgentInboxScreenLabels,
): AgentInboxDecisionSubmission | undefined => {
  const choice = resolveInboxChoices(item, labels).find((entry) => entry.id === selectionId);
  if (!choice) return undefined;
  return {
    itemId: item.id,
    kind: item.kind,
    selectionId: choice.id,
    selectionLabel: choice.label,
    approved: choice.approved,
    note: note.trim(),
  };
};

const resolveCurrentSelection = (
  item: AgentInboxDecisionItem | undefined,
  drafts: Readonly<Record<string, string>>,
  submissions: Readonly<Record<string, AgentInboxDecisionSubmission>>,
  labels: AgentInboxScreenLabels,
): string => {
  if (!item) return "";
  return (
    drafts[item.id] ??
    submissions[item.id]?.selectionId ??
    resolveDefaultInboxSelection(item, labels)
  );
};

const resolveCurrentNote = (
  item: AgentInboxDecisionItem | undefined,
  drafts: Readonly<Record<string, string>>,
  submissions: Readonly<Record<string, AgentInboxDecisionSubmission>>,
): string => {
  if (!item) return "";
  return drafts[item.id] ?? submissions[item.id]?.note ?? "";
};

export const useAgentInboxScreenState = <TSource,>(props: AgentInboxScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentInboxScreenData, TSource>(props);
  const model = adapted ?? EMPTY_INBOX_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_INBOX_SCREEN_LABELS, ...props.labels }),
    [props.labels],
  );
  const [rawIndex, setActiveIndex] = useInboxControlledState(
    props.activeIndex,
    props.defaultActiveIndex ?? 0,
    props.onActiveIndexChange,
  );
  const activeIndex = clampInboxIndex(rawIndex, model.items.length);
  const [draftSelections, setDraftSelections] = useState<Record<string, string>>({});
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [submissions, setSubmissions] = useState<Record<string, AgentInboxDecisionSubmission>>({});
  const [skippedIds, setSkippedIds] = useState<readonly string[]>([]);
  const [reviewingCleared, setReviewingCleared] = useState(false);

  const currentItem = model.items[activeIndex];
  const allSubmitted =
    model.items.length > 0 && model.items.every((item) => Object.hasOwn(submissions, item.id));
  const cleared = allSubmitted && !reviewingCleared;

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentInboxScreenEmpty(adapted)),
    activeIndex,
    setActiveIndex,
    currentItem,
    selectionId: resolveCurrentSelection(currentItem, draftSelections, submissions, labels),
    note: resolveCurrentNote(currentItem, draftNotes, submissions),
    submissions,
    skippedIds,
    cleared,
    setDraftSelections,
    setDraftNotes,
    setSubmissions,
    setSkippedIds,
    setReviewingCleared,
  };
};

export type InboxScreenState = ReturnType<typeof useAgentInboxScreenState>;

const submitInboxDecision = <TSource,>(
  state: InboxScreenState,
  props: AgentInboxScreenProps<TSource>,
) => {
  if (!state.currentItem) return;
  const submission = buildInboxSubmission(
    state.currentItem,
    state.selectionId,
    state.note,
    state.labels,
  );
  if (!submission) return;
  const nextSubmissions = { ...state.submissions, [submission.itemId]: submission };
  state.setSubmissions(nextSubmissions);
  state.setSkippedIds((prev) => prev.filter((id) => id !== submission.itemId));
  state.setReviewingCleared(false);
  props.onSubmitDecision?.(submission);
  const nextIdx = findNextPendingIndex(state.model.items, state.activeIndex, nextSubmissions);
  if (nextIdx !== state.activeIndex) state.setActiveIndex(nextIdx);
};

export const createInboxActions = <TSource,>(
  state: InboxScreenState,
  props: AgentInboxScreenProps<TSource>,
) => ({
  selectOption: (nextId: string) => {
    if (!state.currentItem) return;
    const itemId = state.currentItem.id;
    state.setDraftSelections((prev) => ({ ...prev, [itemId]: nextId }));
  },
  changeNote: (value: string) => {
    if (!state.currentItem) return;
    const itemId = state.currentItem.id;
    state.setDraftNotes((prev) => ({ ...prev, [itemId]: value }));
  },
  submitCurrent: () => submitInboxDecision(state, props),
  skipCurrent: () => {
    if (!state.currentItem) return;
    const item = state.currentItem;
    state.setSkippedIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
    props.onSkipItem?.(item);
    const nextIdx = findNextPendingIndex(state.model.items, state.activeIndex, state.submissions);
    if (nextIdx !== state.activeIndex) state.setActiveIndex(nextIdx);
  },
  selectIndex: (index: number) => {
    if (state.cleared) state.setReviewingCleared(true);
    state.setActiveIndex(clampInboxIndex(index, state.model.items.length));
  },
  resetQueue: () => {
    state.setSubmissions({});
    state.setSkippedIds([]);
    state.setDraftSelections({});
    state.setDraftNotes({});
    state.setReviewingCleared(false);
    state.setActiveIndex(0);
    props.onResetQueue?.();
  },
});

export type InboxScreenActions = ReturnType<typeof createInboxActions>;

const handleNumericShortcut = (
  event: globalThis.KeyboardEvent,
  item: AgentInboxDecisionItem,
  labels: AgentInboxScreenLabels,
  selectOption: (id: string) => void,
): boolean => {
  if (event.key < "1" || event.key > "4") return false;
  const picked = resolveInboxChoices(item, labels)[Number(event.key) - 1];
  if (!picked) return false;
  event.preventDefault();
  selectOption(picked.id);
  return true;
};

const hasModifierKey = (event: globalThis.KeyboardEvent): boolean =>
  event.metaKey || event.ctrlKey || event.altKey;

const canSubmitViaEnter = (event: globalThis.KeyboardEvent, selectionId: string): boolean =>
  event.key === "Enter" && Boolean(selectionId) && !isNativeControlBtn(event.target);

const dispatchInboxKeyDown = (
  event: globalThis.KeyboardEvent,
  cur: InboxScreenState,
  act: InboxScreenActions,
) => {
  if (cur.cleared || !cur.currentItem) return;
  if (hasModifierKey(event) || isEditableElement(event.target)) return;
  if (handleNumericShortcut(event, cur.currentItem, cur.labels, act.selectOption)) return;
  if (canSubmitViaEnter(event, cur.selectionId)) {
    event.preventDefault();
    act.submitCurrent();
  }
};

export const useInboxKeyboardShortcuts = (state: InboxScreenState, actions: InboxScreenActions) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const latestRef = useRef({ state, actions });

  useEffect(() => {
    latestRef.current = { state, actions };
  });

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) =>
      dispatchInboxKeyDown(event, latestRef.current.state, latestRef.current.actions);
    node.addEventListener("keydown", onKeyDown);
    return () => node.removeEventListener("keydown", onKeyDown);
  }, []);

  return containerRef;
};
