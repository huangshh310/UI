/**
 * FanoutGrid 的状态钩子：选中/固定、键盘导航、进度播报与详情定位。
 */
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";
import {
  fanoutColumns,
  fanoutNextIndex,
  fanoutProgressStep,
  fanoutTipPlacement,
  type FanoutTipPlacement,
} from "./fan-out-grid.model.js";
import type { FanoutGridLabels, FanoutTask } from "./fan-out-grid.types.js";

const FANOUT_ACTIVATION_KEYS: readonly string[] = ["Enter", " ", "Spacebar"];

export interface FanoutGridSelection {
  activeIndex: number | null;
  activeTask: FanoutTask | undefined;
  pinned: boolean;
  setActiveIndex: (index: number | null) => void;
  setPinned: (value: boolean) => void;
  onHover: (index: number) => void;
  onLeave: (index: number) => void;
  onClickCell: (index: number) => void;
}

export interface FanoutGridKeyboard {
  handleGridKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  handleRootKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  handleGridBlur: (event: FocusEvent<HTMLDivElement>) => void;
}

export interface FanoutSelectionOptions {
  tasks: readonly FanoutTask[];
  selectedTaskId?: string | null;
  defaultSelectedTaskId?: string | null;
  onSelect?: (task: FanoutTask | null) => void;
  gridRef: RefObject<HTMLDivElement | null>;
}

function resolveActiveTask(
  tasks: readonly FanoutTask[],
  pinnedId: string | null,
  hoverId: string | null,
) {
  const effectiveId = pinnedId ?? hoverId;
  const found = effectiveId === null ? -1 : tasks.findIndex((task) => task.id === effectiveId);
  const activeIndex = found >= 0 ? found : null;
  const activeTask = found >= 0 ? tasks[found] : undefined;
  return { activeIndex, activeTask, isPinned: pinnedId !== null && activeTask !== undefined };
}

export function useFanoutSelection({
  tasks,
  selectedTaskId,
  defaultSelectedTaskId = null,
  onSelect,
  gridRef,
}: FanoutSelectionOptions): FanoutGridSelection {
  const [hoverId, setHoverId] = useState<string | null>(defaultSelectedTaskId);
  const [innerPinned, setInnerPinned] = useState(defaultSelectedTaskId !== null);
  const controlled = selectedTaskId !== undefined;
  const pinnedId = controlled ? selectedTaskId : innerPinned ? hoverId : null;
  const { activeIndex, activeTask, isPinned } = resolveActiveTask(tasks, pinnedId, hoverId);

  const setActiveIndex = (index: number | null) =>
    setHoverId(index === null ? null : (tasks[index]?.id ?? null));
  const setPinned = (value: boolean) => {
    if (!controlled) setInnerPinned(value);
  };
  const onHover = (index: number) => {
    if (!isPinned && tasks[index]) setHoverId(tasks[index].id);
  };
  const onLeave = (index: number) => {
    if (!isPinned && activeIndex === index) setHoverId(null);
  };
  const onClickCell = (index: number) => {
    gridRef.current?.focus({ preventScroll: true });
    const task = tasks[index];
    if (!task) return;
    const unpin = isPinned && activeIndex === index;
    setHoverId(unpin ? null : task.id);
    setPinned(!unpin);
    onSelect?.(unpin ? null : task);
  };
  return {
    activeIndex,
    activeTask,
    pinned: isPinned,
    setActiveIndex,
    setPinned,
    onHover,
    onLeave,
    onClickCell,
  };
}

export function useFanoutKeyboard(
  tasks: readonly FanoutTask[],
  selection: FanoutGridSelection,
  onSelect: ((task: FanoutTask | null) => void) | undefined,
  gridRef: RefObject<HTMLDivElement | null>,
): FanoutGridKeyboard {
  const { activeIndex, activeTask, pinned, setActiveIndex, setPinned } = selection;
  const handleGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const { key } = event;
    if (FANOUT_ACTIVATION_KEYS.includes(key)) {
      if (!activeTask) return;
      event.preventDefault();
      const nextPinned = !pinned;
      setPinned(nextPinned);
      onSelect?.(nextPinned ? activeTask : null);
      return;
    }
    if (key === "Escape" || tasks.length === 0) return;
    const next = fanoutNextIndex(key, activeIndex, tasks.length, fanoutColumns(gridRef.current));
    if (next === null) return;
    event.preventDefault();
    if (pinned) onSelect?.(null);
    setPinned(false);
    setActiveIndex(next);
  };
  const handleRootKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape" || !activeTask) return;
    event.preventDefault();
    if (pinned) onSelect?.(null);
    setActiveIndex(null);
    setPinned(false);
  };
  const handleGridBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (pinned || activeIndex === null) return;
    const next = event.relatedTarget as Node | null;
    if (!next || !event.currentTarget.contains(next)) setActiveIndex(null);
  };
  return { handleGridKeyDown, handleRootKeyDown, handleGridBlur };
}

