// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { ChevronDown, Plus } from "lucide-react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import {
  type CSSProperties,
  type ComponentProps,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const LIVE_LIST_DONE_GROUP_ID = "__done";

export const LIVE_LIST_DEFAULTS = {
  height: 340,
  settleMs: 700,
  freshMs: 2200,
  idleHoldMs: 4000,
  rowHeight: 36,
  maxVisibleAvatars: 4,
  maxPillAvatars: 3,
} as const;

export const LIVE_LIST_EASE = [0.3, 0, 0.2, 1] as const;

export const LIVE_LIST_GROW_TRANSITION = {
  duration: 0.26,
  ease: LIVE_LIST_EASE,
} as const;

export const LIVE_LIST_CHECK_TRANSITION = {
  duration: 0.22,
  ease: LIVE_LIST_EASE,
} as const;

export const LIVE_LIST_STRIKE_TRANSITION = {
  duration: 0.28,
  ease: LIVE_LIST_EASE,
} as const;

export const LIVE_LIST_DIGIT_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 34,
  mass: 0.8,
};

export const LIVE_LIST_PIE_SPRING = {
  type: "spring" as const,
  stiffness: 200,
  damping: 30,
};

export const LIVE_LIST_TRAY_CLASS =
  "flex w-full max-w-[400px] flex-col rounded-[22px] bg-muted p-1.5 font-sans text-foreground ring-1 ring-border";

export const LIVE_LIST_SURFACE_CLASS =
  "relative flex flex-col overflow-hidden rounded-[16px] bg-card text-card-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.12)]";

export const LIVE_LIST_SCROLL_CLASS =
  "overflow-y-auto overscroll-contain px-1.5 py-1 outline-none [mask-image:linear-gradient(to_bottom,transparent,#000_8px,#000_calc(100%-14px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const LIVE_LIST_GROUP_BTN_CLASS =
  "group flex h-8 w-full cursor-pointer items-center gap-2 rounded-[8px] border-0 bg-transparent px-2.5 text-left font-sans transition-colors hover:bg-muted/60 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const LIVE_LIST_ROW_CLASS =
  "relative flex h-9 items-center gap-2.5 rounded-[9px] px-2.5 transition-colors hover:bg-muted/50";

