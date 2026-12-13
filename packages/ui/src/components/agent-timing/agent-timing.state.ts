import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import type { TimingItem } from "./agent-timing.model.js";

export function useTimingWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(566);
  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry?.contentRect.width) setWidth(entry.contentRect.width);
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
}
function nearestTimingRow(events: TimingItem[], item: TimingItem, direction: number) {
  let best: TimingItem | undefined,
    rows = Infinity,
    distance = Infinity;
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
  if (key === "ArrowUp" || key === "ArrowDown")
    return nearestTimingRow(events, item, key === "ArrowUp" ? -1 : 1);
  const row = events.filter((e) => e.row === item.row);
  if (key === "Home") return row[0];
  if (key === "End") return row.at(-1);
  return row[row.indexOf(item) + (key === "ArrowLeft" ? -1 : 1)];
}
export function useTimingNavigation(events: TimingItem[]) {
  const [stop, setStop] = useState<string>();
  const [focus, setFocus] = useState<string>();
  const [hover, setHover] = useState<string>();
  const entry = events.find((e) => e.key === stop) ?? events[0];
  const selected = events.find((e) => e.key === (hover ?? focus));
  function show(key: string) {
    setStop(key);
    setFocus(key);
    setHover(undefined);
  }
  function keyDown(event: KeyboardEvent<HTMLButtonElement>, item: TimingItem) {
    if (event.key === "Escape") {
      setFocus(undefined);
      setHover(undefined);
      return;
    }
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key))
      return;
    event.preventDefault();
    const next = timingDestination(events, item, event.key) ?? item;
    const list = event.currentTarget.closest("ul");
    list?.querySelectorAll("button")[events.indexOf(next)]?.focus({ preventScroll: true });
    show(next.key);
  }
  function bind(item: TimingItem) {
    return {
      tabIndex: entry === item ? 0 : -1,
      onFocus: () => show(item.key),
      onBlur: () => setFocus(undefined),
      onClick: () => show(item.key),
      onMouseEnter: () => setHover(item.key),
      onMouseLeave: () => setHover(undefined),
      onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => keyDown(event, item),
    };
  }
  return { selected, bind };
}
