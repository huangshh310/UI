import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { toTimingEvent, type TimingItem } from "./agent-timing.model.js";
import type { AgentTimingEvent } from "./agent-timing.types.js";

export function useTimingWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(566);
  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry?.contentRect.width) setWidth(entry.contentRect.width);
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
}

function nearestTimingRow(events: TimingItem[], item: TimingItem, direction: number) {
  let best: TimingItem | undefined;
  let rows = Infinity;
  let distance = Infinity;
  for (const candidate of events) {
    const delta = (candidate.row.index - item.row.index) * direction;
    if (delta <= 0 || delta > rows) continue;
    const time = Math.abs(candidate.at - item.at);
    if (delta === rows && time >= distance) continue;
    best = candidate;
    rows = delta;
    distance = time;
  }
  return best;
}

function timingDestination(events: TimingItem[], item: TimingItem, key: string) {
  if (key === "ArrowUp" || key === "ArrowDown") {
    return nearestTimingRow(events, item, key === "ArrowUp" ? -1 : 1);
  }
  const row = events.filter((e) => e.row === item.row);
  if (key === "Home") return row[0];
  if (key === "End") return row.at(-1);
  return row[row.indexOf(item) + (key === "ArrowLeft" ? -1 : 1)];
}

export interface TimingNavigationOptions {
  events: TimingItem[];
  selectedKey?: string;
  defaultSelectedKey?: string;
  onSelectedKeyChange?: (key: string | undefined) => void;
  onEventSelect?: (event: AgentTimingEvent) => void;
}

const NAV_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"]);

function handleNavKey(
  event: KeyboardEvent<HTMLButtonElement>,
  item: TimingItem,
  events: TimingItem[],
  onShow: (next: TimingItem) => void,
  onClear: () => void,
) {
  if (event.key === "Escape") {
    onClear();
    return;
  }
  if (!NAV_KEYS.has(event.key)) return;
  event.preventDefault();
  const next = timingDestination(events, item, event.key) ?? item;
  const list = event.currentTarget.closest("ul");
  list?.querySelectorAll("button")[events.indexOf(next)]?.focus({ preventScroll: true });
  onShow(next);
}

export function useTimingNavigation({
  events,
  selectedKey,
  defaultSelectedKey,
  onSelectedKeyChange,
  onEventSelect,
}: TimingNavigationOptions) {
  const [stop, setStop] = useState<string | undefined>(defaultSelectedKey);
  const [focus, setFocus] = useState<string | undefined>(defaultSelectedKey);
  const [hover, setHover] = useState<string>();
  const isControlled = selectedKey !== undefined;
  const entry = events.find((e) => e.key === (selectedKey ?? stop)) ?? events[0];
  const selected = events.find((e) => e.key === (isControlled ? selectedKey : (hover ?? focus)));

  const show = (item: TimingItem, emitSelect: boolean) => {
    setStop(item.key);
    if (!isControlled) {
      setFocus(item.key);
      setHover(undefined);
    }
    onSelectedKeyChange?.(item.key);
    if (emitSelect) onEventSelect?.(toTimingEvent(item));
  };
  const clear = () => {
    if (!isControlled) {
      setFocus(undefined);
      setHover(undefined);
    }
    onSelectedKeyChange?.(undefined);
  };
  const bind = (item: TimingItem) => ({
    tabIndex: entry === item ? 0 : -1,
    onFocus: () => show(item, false),
    onBlur: () => {
      if (!isControlled) setFocus(undefined);
      onSelectedKeyChange?.(undefined);
    },
    onClick: () => show(item, true),
    onMouseEnter: () => {
      if (!isControlled) setHover(item.key);
      onSelectedKeyChange?.(item.key);
    },
    onMouseLeave: () => {
      if (!isControlled) setHover(undefined);
      onSelectedKeyChange?.(isControlled ? undefined : focus);
    },
    onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) =>
      handleNavKey(e, item, events, (n) => show(n, false), clear),
  });

  return { selected, bind };
}