export const LIVE_LIST_NEW_PILL_CLASS =
  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-foreground pl-1 pr-2.5 font-sans text-[12px] font-medium text-card shadow-[0_6px_16px_-6px_rgba(0,0,0,0.35)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card";

export const LIVE_LIST_POPOVER_CLASS =
  "absolute bottom-[calc(100%-6px)] left-4 z-(--ui-z-popover) flex max-w-[calc(100%-2rem)] flex-wrap items-center gap-1 rounded-[10px] border border-solid border-border bg-popover p-1 text-popover-foreground shadow-[0_8px_24px_-8px_rgba(0,0,0,0.25)] sm:left-10";

export const LIVE_LIST_ADD_BTN_CLASS =
  "shrink-0 cursor-pointer rounded-[7px] border-0 bg-foreground px-2 py-1 font-sans text-[11.5px] font-medium text-card transition-opacity hover:opacity-90 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45";
export interface LivePerson {
  id: string;
  name: string;
  /** OKLCH 色相角（0-360），用于头像色块与新条目到达高亮 */
  hue: number;
  /** 自定义缩写；未指定时由 name 自动提取 */
  initials?: string;
}

export interface LiveGroup {
  id: string;
  label: string;
  /** OKLCH 色相角（0-360），用于分组色块标识 */
  hue: number;
}

export interface LiveItem {
  id: string;
  title: string;
  group: string;
  by: string;
  done?: boolean;
  /** 到达或创建时间戳（ms），用于新到达高亮 */
  at?: number;
}

export interface LiveListData {
  title: string;
  people: readonly LivePerson[];
  groups: readonly LiveGroup[];
  items?: readonly LiveItem[];
  me: string;
}

export interface LiveListLabels {
  progressSuffix: (total: number) => string;
  doneGroup: string;
  emptyGroup: string;
  emptyList: string;
  justNow: (firstName: string) => string;
  newPillSuffix: string;
  newPillAria: (count: number) => string;
  inputPlaceholder: string;
  inputAria: string;
  addButton: string;
  groupsPopoverAria: string;
  tabHint: string;
  toggleItemAria: (title: string, done: boolean) => string;
  participantsAria: string;
  morePeopleAria: (count: number) => string;
  loadingLabel: string;
}

export interface LiveListProps extends Omit<ComponentProps<"div">, "title" | "defaultValue"> {
  /** 聚合数据对象，可替代分散的 title / people / groups / items / me */
  data?: LiveListData;
  /** 清单标题 */
  title?: string;
  /** 参与者列表 */
  people?: readonly LivePerson[];
  /** 分组列表 */
  groups?: readonly LiveGroup[];
  /** 受控条目数组 */
  items?: readonly LiveItem[];
  /** 非受控初始条目数组 */
  defaultItems?: readonly LiveItem[];
  /** 当前用户 ID，新增条目归属此人 */
  me?: string;
  /** 列表滚动区域高度（像素），默认 340 */
  height?: number;
  /** 勾选完成后移入已完成区的沉降延迟（毫秒），默认 700 */
  settleMs?: number;
  /** 新到达条目高亮持续时长（毫秒），默认 2200 */
  freshMs?: number;
  /** 触摸交互后自动释放阅读冻结的时长（毫秒），默认 4000 */
  idleHoldMs?: number;
  /** 已完成区是否默认折叠，默认 true */
  defaultDoneCollapsed?: boolean;
  /** 条目新增或勾选变更后回调完整列表 */
  onItemsChange?: (items: LiveItem[]) => void;
  /** 单条勾选状态变更回调 */
  onToggleItem?: (item: LiveItem, nextDone: boolean) => void;
  /** 新增条目回调 */
  onAddItem?: (item: LiveItem) => void;
  /** 禁用全部交互 */
  disabled?: boolean;
  /** 只读态：隐藏输入框并禁止勾选，保留浏览与折叠 */
  readOnly?: boolean;
  /** 加载态 */
  loading?: boolean;
  /** 错误提示 */
  error?: ReactNode;
  /** 文案与无障碍标签覆写 */
  labels?: Partial<LiveListLabels>;
}

export interface ResolvedLiveListData {
  title: string;
  people: readonly LivePerson[];
  groups: readonly LiveGroup[];
  controlledItems: readonly LiveItem[] | undefined;
  me: string;
}

export interface DraftGroupQuery {
  tokenStart: number;
  query: string;
  matches: readonly LiveGroup[];
}
interface LiveComposerProps {
  draft: string;
  groupQuery: DraftGroupQuery | null;
  activeMatchIndex: number;
  disabled: boolean;
  labels: LiveListLabels;
  onDraftChange: (next: string) => void;
  onActiveMatchChange: (index: number) => void;
  onSelectGroup: (groupId: string) => void;
  onDismissPopover: () => void;
  onSubmit: () => void;
}

const getSafeIndex = (index: number, count: number): number =>
  count === 0 ? 0 : ((index % count) + count) % count;

const KEY_STEP: Record<string, number> = {
  ArrowDown: 1,
  ArrowRight: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
};

const applyComposerKey = (
  event: KeyboardEvent<HTMLInputElement>,
  groupQuery: DraftGroupQuery,
  safeIndex: number,
  actions: Pick<LiveComposerProps, "onActiveMatchChange" | "onDismissPopover" | "onSelectGroup">,
) => {
  const { matches, query } = groupQuery;
  const step = KEY_STEP[event.key];
  if (step !== undefined) {
    event.preventDefault();
    actions.onActiveMatchChange((safeIndex + step + matches.length) % matches.length);
    return;
  }
  if (event.key === "Escape") {
    event.preventDefault();
    actions.onDismissPopover();
    return;
  }
  const chosen = matches[safeIndex];
  const isComplete = event.key === "Tab" || (event.key === "Enter" && query !== chosen?.id);
  if (chosen && isComplete) {
    event.preventDefault();
    actions.onSelectGroup(chosen.id);
  }
};

const GroupMatchOption = ({
  group,
  selected,
  tabHint,
  onPick,
}: {
  group: LiveGroup;
  selected: boolean;
  tabHint: string;
  onPick: (groupId: string) => void;
}) => (
  <button
    type="button"
    role="menuitemradio"
    aria-checked={selected}
    onMouseDown={(event) => event.preventDefault()}
    onClick={() => onPick(group.id)}
    className={cn(
      "inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] border-0 bg-transparent px-2 py-1 font-sans text-[12px] font-medium text-foreground transition-colors outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
      selected ? "bg-muted" : "hover:bg-muted/60",
    )}
  >
    <span
      aria-hidden="true"
      className="size-2 shrink-0 rounded-[2.5px]"
      style={buildGroupDotStyle(group.hue)}
    />
    <span>{group.label}</span>
    {selected && (
      <kbd className="ml-0.5 hidden font-mono text-[10.5px] font-normal text-muted-foreground sm:inline">
        {tabHint}
      </kbd>
    )}
  </button>
);

const GroupMatchPopover = ({
  groupQuery,
  safeIndex,
  reduced,
  labels,
  onPick,
}: {
  groupQuery: DraftGroupQuery;
  safeIndex: number;
  reduced: boolean;
  labels: LiveListLabels;
  onPick: (groupId: string) => void;
}) => (
  <motion.div
    key="group-popover"
    role="menu"
    aria-label={labels.groupsPopoverAria}
    data-slot="live-list-group-popover"
    initial={reduced ? { opacity: 1 } : { opacity: 0, y: 4, scale: 0.98 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={reduced ? { opacity: 0 } : { opacity: 0, y: 3, scale: 0.98 }}
    transition={reduced ? { duration: 0 } : { duration: 0.16, ease: LIVE_LIST_EASE }}
    className={LIVE_LIST_POPOVER_CLASS}
  >
    {groupQuery.matches.map((group, idx) => (
      <GroupMatchOption
        key={group.id}
        group={group}
        selected={idx === safeIndex}
        tabHint={labels.tabHint}
        onPick={onPick}
      />
    ))}
  </motion.div>
);

const LiveAddSubmitButton = ({
  visible,
  disabled,
  reduced,
  label,
}: {
  visible: boolean;
  disabled: boolean;
  reduced: boolean;
  label: string;
}) => (
  <AnimatePresence>
    {visible && (
      <motion.button
        key="add-btn"
        type="submit"
        disabled={disabled}
        data-slot="live-list-add-button"
        initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
        transition={reduced ? { duration: 0 } : { duration: 0.14, ease: LIVE_LIST_EASE }}
        className={LIVE_LIST_ADD_BTN_CLASS}
      >
        {label}
      </motion.button>
    )}
  </AnimatePresence>
);

const LiveComposerInput = ({
  inputRef,
  props,
  safeIndex,
  hasPopover,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  props: LiveComposerProps;
  safeIndex: number;
  hasPopover: boolean;
}) => (
  <input
    ref={inputRef}
    type="text"
    value={props.draft}
    disabled={props.disabled}
    data-slot="live-list-input"
    aria-label={props.labels.inputAria}
    placeholder={props.labels.inputPlaceholder}
    onChange={(e) => props.onDraftChange(e.target.value)}
    onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
      if (hasPopover && props.groupQuery) applyComposerKey(e, props.groupQuery, safeIndex, props);
    }}
    className="min-w-0 flex-1 border-0 bg-transparent font-sans text-[13px] text-foreground placeholder:text-muted-foreground outline-none max-sm:text-[16px] disabled:cursor-not-allowed disabled:opacity-50"
  />
);

const LiveComposer = (props: LiveComposerProps) => {
  const { draft, groupQuery, activeMatchIndex, disabled, labels } = props;
  const reduced = Boolean(useReducedMotion());
  const inputRef = useRef<HTMLInputElement>(null);
  const safeIndex = getSafeIndex(activeMatchIndex, groupQuery?.matches.length ?? 0);
  const hasPopover = Boolean(groupQuery && groupQuery.matches.length > 0);

  return (
    <form
      data-slot="live-list-composer"
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        props.onSubmit();
      }}
      className="relative flex h-[46px] items-center gap-2.5 border-0 border-t border-solid border-border px-4"
    >
      <AnimatePresence>
        {hasPopover && groupQuery && (
          <GroupMatchPopover
            groupQuery={groupQuery}
            safeIndex={safeIndex}
            reduced={reduced}
            labels={labels}
            onPick={(id) => {
              props.onSelectGroup(id);
              inputRef.current?.focus();
            }}
          />
        )}
      </AnimatePresence>
      <Plus aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
      <LiveComposerInput
        inputRef={inputRef}
        props={props}
        safeIndex={safeIndex}
        hasPopover={hasPopover}
      />
      <LiveAddSubmitButton
        visible={draft.trim().length > 0}
        disabled={disabled}
        reduced={reduced}
        label={labels.addButton}
      />
    </form>
  );
};
interface UseLiveListControllerOptions {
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

const useLiveListController = (opts: UseLiveListControllerOptions) => {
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
const LiveAvatar = ({
  person,
  size,
  ringClassName,
}: {
  person: LivePerson;
  size: "sm" | "md";
  ringClassName?: string;
}) => (
  <span
    title={person.name}
    aria-hidden="true"
    style={buildAvatarStyle(person.hue)}
    className={cn(
      "inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold tracking-[-0.02em]",
      size === "md" ? "size-[22px] text-[9px]" : "size-5 text-[8px]",
      ringClassName,
    )}
  >
    {getPersonInitials(person)}
  </span>
);

const LiveAvatarStack = ({
  people,
  labels,
}: {
  people: readonly LivePerson[];
  labels: LiveListLabels;
}) => {
  const visible = people.slice(0, LIVE_LIST_DEFAULTS.maxVisibleAvatars);
  const overflow = Math.max(0, people.length - LIVE_LIST_DEFAULTS.maxVisibleAvatars);
  return (
    <ul
      aria-label={labels.participantsAria}
      className="m-0 flex shrink-0 list-none items-center -space-x-[3px] p-0"
    >
      {visible.map((person) => (
        <li key={person.id} className="inline-flex">
          <LiveAvatar person={person} size="md" ringClassName="ring-2 ring-muted" />
          <span className="sr-only">{person.name}</span>
        </li>
      ))}
      {overflow > 0 && (
        <li className="inline-flex">
          <span
            aria-hidden="true"
            className="inline-flex size-[22px] shrink-0 items-center justify-center rounded-full bg-accent text-[9.5px] font-medium text-foreground ring-2 ring-muted"
          >
            +{overflow}
          </span>
          <span className="sr-only">{labels.morePeopleAria(overflow)}</span>
        </li>
      )}
    </ul>
  );
};

const LiveHeader = ({
  title,
  finishedCount,
  totalCount,
  people,
  labels,
}: {
  title: string;
  finishedCount: number;
  totalCount: number;
  people: readonly LivePerson[];
  labels: LiveListLabels;
}) => (
  <div
    data-slot="live-list-header"
    className="flex h-[46px] items-center justify-between gap-2 pl-3 pr-2"
  >
    <div className="min-w-0 flex-1">
      <div className="truncate text-[13px] font-medium leading-tight text-foreground">{title}</div>
      <p
        data-slot="live-list-progress"
        aria-live="polite"
        className="mt-1 flex items-center gap-1.5 text-[12px] leading-none text-muted-foreground"
      >
        <LiveProgressPie done={finishedCount} total={totalCount} />
        <span className="inline-flex items-baseline">
          <LiveRollingText value={finishedCount} proportional />
          <span>{labels.progressSuffix(totalCount)}</span>
        </span>
      </p>
    </div>
    {people.length > 0 && <LiveAvatarStack people={people} labels={labels} />}
  </div>
);

const PillAvatarRow = ({ contributors }: { contributors: readonly LivePerson[] }) =>
  contributors.length === 0 ? null : (
    <span className="flex items-center -space-x-1">
      {contributors.map((person) => (
        <LiveAvatar
          key={person.id}
          person={person}
          size="sm"
          ringClassName="ring-[1.5px] ring-foreground"
        />
      ))}
    </span>
  );

const LiveNewPill = ({
  count,
  contributors,
  labels,
  onFlush,
}: {
  count: number;
  contributors: readonly LivePerson[];
  labels: LiveListLabels;
  onFlush: () => void;
}) => {
  const reduced = Boolean(useReducedMotion());
  const motionTransition = reduced ? { duration: 0 } : { duration: 0.18, ease: LIVE_LIST_EASE };
  return (
    <AnimatePresence>
      {count > 0 && (
        <div className="pointer-events-none absolute left-1/2 top-2 z-10 -translate-x-1/2">
          <motion.button
            key="new-pill"
            type="button"
            data-slot="live-list-new-pill"
            aria-label={labels.newPillAria(count)}
            onClick={onFlush}
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -5, scale: 0.96 }}
            transition={motionTransition}
            whileTap={reduced ? undefined : { scale: 0.96 }}
            className={cn("pointer-events-auto", LIVE_LIST_NEW_PILL_CLASS)}
          >
            <PillAvatarRow contributors={contributors} />
            <span className="inline-flex items-baseline gap-1">
              <LiveRollingText value={count} proportional />
              <span>{labels.newPillSuffix}</span>
            </span>
          </motion.button>
        </div>
      )}
    </AnimatePresence>
  );
};
interface UseReadingHoldOptions {
  itemsRef: RefObject<LiveItem[]>;
  idleHoldMs: number;
  timers: TimerRegistry;
  markFresh: (ids: readonly string[]) => void;
}

