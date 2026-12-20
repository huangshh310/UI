import { useImperativeHandle, useMemo, useState, type Ref } from "react";
import {
  canEditItem,
  collectItemFlags,
  createInitialDraft,
  filterQueue,
  sortQueue,
} from "./review-center.model.js";
import type { LastBanner } from "./review-center.queue.js";
import type {
  ReviewCenterBaseProps,
  ReviewCenterHandle,
  ReviewDecisionResult,
  ReviewDraft,
  ReviewFilter,
  ReviewFlaggedSpan,
  ReviewItem,
} from "./review-center.types.js";

interface HistoryEntry {
  item: ReviewItem;
  result: ReviewDecisionResult;
}

interface ActionParams {
  props: ReviewCenterBaseProps;
  visible: readonly ReviewItem[];
  current: ReviewItem | null;
  history: readonly HistoryEntry[];
  draft: ReviewDraft;
  flags: readonly ReviewFlaggedSpan[];
  setSelectedId: (id: string | null) => void;
  setMode: (mode: "view" | "edit" | "reject") => void;
  setDraft: (draft: ReviewDraft) => void;
  setActiveFlag: (
    next: ReviewFlaggedSpan | null | ((prev: ReviewFlaggedSpan | null) => ReviewFlaggedSpan | null),
  ) => void;
  setDecidedIds: (fn: (prev: ReadonlySet<string>) => ReadonlySet<string>) => void;
  setHistory: (fn: (prev: HistoryEntry[]) => HistoryEntry[]) => void;
  setSkippedIds: (fn: (prev: ReadonlySet<string>) => ReadonlySet<string>) => void;
}

function toBanner(entry?: HistoryEntry): LastBanner | null {
  if (!entry) return null;
  const { result } = entry;
  return {
    decision: result.decision,
    edited: Boolean(result.text !== undefined || result.fields),
    reason: result.reason,
  };
}

function buildEditedResult(item: ReviewItem, draft: ReviewDraft): ReviewDecisionResult {
  const result: ReviewDecisionResult = { decision: "approve" };
  if (item.body !== undefined && draft.text !== undefined) result.text = draft.text;
  if (item.fields?.length && draft.fields) result.fields = { ...draft.fields };
  return result;
}

function computeQueue(
  items: readonly ReviewItem[],
  decidedIds: ReadonlySet<string>,
  order: ReviewCenterBaseProps["order"],
  filter: ReviewFilter,
  lowConf: number,
  search: string,
) {
  const pending = sortQueue(
    items.filter((item) => !decidedIds.has(item.id)),
    order ?? "risk",
  );
  const counts = {
    all: pending.length,
    high: pending.filter((item) => item.risk === "high").length,
    unsure: pending.filter((item) => item.confidence < lowConf).length,
  };
  return { pending, counts, visible: filterQueue(pending, filter, lowConf, search) };
}

function makeCommitAndUndo(p: ActionParams, resetView: () => void, select: (id: string) => void) {
  const commit = (item: ReviewItem, result: ReviewDecisionResult) => {
    if (!p.props.onDecide) return;
    p.setDecidedIds((prev) => new Set(prev).add(item.id));
    p.setHistory((prev) => [...prev, { item, result }]);
    p.props.onDecide(item, result);
    resetView();
  };
  const undo = () => {
    if (!p.props.onUndo) return;
    const entry = p.history[p.history.length - 1];
    if (!entry) return;
    p.setHistory((prev) => prev.slice(0, -1));
    p.setDecidedIds((prev) => {
      const next = new Set(prev);
      next.delete(entry.item.id);
      return next;
    });
    p.props.onUndo(entry.item, entry.result);
    select(entry.item.id);
  };
  return { commit, undo };
}

