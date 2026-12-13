import type { KeyboardEvent } from "react";
import { arrowDelta, iconJump, iconNeighbor, type IconLayout } from "./agent-finder.layout.js";
import { hasItems, type FinderEntry } from "./agent-finder.model.js";
import type { EntryState } from "./agent-finder.state.js";

export interface ExplorerKeys {
  shortcuts: (event: KeyboardEvent) => void;
  state: EntryState;
  layout: IconLayout;
  icons: boolean;
  move: (id: string, dx: number, dy: number) => void;
}
const branchKey = (entry: FinderEntry) => !entry.file && hasItems(entry.agent);
const listTarget = ({ rows, expanded, toggle }: EntryState, entry: FinderEntry, key: string) => {
  const index = rows.indexOf(entry);
  switch (key) {
    case "ArrowUp":
      return rows[index - 1];
    case "ArrowDown":
      return rows[index + 1];
    case "Home":
      return rows[0];
    case "End":
      return rows.at(-1);
    case "ArrowLeft":
      if (expanded.has(entry.key)) toggle(entry.key);
      else return rows.find((row) => row.key === entry.parentKey);
      break;
    case "ArrowRight":
      if (!branchKey(entry)) break;
      if (expanded.has(entry.key)) return rows[index + 1];
      toggle(entry.key);
      break;
  }
};

const contextKey = (el: HTMLElement) => {
  const bounds = el.getBoundingClientRect();
  el.dispatchEvent(
    new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      button: 2,
      clientX: bounds.x + 20,
      clientY: bounds.y + 18,
    }),
  );
};

const moveFocus = (event: KeyboardEvent<HTMLElement>, entry: FinderEntry, ctx: ExplorerKeys) => {
  const { key } = event;
  const { state, layout, icons, move } = ctx;
  if (icons && event.altKey && arrowDelta(key)) {
    const delta = iconJump(layout, key);
    move(entry.key, delta.x, delta.y);
    return;
  }
  const id = icons ? iconNeighbor(entry.key, layout, key) : undefined;
  const target = icons ? state.rows.find((row) => row.key === id) : listTarget(state, entry, key);
  if (!target) return;
  const root = event.currentTarget.closest("[data-finder-items]");
  const el = root?.querySelectorAll<HTMLElement>("[data-finder-entry]")[state.rows.indexOf(target)];
  state.select(target);
  el?.focus();
};
const isMoveKey = (key: string) => arrowDelta(key) || key === "Home" || key === "End";
export const entryKey = (
  event: KeyboardEvent<HTMLElement>,
  item: FinderEntry,
  ctx: ExplorerKeys,
) => {
  const { state } = ctx;
  const { key } = event;
  if (event.metaKey || event.ctrlKey) return;
  if (key === "Enter") state.perform("open", item);
  else if (key === " ") state.perform("quick-look", item);
  else if (key === "ContextMenu" || (key === "F10" && event.shiftKey))
    contextKey(event.currentTarget);
  else if (key === "Escape") state.select(undefined);
  else if (isMoveKey(key)) moveFocus(event, item, ctx);
  else return;
  event.preventDefault();
};