const useSnapState = ({
  itemsRef,
  timers,
  markFresh,
}: Pick<UseReadingHoldOptions, "itemsRef" | "timers" | "markFresh">) => {
  const [snapItems, setSnapItems] = useState<LiveItem[] | null>(null);
  const snapRef = useRef<LiveItem[] | null>(null);
  const { clearTimer } = timers;

  useEffect(() => {
    snapRef.current = snapItems;
  }, [snapItems]);

  const holdSnap = useCallback(() => {
    if (snapRef.current !== null) return;
    const snapshot = [...itemsRef.current];
    snapRef.current = snapshot;
    setSnapItems(snapshot);
  }, [itemsRef]);

  const flushSnap = useCallback(
    (highlightQueued: boolean) => {
      clearTimer("idle-hold");
      const prev = snapRef.current;
      if (!prev) return;
      snapRef.current = null;
      setSnapItems(null);
      if (!highlightQueued) return;
      const prevIds = new Set(prev.map((it) => it.id));
      const queuedIds = itemsRef.current
        .filter((it) => !prevIds.has(it.id) && !it.done)
        .map((it) => it.id);
      if (queuedIds.length > 0) markFresh(queuedIds);
    },
    [clearTimer, itemsRef, markFresh],
  );

  const patchSnap = useCallback((updater: (prev: LiveItem[]) => LiveItem[]) => {
    setSnapItems((prev) => {
      if (!prev) return null;
      const next = updater(prev);
      snapRef.current = next;
      return next;
    });
  }, []);

  return { snapItems, snapRef, holdSnap, flushSnap, patchSnap };
};

const usePointerHoldHandlers = (
  holdSnap: () => void,
  flushSnap: (highlightQueued: boolean) => void,
  idleHoldMs: number,
  timers: TimerRegistry,
  focusedInsideRef: RefObject<boolean>,
  hoveringRef: RefObject<boolean>,
) => {
  const handlePointerEnter = useCallback(
    (type: string) => {
      if (type !== "mouse") return;
      hoveringRef.current = true;
      holdSnap();
    },
    [holdSnap, hoveringRef],
  );
  const handlePointerLeave = useCallback(
    (type: string) => {
      if (type !== "mouse") return;
      hoveringRef.current = false;
      if (!focusedInsideRef.current) flushSnap(false);
    },
    [flushSnap, focusedInsideRef, hoveringRef],
  );
  const handlePointerDown = useCallback(
    (type: string) => {
      if (type === "mouse") return;
      holdSnap();
      timers.scheduleTimer("idle-hold", idleHoldMs, () => {
        if (!focusedInsideRef.current) flushSnap(false);
      });
    },
    [flushSnap, focusedInsideRef, holdSnap, idleHoldMs, timers],
  );
  return { handlePointerEnter, handlePointerLeave, handlePointerDown };
};