function createActions(p: ActionParams) {
  const resetView = () => {
    p.setMode("view");
    p.setActiveFlag(null);
  };
  const select = (id: string) => {
    p.setSelectedId(id);
    resetView();
  };
  const step = (delta: number) => {
    if (!p.visible.length) return;
    const idx = p.current ? p.visible.findIndex((i) => i.id === p.current!.id) : 0;
    p.setSelectedId(p.visible[(idx + delta + p.visible.length) % p.visible.length]!.id);
  };
  const { commit, undo } = makeCommitAndUndo(p, resetView, select);
  const cycleFlag = () => {
    if (!p.flags.length) return;
    p.setActiveFlag((prev) => {
      const idx = prev
        ? p.flags.findIndex((f) => f.text === prev.text && f.note === prev.note)
        : -1;
      return p.flags[(idx + 1) % p.flags.length]!;
    });
  };
  return {
    select,
    step,
    undo,
    cycleFlag,
    approve: () => p.current && commit(p.current, { decision: "approve" }),
    reject: (reason?: string) => p.current && commit(p.current, { decision: "reject", reason }),
    save: () => p.current && commit(p.current, buildEditedResult(p.current, p.draft)),
    edit: () => {
      if (!p.props.onDecide || !p.current || !canEditItem(p.current)) return;
      p.setDraft(createInitialDraft(p.current));
      p.setMode("edit");
    },
    skip: () => {
      if (!p.props.onSkip || !p.current) return;
      p.setSkippedIds((prev) => new Set(prev).add(p.current!.id));
      p.props.onSkip(p.current);
      step(1);
      resetView();
    },
    peek: (index: number) => p.flags[index] && p.setActiveFlag(p.flags[index]),
  };
}

function useReviewStores(props: ReviewCenterBaseProps) {
  const [innerFilter, setInnerFilter] = useState<ReviewFilter>(props.defaultFilter ?? "all");
  const [innerSearch, setInnerSearch] = useState(props.defaultSearch ?? "");
  const [innerSelectedId, setInnerSelectedId] = useState<string | null>(
    props.defaultSelectedId ?? null,
  );
  const [decidedIds, setDecidedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [skippedIds, setSkippedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [mode, setMode] = useState<"view" | "edit" | "reject">("view");
  const [draft, setDraft] = useState<ReviewDraft>({});
  const [activeFlag, setActiveFlag] = useState<ReviewFlaggedSpan | null>(null);
  const filter = props.filter ?? innerFilter;
  const search = props.search ?? innerSearch;
  const selectedId = props.selectedId !== undefined ? props.selectedId : innerSelectedId;
  const setFilter = (next: ReviewFilter) => {
    if (props.filter === undefined) setInnerFilter(next);
    props.onFilterChange?.(next);
  };
  const setSearch = (next: string) => {
    if (props.search === undefined) setInnerSearch(next);
    props.onSearchChange?.(next);
  };
  const setSelectedId = (next: string | null) => {
    if (props.selectedId === undefined) setInnerSelectedId(next);
    props.onSelectedIdChange?.(next);
  };
  return {
    filter,
    setFilter,
    search,
    setSearch,
    selectedId,
    setSelectedId,
    decidedIds,
    setDecidedIds,
    history,
    setHistory,
    skippedIds,
    setSkippedIds,
    mode,
    setMode,
    draft,
    setDraft,
    activeFlag,
    setActiveFlag,
  };
}

export function useReviewState(
  items: readonly ReviewItem[],
  props: ReviewCenterBaseProps,
  ref?: Ref<ReviewCenterHandle>,
) {
  const lowConf = props.lowConfidence ?? 0.7;
  const store = useReviewStores(props);
  const { pending, counts, visible } = useMemo(
    () => computeQueue(items, store.decidedIds, props.order, store.filter, lowConf, store.search),
    [items, store.decidedIds, props.order, store.filter, lowConf, store.search],
  );
  const current = visible.find((item) => item.id === store.selectedId) ?? visible[0] ?? null;
  const flags = useMemo(() => (current ? collectItemFlags(current) : []), [current]);
  const actions = createActions({ props, visible, current, flags, ...store });
  useImperativeHandle(ref, () => ({
    approve: actions.approve,
    reject: actions.reject,
    edit: actions.edit,
    setDraft: store.setDraft,
    save: actions.save,
    cancel: () => store.setMode("view"),
    skip: actions.skip,
    next: () => actions.step(1),
    previous: () => actions.step(-1),
    undo: actions.undo,
    peek: actions.peek,
    select: actions.select,
  }));
  const reviewedCount = (props.reviewed ?? 0) + store.history.length;
  const totalCount = props.total ?? reviewedCount + pending.length;
  return {
    ...store,
    pending,
    visible,
    counts,
    current,
    flags,
    reviewedCount,
    totalCount,
    last: toBanner(store.history[store.history.length - 1]),
    ...actions,
  };
}

export type ReviewState = ReturnType<typeof useReviewState>;
