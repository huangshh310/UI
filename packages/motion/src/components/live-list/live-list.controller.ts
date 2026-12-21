"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useReadingHold } from "./live-list.hold.js";
import {
  collectPillContributors,
  completeGroupTag,
  computeVisibleBuckets,
  extractGroupAndTitle,
  parseDraftGroupQuery,
} from "./live-list.model.js";
import {
  useFreshTracker,
  useSettlingTracker,
  useTimerRegistry,
  type TimerRegistry,
} from "./live-list.timers.js";
import type { LiveGroup, LiveItem, LivePerson } from "./live-list.types.js";
import { LIVE_LIST_DEFAULTS, LIVE_LIST_DONE_GROUP_ID } from "./live-list.variants.js";

export interface UseLiveListControllerOptions {
  people: readonly LivePerson[];
  groups: readonly LiveGroup[];
  controlledItems: readonly LiveItem[] | undefined;
  defaultItems: readonly LiveItem[];
  me: string;
  settleMs: number;
  freshMs: number;
  idleHoldMs: number;
  defaultDoneCollapsed: boolean;
  disabled: boolean;
  readOnly: boolean;
  onItemsChange?: (items: LiveItem[]) => void;
  onToggleItem?: (item: LiveItem, nextDone: boolean) => void;
  onAddItem?: (item: LiveItem) => void;
}

const useLiveItemsState = (
  controlledItems: readonly LiveItem[] | undefined,
  defaultItems: readonly LiveItem[],
  onItemsChange?: (items: LiveItem[]) => void,
) => {
  const [internalItems, setInternalItems] = useState<LiveItem[]>(() => [...defaultItems]);
  const isControlled = controlledItems !== undefined;
  const items = useMemo(
    () => (isControlled ? [...controlledItems] : internalItems),
    [controlledItems, internalItems, isControlled],
  );

  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const commitItems = useCallback(
    (next: LiveItem[]) => {
      if (!isControlled) setInternalItems(next);
      onItemsChange?.(next);
    },
    [isControlled, onItemsChange],
  );

  return { items, itemsRef, commitItems };
};

const useLiveDraft = (groups: readonly LiveGroup[]) => {
  const [draft, setDraft] = useState("");
  const [popoverDismissed, setPopoverDismissed] = useState(false);
  const [activeMatchIndex, setActiveMatchIndex] = useState(0);

  const groupQuery = useMemo(
    () => (popoverDismissed ? null : parseDraftGroupQuery(draft, groups)),
    [draft, groups, popoverDismissed],
  );

  const handleDraftChange = useCallback((next: string) => {
    setDraft(next);
    setPopoverDismissed(false);
    setActiveMatchIndex(0);
  }, []);

  const selectGroupMatch = useCallback(
    (groupId: string) => {
      if (!groupQuery) return;
      setDraft(completeGroupTag(draft, groupQuery.tokenStart, groupId));
      setPopoverDismissed(false);
      setActiveMatchIndex(0);
    },
    [draft, groupQuery],
  );

  const resetDraft = useCallback(() => {
    setDraft("");
    setPopoverDismissed(false);
    setActiveMatchIndex(0);
  }, []);

  return {
    draft,
    groupQuery,
    activeMatchIndex,
    setActiveMatchIndex,
    dismissPopover: useCallback(() => setPopoverDismissed(true), []),
    handleDraftChange,
    selectGroupMatch,
    resetDraft,
  };
};

const useRemoteArrivalTracker = (
  items: readonly LiveItem[],
  snapRef: RefObject<LiveItem[] | null>,
  timers: TimerRegistry,
  markFresh: (ids: readonly string[]) => void,
) => {
  const knownIdsRef = useRef<Set<string>>(new Set(items.map((it) => it.id)));

  useEffect(() => {
    const arrived: string[] = [];
    for (const item of items) {
      if (!knownIdsRef.current.has(item.id)) {
        knownIdsRef.current.add(item.id);
        if (!item.done && snapRef.current === null) arrived.push(item.id);
      }
    }
    if (arrived.length > 0) timers.scheduleTimer("remote-fresh", 0, () => markFresh(arrived));
  }, [items, markFresh, snapRef, timers]);

  return knownIdsRef;
};

const createNextLiveItem = (
  title: string,
  groupId: string,
  opts: UseLiveListControllerOptions,
  seq: number,
): LiveItem => ({
  id: `live-${Date.now()}-${seq}`,
  title,
  group: groupId,
  by: opts.me || (opts.people[0]?.id ?? ""),
  done: false,
  at: Date.now(),
});