const useReadingHold = (opts: UseReadingHoldOptions) => {
  const snap = useSnapState(opts);
  const focusedInsideRef = useRef(false);
  const hoveringRef = useRef(false);
  const { holdSnap, flushSnap } = snap;
  const pointer = usePointerHoldHandlers(
    holdSnap,
    flushSnap,
    opts.idleHoldMs,
    opts.timers,
    focusedInsideRef,
    hoveringRef,
  );
  const handleFocusIn = useCallback(
    (interactive: boolean) => {
      focusedInsideRef.current = true;
      if (interactive) holdSnap();
    },
    [holdSnap],
  );
  const handleFocusOut = useCallback(
    (stillInside: boolean) => {
      if (stillInside) return;
      focusedInsideRef.current = false;
      if (!hoveringRef.current) flushSnap(false);
    },
    [flushSnap],
  );

  return { ...snap, ...pointer, handleFocusIn, handleFocusOut };
};
const DEFAULT_LABELS: LiveListLabels = {
  progressSuffix: (total) => ` / ${total} 已完成`,
  doneGroup: "已完成",
  emptyGroup: "已全部完成",
  emptyList: "暂无协作条目",
  justNow: (firstName) => `${firstName} · 刚刚`,
  newPillSuffix: "条新动态",
  newPillAria: (count) => `查看 ${count} 条新动态`,
  inputPlaceholder: "添加条目，输入 # 选择分组",
  inputAria: "添加新协作条目",
  addButton: "添加",
  groupsPopoverAria: "选择条目分组",
  tabHint: "Tab",
  toggleItemAria: (title, done) => `${done ? "取消完成" : "标记完成"}：${title}`,
  participantsAria: "协作成员",
  morePeopleAria: (count) => `另有 ${count} 位成员`,
  loadingLabel: "正在同步协作清单",
};

const resolveLiveListLabels = (overrides?: Partial<LiveListLabels>): LiveListLabels => ({
  ...DEFAULT_LABELS,
  ...overrides,
});

function pick<T>(direct: T | undefined, nested: T | undefined, fallback: T): T {
  if (direct !== undefined) return direct;
  return nested !== undefined ? nested : fallback;
}

const resolveLiveListData = (props: LiveListProps): ResolvedLiveListData => {
  const src = props.data;
  return {
    title: pick(props.title, src?.title, ""),
    people: pick(props.people, src?.people, []),
    groups: pick(props.groups, src?.groups, []),
    controlledItems: props.items !== undefined ? props.items : src?.items,
    me: pick(props.me, src?.me, ""),
  };
};

const CJK_RE = /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/;

const getPersonInitials = (person: LivePerson): string => {
  if (person.initials?.trim()) return person.initials.trim().slice(0, 2);
  const trimmed = person.name.trim();
  if (!trimmed) return "?";
  if (CJK_RE.test(trimmed)) return trimmed.slice(0, 1);
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0]?.[0] ?? ""}${words[1]?.[0] ?? ""}`.toUpperCase();
  }
  return trimmed.slice(0, 1).toUpperCase();
};

const getFirstName = (name: string): string => {
  const trimmed = name.trim();
  if (!trimmed) return "";
  if (CJK_RE.test(trimmed)) return trimmed;
  return trimmed.split(/\s+/)[0] ?? trimmed;
};

const clampHue = (hue: number): number => {
  if (!Number.isFinite(hue)) return 240;
  return ((Math.round(hue) % 360) + 360) % 360;
};

const buildAvatarStyle = (hue: number): CSSProperties => {
  const h = clampHue(hue);
  return {
    backgroundColor: `light-dark(oklch(0.92 0.055 ${h}), oklch(0.35 0.065 ${h}))`,
    color: `light-dark(oklch(0.28 0.06 ${h}), oklch(0.93 0.04 ${h}))`,
  };
};

const buildGroupDotStyle = (hue: number): CSSProperties => ({
  backgroundColor: `oklch(0.68 0.14 ${clampHue(hue)})`,
});

const buildFreshTintStyle = (hue: number): CSSProperties => {
  const h = clampHue(hue);
  return {
    backgroundColor: `light-dark(oklch(0.965 0.032 ${h}), oklch(0.29 0.04 ${h}))`,
    boxShadow: `inset 0 0 0 1px light-dark(oklch(0.89 0.055 ${h}), oklch(0.42 0.055 ${h}))`,
  };
};

const buildFreshFadeStyle = (hue: number): CSSProperties => {
  const h = clampHue(hue);
  const tint = `light-dark(oklch(0.965 0.032 ${h}), oklch(0.29 0.04 ${h}))`;
  return {
    backgroundImage: `linear-gradient(to right, transparent, ${tint} 18px)`,
  };
};

const parseDraftGroupQuery = (
  draft: string,
  groups: readonly LiveGroup[],
): DraftGroupQuery | null => {
  if (!draft || groups.length === 0) return null;
  const bounded = draft.slice(0, 256);
  const hashIndex = bounded.lastIndexOf("#");
  if (hashIndex < 0) return null;
  if (hashIndex > 0 && !/\s/.test(bounded[hashIndex - 1] ?? "")) return null;
  const afterHash = bounded.slice(hashIndex + 1);
  if (/\s/.test(afterHash)) return null;
  const lower = afterHash.toLowerCase();
  const matches = groups.filter(
    (g) => g.id.toLowerCase().startsWith(lower) || g.label.toLowerCase().startsWith(lower),
  );
  if (matches.length === 0) return null;
  return { tokenStart: hashIndex, query: afterHash, matches };
};

const completeGroupTag = (draft: string, tokenStart: number, groupId: string): string =>
  `${draft.slice(0, tokenStart)}#${groupId} `;

const extractGroupAndTitle = (
  draft: string,
  groups: readonly LiveGroup[],
): { title: string; groupId: string } | null => {
  const trimmed = draft.trim();
  if (!trimmed) return null;
  let matchedGroupId = groups[0]?.id ?? "";
  const cleanedParts: string[] = [];
  for (const part of trimmed.split(/\s+/)) {
    if (part.startsWith("#") && part.length > 1) {
      const token = part.slice(1).toLowerCase();
      const found = groups.find(
        (g) => g.id.toLowerCase() === token || g.label.toLowerCase() === token,
      );
      if (found) {
        matchedGroupId = found.id;
        continue;
      }
    }
    cleanedParts.push(part);
  }
  const title = cleanedParts.join(" ").trim();
  if (!title) return null;
  return { title, groupId: matchedGroupId };
};

interface VisibleListBuckets {
  byGroup: Map<string, LiveItem[]>;
  doneItems: LiveItem[];
  queuedItems: LiveItem[];
  finishedCount: number;
  totalCount: number;
}

const shouldShowInDone = (
  item: LiveItem,
  settlingIds: ReadonlySet<string>,
  snapDoneIds: ReadonlySet<string> | null,
): boolean => {
  if (!item.done || settlingIds.has(item.id)) return false;
  if (!snapDoneIds) return true;
  return snapDoneIds.has(item.id);
};

const countDoneItems = (items: readonly LiveItem[]): number => {
  let count = 0;
  for (const item of items) {
    if (item.done) count += 1;
  }
  return count;
};