export function useFanoutAnnouncement(
  tasks: readonly FanoutTask[],
  done: number,
  failed: number,
  labels: FanoutGridLabels,
): string {
  const format = labels.progressAnnouncement;
  const [announcement, setAnnouncement] = useState(() => format(done, tasks.length, failed));
  const stepRef = useRef(fanoutProgressStep(tasks, done));
  const finishedRef = useRef(tasks.length > 0 && done === tasks.length);
  const countRef = useRef(tasks.length);
  useEffect(() => {
    const wasEmpty = countRef.current === 0;
    countRef.current = tasks.length;
    if (tasks.length === 0) {
      stepRef.current = 0;
      finishedRef.current = false;
      // oxlint-disable-next-line react/set-state-in-effect -- 清空播报区域，避免残留上一轮进度
      setAnnouncement((prev) => (prev === "" ? prev : ""));
      return;
    }
    const step = fanoutProgressStep(tasks, done);
    const finished = done === tasks.length;
    if (wasEmpty || step !== stepRef.current || finished !== finishedRef.current) {
      stepRef.current = step;
      finishedRef.current = finished;
      // oxlint-disable-next-line react/set-state-in-effect -- 进度播报按 10% 步进节流，需要跨渲染保留上一档位
      setAnnouncement(format(done, tasks.length, failed));
    }
  }, [tasks, done, failed, format]);
  return announcement;
}

export interface FanoutGridRefs {
  gridRef: RefObject<HTMLDivElement | null>;
  panelRef: RefObject<HTMLDivElement | null>;
  tipRef: RefObject<HTMLDivElement | null>;
}

export function useFanoutPlacement(
  selection: Pick<FanoutGridSelection, "activeIndex" | "activeTask">,
  refs: FanoutGridRefs,
): FanoutTipPlacement | null {
  const { activeIndex, activeTask } = selection;
  const { gridRef, panelRef, tipRef } = refs;
  const [placement, setPlacement] = useState<FanoutTipPlacement | null>(null);
  useLayoutEffect(() => {
    const grid = gridRef.current;
    const panel = panelRef.current;
    const tip = tipRef.current;
    const cell = activeIndex !== null && grid ? grid.children[activeIndex] : undefined;
    if (!activeTask || !grid || !panel || !tip || !cell) {
      setPlacement((prev) => (prev === null ? prev : null));
      return;
    }
    const next = fanoutTipPlacement(
      cell.getBoundingClientRect(),
      panel.getBoundingClientRect(),
      tip.offsetWidth,
      tip.offsetHeight,
    );
    setPlacement((prev) =>
      prev && prev.left === next.left && prev.top === next.top && prev.side === next.side
        ? prev
        : next,
    );
  }, [activeIndex, activeTask, gridRef, panelRef, tipRef]);
  return placement;
}

export function useFanoutInteraction(
  tasks: readonly FanoutTask[],
  selectedTaskId: string | null | undefined,
  defaultSelectedTaskId: string | null | undefined,
  onSelect: ((task: FanoutTask | null) => void) | undefined,
) {
  const gridRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const refs = { gridRef, panelRef, tipRef };
  const selection = useFanoutSelection({
    tasks,
    selectedTaskId,
    defaultSelectedTaskId,
    onSelect,
    gridRef,
  });
  const keyboard = useFanoutKeyboard(tasks, selection, onSelect, gridRef);
  const placement = useFanoutPlacement(selection, refs);
  return { selection, keyboard, placement, gridRef, panelRef, tipRef };
}