interface LiveItemActionArgs {
  opts: UseLiveListControllerOptions;
  itemsRef: RefObject<LiveItem[]>;
  commitItems: (next: LiveItem[]) => void;
  patchSnap: (updater: (prev: LiveItem[]) => LiveItem[]) => void;
  beginSettle: (id: string) => void;
  cancelSettle: (id: string) => void;
  markFresh: (ids: readonly string[]) => void;
  knownIdsRef: RefObject<Set<string>>;
  draft: string;
  resetDraft: () => void;
  openGroup: (groupId: string) => void;
}

const useLiveItemActions = (args: LiveItemActionArgs) => {
  const seqRef = useRef(0);
  const { opts, itemsRef, commitItems, patchSnap, beginSettle, cancelSettle, markFresh } = args;

  const toggleItem = useCallback(
    (id: string) => {
      if (opts.disabled || opts.readOnly) return;
      const target = itemsRef.current.find((it) => it.id === id);
      if (!target) return;
      const nextDone = !target.done;
      patchSnap((prev) => prev.map((it) => (it.id === id ? { ...it, done: nextDone } : it)));
      if (nextDone) beginSettle(id);
      else cancelSettle(id);
      commitItems(itemsRef.current.map((it) => (it.id === id ? { ...it, done: nextDone } : it)));
      opts.onToggleItem?.({ ...target, done: nextDone }, nextDone);
    },
    [beginSettle, cancelSettle, commitItems, itemsRef, opts, patchSnap],
  );

  const submitDraft = useCallback(() => {
    if (opts.disabled || opts.readOnly) return;
    const parsed = extractGroupAndTitle(args.draft, opts.groups);
    if (!parsed) return;
    seqRef.current += 1;
    const newItem = createNextLiveItem(parsed.title, parsed.groupId, opts, seqRef.current);
    args.knownIdsRef.current.add(newItem.id);
    args.openGroup(parsed.groupId);
    patchSnap((prev) => [...prev, newItem]);
    commitItems([...itemsRef.current, newItem]);
    markFresh([newItem.id]);
    args.resetDraft();
    opts.onAddItem?.(newItem);
  }, [args, commitItems, itemsRef, markFresh, opts, patchSnap]);

  return { toggleItem, submitDraft };
};

const useLiveDerivedView = (
  items: readonly LiveItem[],
  snapItems: readonly LiveItem[] | null,
  groups: readonly LiveGroup[],
  people: readonly LivePerson[],
  settlingIds: ReadonlySet<string>,
) => {
  const buckets = useMemo(
    () => computeVisibleBuckets(items, snapItems, groups, settlingIds),
    [snapItems, items, groups, settlingIds],
  );
  const peopleById = useMemo(() => new Map(people.map((p) => [p.id, p])), [people]);
  const pillContributors = useMemo(
    () =>
      collectPillContributors(buckets.queuedItems, peopleById, LIVE_LIST_DEFAULTS.maxPillAvatars),
    [buckets.queuedItems, peopleById],
  );
  return { buckets, peopleById, pillContributors };
};

export const useLiveListController = (opts: UseLiveListControllerOptions) => {
  const { items, itemsRef, commitItems } = useLiveItemsState(
    opts.controlledItems,
    opts.defaultItems,
    opts.onItemsChange,
  );
  const timers = useTimerRegistry();
  const { freshIds, markFresh } = useFreshTracker(opts.freshMs, timers);
  const { settlingIds, beginSettle, cancelSettle } = useSettlingTracker(opts.settleMs, timers);
  const hold = useReadingHold({ itemsRef, idleHoldMs: opts.idleHoldMs, timers, markFresh });
  const draftState = useLiveDraft(opts.groups);
  const knownIdsRef = useRemoteArrivalTracker(items, hold.snapRef, timers, markFresh);
  const [shut, setShut] = useState<Record<string, boolean>>((): Record<string, boolean> =>
    opts.defaultDoneCollapsed ? { [LIVE_LIST_DONE_GROUP_ID]: true } : {},
  );
  const toggleGroup = useCallback((id: string) => setShut((p) => ({ ...p, [id]: !p[id] })), []);
  const openGroup = useCallback(
    (id: string) => setShut((p) => (p[id] ? { ...p, [id]: false } : p)),
    [],
  );
  const actions = useLiveItemActions({
    opts,
    itemsRef,
    commitItems,
    patchSnap: hold.patchSnap,
    beginSettle,
    cancelSettle,
    markFresh,
    knownIdsRef,
    draft: draftState.draft,
    resetDraft: draftState.resetDraft,
    openGroup,
  });
  const view = useLiveDerivedView(items, hold.snapItems, opts.groups, opts.people, settlingIds);

  return { ...draftState, ...actions, ...hold, ...view, freshIds, shut, toggleGroup };
};