const resolveSnapOverlay = (
  liveItems: readonly LiveItem[],
  snapItems: readonly LiveItem[] | null,
) => {
  if (!snapItems) {
    return { displayItems: liveItems, queuedItems: [] as LiveItem[], snapDoneIds: null };
  }
  const liveById = new Map(liveItems.map((it) => [it.id, it]));
  const snapIds = new Set(snapItems.map((it) => it.id));
  const snapDoneIds = new Set(snapItems.filter((it) => it.done).map((it) => it.id));
  const displayItems = snapItems.map((snap) => liveById.get(snap.id) ?? snap);
  const queuedItems = liveItems.filter((it) => !snapIds.has(it.id) && !it.done);
  return { displayItems, queuedItems, snapDoneIds };
};

const computeVisibleBuckets = (
  liveItems: readonly LiveItem[],
  snapItems: readonly LiveItem[] | null,
  groups: readonly LiveGroup[],
  settlingIds: ReadonlySet<string>,
): VisibleListBuckets => {
  const { displayItems, queuedItems, snapDoneIds } = resolveSnapOverlay(liveItems, snapItems);
  const byGroup = new Map<string, LiveItem[]>(groups.map((g) => [g.id, []]));
  const doneItems: LiveItem[] = [];
  const fallbackGroupId = groups[0]?.id ?? "";

  for (const item of displayItems) {
    if (shouldShowInDone(item, settlingIds, snapDoneIds)) {
      doneItems.push(item);
    } else {
      const bucket = byGroup.get(item.group) ?? byGroup.get(fallbackGroupId);
      bucket?.push(item);
    }
  }

  return {
    byGroup,
    doneItems,
    queuedItems,
    finishedCount: countDoneItems(liveItems),
    totalCount: liveItems.length,
  };
};

const collectPillContributors = (
  queuedItems: readonly LiveItem[],
  peopleById: ReadonlyMap<string, LivePerson>,
  limit: number,
): LivePerson[] => {
  const seen = new Set<string>();
  const list: LivePerson[] = [];
  for (const item of queuedItems) {
    if (seen.has(item.by)) continue;
    seen.add(item.by);
    const person = peopleById.get(item.by);
    if (person) list.push(person);
    if (list.length >= limit) break;
  }
  return list;
};
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

const DIGIT_WIDTH_EM: Record<number, number> = {
  0: 0.64,
  1: 0.46,
  2: 0.6,
  3: 0.61,
  4: 0.63,
  5: 0.6,
  6: 0.62,
  7: 0.56,
  8: 0.62,
  9: 0.62,
};

interface RollingDigitProps {
  digit: number;
  proportional: boolean;
  reduced: boolean;
}

const RollingDigit = ({ digit, proportional, reduced }: RollingDigitProps) => {
  const width = proportional ? `${DIGIT_WIDTH_EM[digit] ?? 0.62}em` : "1ch";
  const transition = reduced ? { duration: 0 } : LIVE_LIST_DIGIT_SPRING;
  return (
    <motion.span
      aria-hidden="true"
      className="relative inline-block h-[1.25em] overflow-hidden align-top"
      animate={{ width }}
      initial={false}
      transition={transition}
    >
      <motion.span
        className="flex flex-col items-center leading-[1.25em]"
        animate={{ y: `${-digit * 10}%` }}
        initial={false}
        transition={transition}
      >
        {DIGITS.map((d) => (
          <span key={d} className="block h-[1.25em] leading-[1.25em]">
            {d}
          </span>
        ))}
      </motion.span>
    </motion.span>
  );
};

interface LiveRollingTextProps {
  value: number | string;
  proportional?: boolean;
  className?: string;
}

export const LiveRollingText = ({
  value,
  proportional = false,
  className,
}: LiveRollingTextProps) => {
  const reduced = Boolean(useReducedMotion());
  const chars = String(value).split("");
  return (
    <span className={className}>
      <span className="sr-only">{value}</span>
      <span
        aria-hidden="true"
        className={
          proportional ? "inline-flex items-baseline" : "inline-flex items-baseline tabular-nums"
        }
      >
        {chars.map((char, idx) => {
          const digit = Number(char);
          if (char >= "0" && char <= "9" && Number.isInteger(digit)) {
            return (
              <RollingDigit
                key={`d-${chars.length - idx}`}
                digit={digit}
                proportional={proportional}
                reduced={reduced}
              />
            );
          }
          return (
            <span key={`c-${idx}`} className="inline-block leading-[1.25em]">
              {char}
            </span>
          );
        })}
      </span>
    </span>
  );
};

interface LiveProgressPieProps {
  done: number;
  total: number;
}

const PIE_RADIUS = 2.25;
const PIE_CIRCUMFERENCE = 2 * Math.PI * PIE_RADIUS;

export const LiveProgressPie = ({ done, total }: LiveProgressPieProps) => {
  const reduced = Boolean(useReducedMotion());
  const ratio = total > 0 ? Math.min(1, Math.max(0, done / total)) : 0;
  const dashOffset = PIE_CIRCUMFERENCE * (1 - ratio);

  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      aria-hidden="true"
      className="shrink-0 -rotate-90 text-muted-foreground"
    >
      <circle
        cx="6"
        cy="6"
        r="5.25"
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.35}
        strokeWidth={1.5}
      />
      <motion.circle
        cx="6"
        cy="6"
        r={PIE_RADIUS}
        fill="none"
        stroke="currentColor"
        strokeWidth={4.5}
        strokeDasharray={PIE_CIRCUMFERENCE}
        initial={false}
        animate={{ strokeDashoffset: dashOffset }}
        transition={reduced ? { duration: 0 } : LIVE_LIST_PIE_SPRING}
      />
    </svg>
  );
};
interface LiveGroupHeaderProps {
  groupId: string;
  label: string;
  hue?: number;
  count: number;
  open: boolean;
  quiet?: boolean;
  panelId: string;
  onToggle: () => void;
}

const LiveGroupHeader = (p: LiveGroupHeaderProps) => {
  const reduced = Boolean(useReducedMotion());
  const chevronTransition = reduced ? { duration: 0 } : LIVE_LIST_GROW_TRANSITION;
  return (
    <button
      type="button"
      data-slot="live-list-group-toggle"
      data-group={p.groupId}
      aria-expanded={p.open}
      aria-controls={p.panelId}
      onClick={p.onToggle}
      className={LIVE_LIST_GROUP_BTN_CLASS}
    >
      {p.hue !== undefined && (
        <span
          aria-hidden="true"
          className="size-2 shrink-0 rounded-[2.5px]"
          style={buildGroupDotStyle(p.hue)}
        />
      )}
      <span
        className={cn(
          "truncate text-[12px] font-medium leading-none",
          p.quiet ? "text-muted-foreground" : "text-foreground/85",
        )}
      >
        {p.label}
      </span>
      <LiveRollingText value={p.count} className="text-[12px] leading-none text-muted-foreground" />
      <motion.span
        aria-hidden="true"
        animate={{ rotate: p.open ? 0 : -90 }}
        initial={false}
        transition={chevronTransition}
        className="ml-auto inline-flex items-center text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
      >
        <ChevronDown className="size-3" />
      </motion.span>
    </button>
  );
};

