import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import type { SequenceSelection } from "./agent-sequence.detail.js";
import type { SeqModel, SeqRow } from "./agent-sequence.model.js";
import type { AgentSequenceProps } from "./agent-sequence.types.js";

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

export function useSequenceSelection(model: SeqModel, onSelect: AgentSequenceProps["onSelect"]) {
  const [selection, setSelection] = useState<SequenceSelection>();
  const item =
    selection?.kind === "participant"
      ? model.columns.find((c) => c.person.id === selection.id)
      : model.rows.find((r) => r.message.id === selection?.id);
  const close = useCallback(
    (restore: boolean) => {
      if (!selection) return;
      setSelection(undefined);
      if (restore) selection.trigger.focus({ preventScroll: true });
      if (selection.kind === "message") onSelect?.(null);
    },
    [selection, onSelect],
  );
  if (selection && !item) setSelection(undefined);
  function toggle(trigger: HTMLButtonElement, id: string, row?: SeqRow) {
    if (selection?.trigger === trigger) return close(true);
    trigger.focus({ preventScroll: true });
    if (row) onSelect?.(row.message);
    else if (selection?.kind === "message") onSelect?.(null);
    setSelection({ trigger, id, kind: row ? "message" : "participant" });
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
