import { useCallback, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { SeqModel, SeqRow } from "./agent-sequence.model.js";
import type { AgentSequenceBaseProps } from "./agent-sequence.types.js";

export type SequenceSelection = {
  kind: "message" | "participant";
  id: string;
  trigger: HTMLButtonElement | null;
};

export function useSequenceEdges() {
  const viewport = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = viewport.current!;
    function measure() {
      node.parentElement!.toggleAttribute("data-left", node.scrollLeft > 1);
      node.parentElement!.toggleAttribute(
        "data-right",
        node.scrollWidth - node.clientWidth - node.scrollLeft > 1,
      );
    }
    measure();
    const observer =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
    observer?.observe(node);
    observer?.observe(node.firstElementChild!);
    node.addEventListener("scroll", measure);
    return () => {
      observer?.disconnect();
      node.removeEventListener("scroll", measure);
    };
  }, []);
  return viewport;
}

type SelectionOptions = Pick<
  AgentSequenceBaseProps,
  "selectedId" | "defaultSelectedId" | "onSelectedIdChange" | "onSelect"
>;

export function useSequenceSelection(model: SeqModel, options: SelectionOptions) {
  const { selectedId, defaultSelectedId, onSelectedIdChange, onSelect } = options;
  const [innerId, setInnerId] = useState<string | null>(defaultSelectedId ?? null);
  const [triggerEl, setTriggerEl] = useState<HTMLButtonElement | null>(null);
  const activeId = selectedId === undefined ? innerId : selectedId;

  const matchedColumn = activeId ? model.columns.find((c) => c.person.id === activeId) : undefined;
  const matchedRow = activeId ? model.rows.find((r) => r.message.id === activeId) : undefined;
  const item = matchedRow ?? matchedColumn;

  const selection = useMemo<SequenceSelection | undefined>(() => {
    if (!activeId || !item) return undefined;
    return {
      kind: matchedRow ? "message" : "participant",
      id: activeId,
      trigger: triggerEl,
    };
  }, [activeId, item, matchedRow, triggerEl]);

  const close = useCallback(
    (restore: boolean) => {
      if (!activeId) return;
      const prevTrigger = triggerEl;
      const wasMessage = Boolean(matchedRow);
      if (selectedId === undefined) setInnerId(null);
      setTriggerEl(null);
      if (restore) prevTrigger?.focus({ preventScroll: true });
      onSelectedIdChange?.(null);
      if (wasMessage) onSelect?.(null);
    },
    [activeId, matchedRow, selectedId, triggerEl, onSelectedIdChange, onSelect],
  );

  function toggle(trigger: HTMLButtonElement, id: string, row?: SeqRow) {
    if (activeId === id) return close(true);
    trigger.focus({ preventScroll: true });
    setTriggerEl(trigger);
    if (selectedId === undefined) setInnerId(id);
    onSelectedIdChange?.(id);
    if (row) onSelect?.(row.message);
    else if (matchedRow) onSelect?.(null);
  }

  return { selection, item, close, toggle };
}

function revealSequenceLabel(trigger: HTMLButtonElement) {
  const viewport = trigger.closest("[data-slot=sequence-scroll]")!;
  const bounds = viewport.getBoundingClientRect();
  const anchor = trigger.querySelector("[data-slot=sequence-label]") ?? trigger;
  const rect = anchor.getBoundingClientRect();
  if (rect.left < bounds.left || rect.right > bounds.right)
    viewport.scrollLeft += (rect.left + rect.right - bounds.left - bounds.right) / 2;
}

export function useSequenceFocus(rows: SeqRow[]) {
  const [id, setId] = useState<string>();
  const active = rows.find((r) => r.message.id === id) ?? rows[0];
  function keyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    switch (event.key) {
      case "Home":
        next = 0;
        break;
      case "End":
        next = rows.length - 1;
        break;
      case "ArrowUp":
        next = Math.max(0, index - 1);
        break;
      case "ArrowDown":
        next = Math.min(rows.length - 1, index + 1);
        break;
      default:
        return;
    }
    event.preventDefault();
    const list = event.currentTarget.closest("ol")!;
    list.children[next]?.querySelector("button")?.focus();
  }
  function focus(trigger: HTMLButtonElement, row: SeqRow) {
    setId(row.message.id);
    revealSequenceLabel(trigger);
  }
  return { active, keyDown, focus };
}

function positionSequenceCard(
  card: HTMLElement,
  trigger: HTMLElement,
  box: HTMLElement,
  participant: boolean,
) {
  const bounds = box.getBoundingClientRect();
  const anchor = (
    trigger.querySelector("[data-slot=sequence-label]") ?? trigger
  ).getBoundingClientRect();
  if (anchor.right < bounds.left || anchor.left > bounds.right) return false;
  card.style.maxWidth = `${bounds.width - 8}px`;
  card.style.maxHeight = `${Math.max(120, Math.min(bounds.height - 8, window.innerHeight - 16))}px`;
  const { offsetWidth: w, offsetHeight: h } = card;
  const right = anchor.right + 10;
  const left = anchor.left - 10 - w;
  let x = (anchor.left + anchor.right - w) / 2;
  let y = anchor.bottom + 8;
  if (!participant && (right + w <= bounds.right || left >= bounds.left)) {
    x = right + w <= bounds.right ? right : left;
    y = anchor.top - 10;
  } else if (
    y + h > Math.min(bounds.bottom, window.innerHeight) &&
    anchor.top - h - 8 >= bounds.top
  ) {
    y = anchor.top - h - 8;
  }
  const minTop = Math.max(bounds.top + 4, 8);
  const maxTop = Math.min(bounds.bottom - 4, window.innerHeight - 8) - h;
  card.style.left = `${Math.max(bounds.left + 4, Math.min(x, bounds.right - w - 4))}px`;
  card.style.top = `${Math.max(minTop, Math.min(y, maxTop))}px`;
  return true;
}

function cardNavigation(
  card: HTMLDialogElement,
  trigger: HTMLButtonElement | null,
  close: (restore: boolean) => void,
) {
  const exit = card.querySelector("button")!;
  return (event: globalThis.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close(true);
      return;
    }
    if (!trigger || event.key !== "Tab" || event.target !== (event.shiftKey ? exit : trigger))
      return;
    event.preventDefault();
    (event.shiftKey ? trigger : exit).focus({ preventScroll: true });
  };
}

export function useSequenceCard(selection: SequenceSelection, close: (restore: boolean) => void) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const card = ref.current!;
    const box = card.parentElement!;
    const trigger =
      selection.trigger ??
      box.querySelector<HTMLButtonElement>(`[data-seq-id="${CSS.escape(selection.id)}"]`);
    const keyDown = cardNavigation(card, trigger, close);
    const viewport = trigger?.closest("[data-slot=sequence-scroll]");
    function position() {
      if (trigger && !positionSequenceCard(card, trigger, box, selection.kind === "participant")) {
        close(false);
      }
    }
    function outside(event: Event) {
      const node = event.target;
      if (!(node instanceof Element) || card.contains(node)) return;
      if (viewport?.contains(node) && node.closest("button")) return;
      close(false);
    }
    if (typeof card.showPopover === "function" && !card.matches(":popover-open")) {
      card.popover = "manual";
      card.showPopover();
      trigger?.focus({ preventScroll: true });
    } else if (!card.popover) card.open = true;
    position();
    const observer =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(position);
    observer?.observe(card);
    observer?.observe(box);
    box.addEventListener("keydown", keyDown);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      observer?.disconnect();
      box.removeEventListener("keydown", keyDown);
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [selection, close]);
  return ref;
}