const LiveGrowRow = ({ children }: { children: ReactNode }) => {
  const reduced = Boolean(useReducedMotion());
  const transition = reduced ? { duration: 0 } : LIVE_LIST_GROW_TRANSITION;
  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
      animate={{ height: LIVE_LIST_DEFAULTS.rowHeight, opacity: 1 }}
      exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
      transition={transition}
      className="overflow-hidden"
    >
      {children}
    </motion.div>
  );
};

const LiveFoldPanel = ({
  id,
  groupId,
  open,
  children,
}: {
  id: string;
  groupId: string;
  open: boolean;
  children: ReactNode;
}) => {
  const reduced = Boolean(useReducedMotion());
  return (
    <motion.div
      id={id}
      data-slot="live-list-group-panel"
      data-group={groupId}
      aria-hidden={!open}
      inert={!open || undefined}
      initial={false}
      animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
      transition={reduced ? { duration: 0 } : LIVE_LIST_GROW_TRANSITION}
      className="overflow-hidden"
    >
      {children}
    </motion.div>
  );
};

const LiveCheckbox = ({
  checked,
  disabled,
  ariaLabel,
  reduced,
  onToggle,
}: {
  checked: boolean;
  disabled: boolean;
  ariaLabel: string;
  reduced: boolean;
  onToggle: () => void;
}) => (
  <label className="relative z-[1] -m-1.5 inline-flex shrink-0 cursor-pointer items-center justify-center p-1.5 has-[:disabled]:cursor-default">
    <input
      type="checkbox"
      checked={checked}
      disabled={disabled}
      aria-label={ariaLabel}
      onChange={onToggle}
      className="peer absolute inset-0 m-0 size-full cursor-pointer opacity-0 disabled:cursor-default"
    />
    <span
      className={cn(
        "inline-flex size-[17px] items-center justify-center rounded-[5px] transition-colors duration-(--ui-duration-fast) peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-disabled:opacity-60",
        checked
          ? "bg-foreground text-card"
          : "border-[1.5px] border-solid border-input bg-card hover:border-foreground/55",
      )}
    >
      <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true">
        <motion.path
          d="M2.2 5.7L4.5 8L8.8 3.2"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
          transition={reduced ? { duration: 0 } : LIVE_LIST_CHECK_TRANSITION}
        />
      </svg>
    </span>
  </label>
);

interface LiveFreshOverlayProps {
  fresh: boolean;
  hue: number;
  firstName: string;
  reduced: boolean;
  justNow: (name: string) => string;
}

const LiveFreshOverlay = ({ fresh, hue, firstName, reduced, justNow }: LiveFreshOverlayProps) => {
  const fade = reduced ? { duration: 0 } : { duration: 0.2, ease: LIVE_LIST_EASE };
  const tintExit = reduced ? { duration: 0 } : { duration: 0.6, ease: LIVE_LIST_EASE };
  return (
    <>
      <AnimatePresence>
        {fresh && (
          <motion.span
            key="fresh-tint"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: tintExit }}
            transition={fade}
            style={buildFreshTintStyle(hue)}
            className="pointer-events-none absolute inset-0 rounded-[9px]"
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {fresh && firstName && (
          <motion.span
            key="fresh-badge"
            data-slot="live-list-fresh-badge"
            initial={reduced ? { opacity: 1 } : { opacity: 0, x: 4 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: 4 }}
            transition={fade}
            style={buildFreshFadeStyle(hue)}
            className="pointer-events-none absolute right-[38px] top-1/2 z-[2] hidden -translate-y-1/2 pl-5 pr-1 text-[11.5px] leading-none text-muted-foreground min-[360px]:inline"
          >
            {justNow(firstName)}
          </motion.span>
        )}
      </AnimatePresence>
    </>
  );
};

const LiveRowTitle = ({
  title,
  checked,
  reduced,
}: {
  title: string;
  checked: boolean;
  reduced: boolean;
}) => (
  <span className="relative z-[1] min-w-0 flex-1 overflow-hidden">
    <span
      className={cn(
        "relative inline-block max-w-full truncate align-middle text-[13px] leading-snug transition-colors duration-(--ui-duration-normal)",
        checked ? "text-muted-foreground" : "text-foreground",
      )}
    >
      {title}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ scaleX: checked ? 1 : 0 }}
        transition={reduced ? { duration: 0 } : LIVE_LIST_STRIKE_TRANSITION}
        className="pointer-events-none absolute inset-x-0 top-1/2 h-px origin-left bg-muted-foreground"
      />
    </span>
  </span>
);

interface LiveRowProps {
  item: LiveItem;
  person: LivePerson | undefined;
  fresh: boolean;
  disabled: boolean;
  readOnly: boolean;
  labels: LiveListLabels;
  onToggle: () => void;
}

const LiveRow = (p: LiveRowProps) => {
  const reduced = Boolean(useReducedMotion());
  const checked = Boolean(p.item.done);
  const hue = p.person?.hue ?? 240;
  const firstName = p.person ? getFirstName(p.person.name) : "";

  return (
    <div data-slot="live-list-row" data-item-id={p.item.id} className={LIVE_LIST_ROW_CLASS}>
      <LiveFreshOverlay
        fresh={p.fresh}
        hue={hue}
        firstName={firstName}
        reduced={reduced}
        justNow={p.labels.justNow}
      />
      <LiveCheckbox
        checked={checked}
        disabled={p.disabled || p.readOnly}
        ariaLabel={p.labels.toggleItemAria(p.item.title, checked)}
        reduced={reduced}
        onToggle={p.onToggle}
      />
      <LiveRowTitle title={p.item.title} checked={checked} reduced={reduced} />
      {p.person && (
        <span className="relative z-[1] shrink-0">
          <LiveAvatar person={p.person} size="sm" />
        </span>
      )}
    </div>
  );
};
interface RowRenderCtx {
  peopleById: ReadonlyMap<string, LivePerson>;
  freshIds: ReadonlySet<string>;
  disabled: boolean;
  readOnly: boolean;
  labels: LiveListLabels;
  onToggleItem: (id: string) => void;
}

const GroupItemRows = ({ items, ctx }: { items: readonly LiveItem[]; ctx: RowRenderCtx }) => (
  <AnimatePresence initial={false}>
    {items.length === 0 ? (
      <LiveGrowRow key="__empty">
        <div className="flex h-9 items-center px-2.5 text-[12.5px] text-muted-foreground">
          {ctx.labels.emptyGroup}
        </div>
      </LiveGrowRow>
    ) : (
      items.map((item) => (
        <LiveGrowRow key={item.id}>
          <LiveRow
            item={item}
            person={ctx.peopleById.get(item.by)}
            fresh={ctx.freshIds.has(item.id)}
            disabled={ctx.disabled}
            readOnly={ctx.readOnly}
            labels={ctx.labels}
            onToggle={() => ctx.onToggleItem(item.id)}
          />
        </LiveGrowRow>
      ))
    )}
  </AnimatePresence>
);

