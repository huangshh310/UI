import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import {
  localToday,
  roadCalendar,
  roadDay,
  roadLayout,
  type RoadLayout,
  type RoadRow,
} from "./agent-roadmap.model.js";
import type { AgentRoadmapBaseProps, AgentRoadmapItem } from "./agent-roadmap.types.js";

export function useRoadViewport({
  lanes,
  from,
  to,
  today,
}: Pick<AgentRoadmapBaseProps, "from" | "to" | "today"> & { lanes: readonly AgentRoadmapItem[] }) {
  const day = today ? roadDay(today) : localToday();
  const calendar = useMemo(() => roadCalendar(lanes, from, to, day), [lanes, from, to, day]);
  const viewport = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [scroll, setScroll] = useState(0);
  const layout = useMemo(() => roadLayout(calendar, width), [calendar, width]);
  const hasRows = layout.rows.length > 0;
  useLayoutEffect(() => {
    const node = viewport.current;
    if (!hasRows || !node) return;
    const measure = () => setWidth(node.clientWidth);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasRows]);
  useLayoutEffect(() => {
    const node = viewport.current;
    if (!hasRows || !node || !width) return;
    const showToday = day >= calendar.first && day <= calendar.last;
    node.scrollLeft = showToday ? layout.todayX - width * 0.55 : 0;
    setScroll(node.scrollLeft);
  }, [hasRows, width, day, calendar.first, calendar.last, layout.todayX]);
  return { calendar, layout, viewport, width, scroll, setScroll };
}

function roadDestination(key: string, index: number, last: number) {
  switch (key) {
    case "ArrowUp":
      return Math.max(0, index - 1);
    case "ArrowDown":
      return Math.min(last, index + 1);
    case "Home":
      return 0;
    case "End":
      return last;
    default:
      return null;
  }
}

function focusRoadRow(node: HTMLDivElement, row: RoadRow) {
  const button = node.querySelectorAll<HTMLButtonElement>("[data-slot=road-lane]")[row.index];
  button?.focus({ preventScroll: true });
}

function showRoadStart(node: HTMLDivElement, row: RoadRow) {
  const offset = row.startX - node.scrollLeft;
  if (offset < 8 || offset + Math.min(154, row.span) > node.clientWidth - 8) {
    const inset = Math.min(72, Math.max(16, (node.clientWidth - 192) / 2));
    node.scrollLeft = Math.max(0, row.startX - inset);
  }
}

function useRoadDismiss(
  viewport: RefObject<HTMLDivElement | null>,
  open: boolean,
  close: (value: undefined) => void,
) {
  const detail = useRef<HTMLFieldSetElement>(null);
  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      const target = event.target;
      if (!(target instanceof Element) || detail.current?.contains(target)) return;
      if (viewport.current?.contains(target) && target.closest("[data-slot=road-lane]")) return;
      close(undefined);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open, close, viewport]);
  return detail;
}

export function useRoadNavigation(
  layout: RoadLayout,
  viewport: RefObject<HTMLDivElement | null>,
  onOpen: AgentRoadmapBaseProps["onOpen"],
) {
  const [focusId, setFocusId] = useState<string>();
  const [openId, setOpenId] = useState<string>();
  const active = layout.rows.find((row) => row.lane.id === focusId) ?? layout.rows[0];
  const selected = layout.rows.find((row) => row.lane.id === openId);
  const detailRef = useRoadDismiss(viewport, !!selected, setOpenId);
  function toggle(row: RoadRow) {
    setFocusId(row.lane.id);
    if (selected === row) return setOpenId(undefined);
    setOpenId(row.lane.id);
    onOpen?.(row.lane);
  }
  function focus(row: RoadRow) {
    setFocusId(row.lane.id);
    showRoadStart(viewport.current!, row);
  }
  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && selected) {
      event.preventDefault();
      event.stopPropagation();
      setOpenId(undefined);
      focusRoadRow(viewport.current!, selected);
      return;
    }
    if (!active) return;
    const next = roadDestination(event.key, active.index, layout.rows.length - 1);
    if (next === null) return;
    event.preventDefault();
    const row = layout.rows[next]!;
    focusRoadRow(viewport.current!, row);
    if (selected) setOpenId(row.lane.id);
  }
  function returnFocus() {
    if (selected) focusRoadRow(viewport.current!, selected);
  }
  return { active, selected, detailRef, toggle, focus, keyDown, returnFocus };
}
