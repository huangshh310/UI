/**
 * InlineDiff 的审阅状态：决定数组支持受控与非受控，撤销历史、读屏播报、焦点与高亮由组件内部维护。
 */
import { useImperativeHandle, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { normalizeChoices, pendingOf, readDraft } from "./inline-diff.model.js";
import type {
  DiffSegment,
  InlineDiffChoice,
  InlineDiffHandle,
  InlineDiffLabels,
  InlineDiffProps,
} from "./inline-diff.types.js";

type ReviewOptions = Pick<
  InlineDiffProps,
  "onChange" | "onDone" | "ref" | "choices" | "defaultChoices" | "onChoicesChange"
> & { labels: InlineDiffLabels; locked: boolean };

export interface Review extends InlineDiffHandle {
  choices: InlineDiffChoice[];
  pending: number[];
  message: string;
  labels: InlineDiffLabels;
  locked: boolean;
  active: number | null;
  setActive: (index: number | null) => void;
}

type Commit = (next: InlineDiffChoice[], action: string, from: number) => void;

function useChoices(count: number, options: ReviewOptions) {
  const [inner, setInner] = useState(() => normalizeChoices(options.defaultChoices, count));
  const choices = options.choices ? normalizeChoices(options.choices, count) : inner;
  // 同一事件内连续调用句柄时以最新决定为准，不等待重新渲染
  const latest = useRef(choices);
  useLayoutEffect(() => {
    latest.current = choices;
  });
  const set = (next: InlineDiffChoice[]) => {
    latest.current = next;
    if (options.choices === undefined) setInner(next);
    options.onChoicesChange?.(next);
  };
  return { choices, latest, set };
}

function useCommands(
  count: number,
  latest: RefObject<InlineDiffChoice[]>,
  commit: Commit,
  { labels, locked }: Pick<ReviewOptions, "labels" | "locked">,
) {
  const history = useRef<InlineDiffChoice[][]>([]);
  function decide(choice: "accepted" | "rejected", index?: number) {
    const current = latest.current;
    const remaining = pendingOf(current);
    if (locked || !remaining.length || (index !== undefined && !remaining.includes(index))) return;
    const indices = index === undefined ? remaining : [index];
    history.current.push(current);
    const next = current.map((value, i) => (indices.includes(i) ? choice : value));
    commit(next, labels.announceDecision(choice, indices.length, index ?? null), indices[0]!);
  }
  return {
    accept: (i: number) => decide("accepted", i),
    reject: (i: number) => decide("rejected", i),
    acceptAll: () => decide("accepted"),
    rejectAll: () => decide("rejected"),
    undo() {
      const previous = history.current.pop();
      if (locked || !previous) return;
      const changed = previous.findIndex((value, i) => value !== latest.current[i]);
      commit(previous, labels.announceUndo, Math.max(0, changed));
    },
    reset() {
      if (locked) return;
      history.current.length = 0;
      commit(normalizeChoices(undefined, count), labels.announceReset, 0);
    },
  };
}

function revealSuggestion(root: HTMLElement | null, index: number) {
  const el = root?.querySelector<HTMLElement>(`[data-suggestion="${index}"]`);
  if (!el) return;
  const rect = el.getBoundingClientRect();
  if (rect.top >= 0 && rect.bottom <= window.innerHeight) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ block: "nearest", behavior: reduced ? "instant" : "smooth" });
}

/** 操作后把焦点移到下一条待审建议；全部处理完时移到撤销按钮 */
function useFocusAfterCommit(root: RefObject<HTMLElement | null>) {
  const focus = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (focus.current === null) return;
    const selector =
      focus.current < 0 ? "[data-diff-undo]" : `[data-suggestion="${focus.current}"]`;
    root.current?.querySelector<HTMLElement>(selector)?.focus();
    focus.current = null;
  });
  return (target: number) => {
    focus.current = target;
  };
}

export function useReview(
  segments: readonly DiffSegment[],
  root: RefObject<HTMLElement | null>,
  options: ReviewOptions,
): Review {
  const { ref, onChange, onDone, labels, locked } = options;
  const count = segments.reduce((sum, s) => sum + Number(s.type === "change"), 0);
  const { choices, latest, set } = useChoices(count, options);
  const [message, setMessage] = useState("");
  const [active, setActive] = useState<number | null>(null);
  const scheduleFocus = useFocusAfterCommit(root);
  const commit: Commit = (next, action, from) => {
    set(next);
    const pending = pendingOf(next);
    const target = pending.find((i) => i >= from) ?? pending[0] ?? -1;
    setMessage(labels.announce(action, labels.announceRemaining(pending.length)));
    scheduleFocus(target);
    setActive(target < 0 ? null : target);
    if (!onChange && !onDone) return;
    const text = readDraft(segments, next);
    onChange?.(text);
    if (!pending.length && count) onDone?.(text);
  };
  const actions = useCommands(count, latest, commit, options);
  const pending = pendingOf(choices);
  const highlight = (index: number | null) => {
    if (locked || (index !== null && !pending.includes(index))) return;
    setActive(index);
    if (index !== null) revealSuggestion(root.current, index);
  };
  useImperativeHandle<InlineDiffHandle, InlineDiffHandle>(ref, () => ({ ...actions, highlight }));
  return {
    choices,
    pending,
    message,
    labels,
    locked,
    active,
    setActive,
    highlight,
    ...actions,
  };
}