const LiveGroupSection = ({
  group,
  items,
  open,
  panelId,
  ctx,
  onToggleGroup,
}: {
  group: LiveGroup;
  items: readonly LiveItem[];
  open: boolean;
  panelId: string;
  ctx: RowRenderCtx;
  onToggleGroup: () => void;
}) => (
  <div data-slot="live-list-group" data-group={group.id} className="py-0.5">
    <LiveGroupHeader
      groupId={group.id}
      label={group.label}
      hue={group.hue}
      count={items.length}
      open={open}
      panelId={panelId}
      onToggle={onToggleGroup}
    />
    <LiveFoldPanel id={panelId} groupId={group.id} open={open}>
      <GroupItemRows items={items} ctx={ctx} />
    </LiveFoldPanel>
  </div>
);

const LiveDoneSection = ({
  items,
  open,
  panelId,
  ctx,
  onToggleGroup,
}: {
  items: readonly LiveItem[];
  open: boolean;
  panelId: string;
  ctx: RowRenderCtx;
  onToggleGroup: () => void;
}) => (
  <div
    data-slot="live-list-done-section"
    className="mt-1 border-0 border-t border-solid border-border pt-1"
  >
    <LiveGroupHeader
      groupId={LIVE_LIST_DONE_GROUP_ID}
      label={ctx.labels.doneGroup}
      count={items.length}
      open={open}
      quiet
      panelId={panelId}
      onToggle={onToggleGroup}
    />
    <LiveFoldPanel id={panelId} groupId={LIVE_LIST_DONE_GROUP_ID} open={open}>
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <LiveGrowRow key={item.id}>
            <LiveRow
              item={item}
              person={ctx.peopleById.get(item.by)}
              fresh={false}
              disabled={ctx.disabled}
              readOnly={ctx.readOnly}
              labels={ctx.labels}
              onToggle={() => ctx.onToggleItem(item.id)}
            />
          </LiveGrowRow>
        ))}
      </AnimatePresence>
    </LiveFoldPanel>
  </div>
);

const LiveLoadingBody = ({ height, label }: { height: number; label: string }) => (
  <output
    data-slot="live-list-loading"
    aria-label={label}
    style={{ height }}
    className="flex flex-col gap-3 px-4 py-4"
  >
    {[0, 1, 2, 3].map((idx) => (
      <div key={idx} className="flex items-center gap-2.5">
        <span className="size-4 shrink-0 animate-pulse rounded-[5px] bg-muted" />
        <span className="h-3.5 flex-1 animate-pulse rounded-md bg-muted" />
        <span className="size-5 shrink-0 animate-pulse rounded-full bg-muted" />
      </div>
    ))}
  </output>
);

interface LiveListScrollBodyProps {
  baseId: string;
  height: number;
  groups: readonly LiveGroup[];
  buckets: VisibleListBuckets;
  shut: Record<string, boolean>;
  ctx: RowRenderCtx;
  onToggleGroup: (groupId: string) => void;
}

const LiveListScrollBody = (p: LiveListScrollBodyProps) => {
  const isEmpty = p.groups.length === 0 && p.buckets.doneItems.length === 0;
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      data-slot="live-list-body"
      style={{ height: p.height }}
      className={LIVE_LIST_SCROLL_CLASS}
    >
      {isEmpty ? (
        <div className="flex h-full items-center justify-center px-4 text-[12.5px] text-muted-foreground">
          {p.ctx.labels.emptyList}
        </div>
      ) : (
        <>
          {p.groups.map((group) => (
            <LiveGroupSection
              key={group.id}
              group={group}
              items={p.buckets.byGroup.get(group.id) ?? []}
              open={!p.shut[group.id]}
              panelId={`${p.baseId}-panel-${group.id}`}
              ctx={p.ctx}
              onToggleGroup={() => p.onToggleGroup(group.id)}
            />
          ))}
          {p.buckets.doneItems.length > 0 && (
            <LiveDoneSection
              items={p.buckets.doneItems}
              open={!p.shut[LIVE_LIST_DONE_GROUP_ID]}
              panelId={`${p.baseId}-panel-done`}
              ctx={p.ctx}
              onToggleGroup={() => p.onToggleGroup(LIVE_LIST_DONE_GROUP_ID)}
            />
          )}
        </>
      )}
    </div>
  );
};
interface TimerRegistry {
  clearTimer: (key: string) => void;
  scheduleTimer: (key: string, delayMs: number, fn: () => void) => void;
}

const useTimerRegistry = (): TimerRegistry => {
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const clearTimer = useCallback((key: string) => {
    const existing = timersRef.current.get(key);
    if (existing !== undefined) {
      clearTimeout(existing);
      timersRef.current.delete(key);
    }
  }, []);

  const scheduleTimer = useCallback(
    (key: string, delayMs: number, fn: () => void) => {
      clearTimer(key);
      const id = setTimeout(() => {
        timersRef.current.delete(key);
        fn();
      }, delayMs);
      timersRef.current.set(key, id);
    },
    [clearTimer],
  );

  useEffect(
    () => () => {
      for (const id of timersRef.current.values()) clearTimeout(id);
      timersRef.current.clear();
    },
    [],
  );

  return { clearTimer, scheduleTimer };
};

const removeFromSet = (prev: Set<string>, id: string): Set<string> => {
  if (!prev.has(id)) return prev;
  const next = new Set(prev);
  next.delete(id);
  return next;
};

const useFreshTracker = (freshMs: number, timers: TimerRegistry) => {
  const [freshIds, setFreshIds] = useState<Set<string>>(() => new Set());
  const { scheduleTimer } = timers;

  const markFresh = useCallback(
    (ids: readonly string[]) => {
      if (ids.length === 0 || freshMs <= 0) return;
      setFreshIds((prev) => {
        const next = new Set(prev);
        for (const id of ids) next.add(id);
        return next;
      });
      for (const id of ids) {
        scheduleTimer(`fresh:${id}`, freshMs, () => {
          setFreshIds((prev) => removeFromSet(prev, id));
        });
      }
    },
    [freshMs, scheduleTimer],
  );

  return { freshIds, markFresh };
};

