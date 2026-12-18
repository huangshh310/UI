import { useImperativeHandle, useLayoutEffect, useRef, useState, type RefObject } from "react";
import type { DiffSegment, InlineDiffHandle, InlineDiffProps } from "./inline-diff.types.js";

type Revision = { indices: number[]; accepted: boolean };
type Decision = boolean | undefined;
type ReviewOptions = Pick<InlineDiffProps, "onChange" | "onDone" | "ref">;
interface ReviewState {
  choices: Decision[];
  pending: number[];
  message: string;
}
export interface Review extends ReviewState, InlineDiffHandle {
  root: RefObject<HTMLDivElement | null>;
  active: number | null;
  setActive: (index: number | null) => void;
}

function readDraft(segments: readonly DiffSegment[], choices: Decision[]) {
  let i = 0;
  return segments
    .map((s) => {
      if (s.type === "equal") return s.text;
      return choices[i++] ? s.insert : s.remove;
    })
    .join("");
}

function snapshot(count: number, history: Revision[], action: string) {
  const choices: Decision[] = Array.from({ length: count });
  for (const entry of history) {
    for (const i of entry.indices) choices[i] = entry.accepted;
  }
  const pending: number[] = [];
  for (let i = 0; i < count; i++) {
    if (choices[i] === undefined) pending.push(i);
  }
  const summary = pending.length ? `还剩 ${pending.length} 条建议` : "已审阅全部修改";
  return { choices, pending, message: action && `${action}，${summary}` };
}

function useCommands(count: number, apply: (state: ReviewState, next: number) => void) {
  const history = useRef<Revision[]>([]);
  const pending = useRef<number[] | null>(null);
  function update(message: string, from: number) {
    const value = snapshot(count, history.current, message);
    pending.current = value.pending;
    apply(value, value.pending.find((i) => i >= from) ?? value.pending[0] ?? -1);
  }
  function decide(accepted: boolean, index?: number) {
    const remaining = pending.current ?? Array.from({ length: count }, (_, i) => i);
    if (!remaining.length || (index !== undefined && !remaining.includes(index))) return;
    const indices = index === undefined ? remaining : [index];
    history.current.push({ indices, accepted });
    const subject = index === undefined ? `${indices.length} 条建议` : `第 ${index + 1} 条建议`;
    update(`已${accepted ? "采纳" : "拒绝"}${subject}`, indices[0]!);
  }
  return {
    accept: (i: number) => decide(true, i),
    reject: (i: number) => decide(false, i),
    acceptAll: () => decide(true),
    rejectAll: () => decide(false),
    undo() {
      const last = history.current.pop();
      if (last) update("已撤销", last.indices[0]!);
    },
    reset() {
      history.current.length = 0;
      update("已重置", 0);
    },
  };
}

function revealSuggestion(root: HTMLDivElement | null, index: number) {
  const el = root?.querySelector<HTMLElement>(`[data-suggestion="${index}"]`);
  if (!el) return;
  const rect = el.getBoundingClientRect();
  if (rect.top >= 0 && rect.bottom <= window.innerHeight) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ block: "nearest", behavior: reduced ? "instant" : "smooth" });
}

export function useReview(
  segments: readonly DiffSegment[],
  { ref, onChange, onDone }: ReviewOptions,
): Review {
  const count = segments.reduce((sum, s) => sum + Number(s.type === "change"), 0);
  const [state, setState] = useState(() => snapshot(count, [], ""));
  const [active, setActive] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const focus = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (focus.current === null) return;
    const selector =
      focus.current < 0 ? "[data-diff-undo]" : `[data-suggestion="${focus.current}"]`;
    root.current?.querySelector<HTMLElement>(selector)?.focus();
    focus.current = null;
  });
  const actions = useCommands(count, (value, next) => {
    setState(value);
    focus.current = next;
    setActive(next < 0 ? null : next);
    if (!onChange && !onDone) return;
    const text = readDraft(segments, value.choices);
    onChange?.(text);
    if (!value.pending.length && count) onDone?.(text);
  });
  const highlight = (index: number | null) => {
    if (index !== null && !state.pending.includes(index)) return;
    setActive(index);
    if (index !== null) revealSuggestion(root.current, index);
  };
  useImperativeHandle<InlineDiffHandle, InlineDiffHandle>(ref, () => ({ ...actions, highlight }));
  return { root, ...state, active, setActive, highlight, ...actions };
}