const useSettlingTracker = (settleMs: number, timers: TimerRegistry) => {
  const [settlingIds, setSettlingIds] = useState<Set<string>>(() => new Set());
  const { clearTimer, scheduleTimer } = timers;

  const beginSettle = useCallback(
    (id: string) => {
      clearTimer(`settle:${id}`);
      if (settleMs <= 0) return;
      setSettlingIds((prev) => new Set(prev).add(id));
      scheduleTimer(`settle:${id}`, settleMs, () => {
        setSettlingIds((prev) => removeFromSet(prev, id));
      });
    },
    [clearTimer, scheduleTimer, settleMs],
  );

  const cancelSettle = useCallback(
    (id: string) => {
      clearTimer(`settle:${id}`);
      setSettlingIds((prev) => removeFromSet(prev, id));
    },
    [clearTimer],
  );

  return { settlingIds, beginSettle, cancelSettle };
};
const stripLiveListProps = (props: Omit<LiveListProps, "ref">) => {
  const {
    data: _data,
    title: _title,
    people: _people,
    groups: _groups,
    items: _items,
    defaultItems: _defaultItems,
    me: _me,
    height: _height,
    settleMs: _settleMs,
    freshMs: _freshMs,
    idleHoldMs: _idleHoldMs,
    defaultDoneCollapsed: _defaultDoneCollapsed,
    onItemsChange: _onItemsChange,
    onToggleItem: _onToggleItem,
    onAddItem: _onAddItem,
    disabled: _disabled,
    readOnly: _readOnly,
    loading: _loading,
    error: _error,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
};

const resolveRuntimeOptions = (inputProps: Omit<LiveListProps, "ref">) => ({
  height: inputProps.height ?? LIVE_LIST_DEFAULTS.height,
  settleMs: inputProps.settleMs ?? LIVE_LIST_DEFAULTS.settleMs,
  freshMs: inputProps.freshMs ?? LIVE_LIST_DEFAULTS.freshMs,
  idleHoldMs: inputProps.idleHoldMs ?? LIVE_LIST_DEFAULTS.idleHoldMs,
  defaultDoneCollapsed: inputProps.defaultDoneCollapsed ?? true,
  disabled: Boolean(inputProps.disabled),
  readOnly: Boolean(inputProps.readOnly),
  loading: Boolean(inputProps.loading),
});

const LiveErrorBanner = ({ error }: { error: ReactNode }) =>
  error ? (
    <div
      role="alert"
      data-slot="live-list-error"
      className="border-0 border-b border-solid border-destructive/25 bg-destructive/10 px-3.5 py-2 text-[12px] text-destructive"
    >
      {error}
    </div>
  ) : null;

const LiveSurfaceFrame = ({
  ctrl,
  children,
}: {
  ctrl: ReturnType<typeof useLiveListController>;
  children: ReactNode;
}) => {
  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    ctrl.handleFocusIn(target.tagName === "INPUT" || target.matches(":focus-visible"));
  };
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null;
    ctrl.handleFocusOut(Boolean(next && event.currentTarget.contains(next)));
  };
  const onEnter = (event: PointerEvent<HTMLDivElement>) =>
    ctrl.handlePointerEnter(event.pointerType);
  const onLeave = (event: PointerEvent<HTMLDivElement>) =>
    ctrl.handlePointerLeave(event.pointerType);
  const onDown = (event: PointerEvent<HTMLDivElement>) => ctrl.handlePointerDown(event.pointerType);

  return (
    <div
      data-slot="live-list-surface"
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onPointerDown={onDown}
      onFocus={onFocus}
      onBlur={onBlur}
      className={LIVE_LIST_SURFACE_CLASS}
    >
      {children}
    </div>
  );
};

interface LiveCardContentProps {
  baseId: string;
  error: ReactNode;
  opt: ReturnType<typeof resolveRuntimeOptions>;
  groups: ReturnType<typeof resolveLiveListData>["groups"];
  labels: ReturnType<typeof resolveLiveListLabels>;
  ctrl: ReturnType<typeof useLiveListController>;
  rowCtx: RowRenderCtx;
}

const LiveCardContent = ({
  baseId,
  error,
  opt,
  groups,
  labels,
  ctrl,
  rowCtx,
}: LiveCardContentProps) => (
  <LiveSurfaceFrame ctrl={ctrl}>
    <LiveErrorBanner error={error} />
    <LiveNewPill
      count={ctrl.buckets.queuedItems.length}
      contributors={ctrl.pillContributors}
      labels={labels}
      onFlush={() => ctrl.flushSnap(true)}
    />
    {opt.loading ? (
      <LiveLoadingBody height={opt.height} label={labels.loadingLabel} />
    ) : (
      <LiveListScrollBody
        baseId={baseId}
        height={opt.height}
        groups={groups}
        buckets={ctrl.buckets}
        shut={ctrl.shut}
        ctx={rowCtx}
        onToggleGroup={ctrl.toggleGroup}
      />
    )}
    {!opt.readOnly && (
      <LiveComposer
        draft={ctrl.draft}
        groupQuery={ctrl.groupQuery}
        activeMatchIndex={ctrl.activeMatchIndex}
        disabled={opt.disabled || opt.loading}
        labels={labels}
        onDraftChange={ctrl.handleDraftChange}
        onActiveMatchChange={ctrl.setActiveMatchIndex}
        onSelectGroup={ctrl.selectGroupMatch}
        onDismissPopover={ctrl.dismissPopover}
        onSubmit={ctrl.submitDraft}
      />
    )}
  </LiveSurfaceFrame>
);

const buildRowCtx = (
  ctrl: ReturnType<typeof useLiveListController>,
  opt: ReturnType<typeof resolveRuntimeOptions>,
  labels: ReturnType<typeof resolveLiveListLabels>,
): RowRenderCtx => ({
  peopleById: ctrl.peopleById,
  freshIds: ctrl.freshIds,
  disabled: opt.disabled,
  readOnly: opt.readOnly,
  labels,
  onToggleItem: ctrl.toggleItem,
});

export const LiveList = ({ ref, ...inputProps }: LiveListProps) => {
  const baseId = useId();
  const resolved = resolveLiveListData(inputProps);
  const labels = resolveLiveListLabels(inputProps.labels);
  const opt = resolveRuntimeOptions(inputProps);
  const ctrl = useLiveListController({
    ...opt,
    ...resolved,
    defaultItems: inputProps.defaultItems ?? [],
    onItemsChange: inputProps.onItemsChange,
    onToggleItem: inputProps.onToggleItem,
    onAddItem: inputProps.onAddItem,
  });

  return (
    <MotionConfig reducedMotion="user">
      <div
        {...stripLiveListProps(inputProps)}
        ref={ref}
        data-slot="live-list"
        data-disabled={opt.disabled ? "true" : undefined}
        data-readonly={opt.readOnly ? "true" : undefined}
        className={cn(LIVE_LIST_TRAY_CLASS, inputProps.className)}
      >
        <LiveHeader
          title={resolved.title}
          finishedCount={ctrl.buckets.finishedCount}
          totalCount={ctrl.buckets.totalCount}
          people={resolved.people}
          labels={labels}
        />
        <LiveCardContent
          baseId={baseId}
          error={inputProps.error}
          opt={opt}
          groups={resolved.groups}
          labels={labels}
          ctrl={ctrl}
          rowCtx={buildRowCtx(ctrl, opt, labels)}
        />
      </div>
    </MotionConfig>
  );
};
