// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * InlineDiff：在段落内逐项审阅改写建议。
 * 审阅决定支持受控（choices / onChoicesChange）与非受控（defaultChoices），
 * 文案经 labels 覆盖，支持禁用、只读与错误提示；草稿经 onChange / onDone 交给使用者。
 */

import { cn } from "@/lib/utils";
import { Button as DiffButton } from "@base-ui/react/button";
import { Check, ChevronLeft, ChevronRight, Undo2, X } from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const inlineDiffVariants = {
  root: "@container relative mx-auto my-0 box-border w-full min-w-0 border-0 bg-card font-sans text-[15px] leading-6 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border",
  label:
    "flex items-center gap-2 px-[18px] pt-4 text-sm leading-5 text-muted-foreground [overflow-wrap:anywhere]",
  body: "m-0 px-[18px] pb-5 leading-[1.7] whitespace-pre-wrap [overflow-wrap:anywhere]",
  suggestion:
    "cursor-pointer rounded-sm box-decoration-clone focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-[active=true]:outline-2 data-[active=true]:outline-offset-2 data-[active=true]:outline-trail",
  remove:
    "rounded-sm bg-destructive/10 box-decoration-clone px-0.5 py-0.5 text-muted-foreground line-through decoration-destructive",
  insert: "rounded-sm bg-kept/12 box-decoration-clone px-0.5 py-0.5 no-underline",
  toolbar:
    "flex min-h-[50px] flex-wrap items-center justify-between gap-2 px-2.5 py-2 text-sm leading-5 @min-[360px]:pl-[18px]",
  button:
    "m-0 inline-flex min-h-8 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 px-2 py-1 font-sans text-sm leading-5 font-medium outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98] motion-safe:transition-colors motion-safe:duration-(--ui-duration-fast) pointer-coarse:min-h-11 @min-[360px]:px-3",
  primary: "bg-card-foreground text-card hover:bg-card-foreground/85",
  secondary: "bg-card text-card-foreground shadow-xs ring-1 ring-border hover:bg-muted",
  arrow:
    "hidden size-8 bg-transparent !px-0 text-muted-foreground hover:bg-muted hover:text-foreground @min-[360px]:inline-flex pointer-coarse:size-11",
  popover:
    "absolute z-(--ui-z-popover) flex max-w-full -translate-y-full items-center gap-1 rounded-xl p-1 shadow-lg ring-1 ring-border after:absolute after:inset-x-0 after:top-full after:h-2",
  error: "m-0 px-[18px] pb-3 text-sm leading-5 text-destructive",
  hint: "rounded-sm bg-current/10 px-1.5 font-sans text-xs leading-5 pointer-coarse:hidden",
};

export const diffMotion = `@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-diff-collapse { from { font-size: 1em; opacity: 1 } to { font-size: 0; opacity: 0 } }
  @keyframes matt-diff-appear { from { opacity: 0; transform: translateY(3px) } }
  @keyframes matt-diff-draw { from { stroke-dashoffset: 32 } }
  [data-slot=inline-diff] [data-dropped]::before {
    content: attr(data-dropped); animation: matt-diff-collapse var(--ui-duration-normal) ease-out both;
  }
  [data-slot=inline-diff] [data-kept] {
    animation: matt-diff-appear var(--ui-duration-normal) ease-out;
  }
  [data-slot=inline-diff-actions], [data-slot=inline-diff-bar] {
    animation: matt-diff-appear var(--ui-duration-fast) ease-out;
  }
  [data-diff-check] { stroke-dasharray: 32; animation: matt-diff-draw var(--ui-duration-slow) ease-out; }
}`;
export type DiffSegment =
  { type: "equal"; text: string } | { type: "change"; remove: string; insert: string };

/** 单条建议的审阅决定；null 表示尚未处理 */
export type InlineDiffChoice = "accepted" | "rejected" | null;

/** 外观：clean 操作栏在底部，classic 双层托盘且操作栏在顶部 */
export type InlineDiffSurface = "clean" | "classic";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface InlineDiffLabels {
  /** 被删或插入内容只有空白时的描述 */
  blank: string;
  describeDelete: (removed: string) => string;
  describeInsert: (inserted: string) => string;
  describeReplace: (removed: string, inserted: string) => string;
  /** 建议的可访问名称；index 从 0 开始 */
  suggestion: (index: number, total: number, description: string) => string;
  /** 建议的键盘操作说明 */
  keyboardHint: string;
  /** 待审数量旁的单位文字 */
  pendingCount: string;
  previous: string;
  next: string;
  acceptAll: string;
  rejectAll: string;
  allReviewed: string;
  undo: string;
  accept: string;
  reject: string;
  /** 读屏播报：单条（index 从 0 开始）或批量（index 为 null）决定 */
  announceDecision: (
    choice: "accepted" | "rejected",
    count: number,
    index: number | null,
  ) => string;
  announceUndo: string;
  announceReset: string;
  announceRemaining: (count: number) => string;
  /** 把动作与剩余摘要拼成一条播报 */
  announce: (action: string, summary: string) => string;
}

export interface InlineDiffHandle {
  highlight(index: number | null): void;
  accept(index: number): void;
  reject(index: number): void;
  acceptAll(): void;
  rejectAll(): void;
  undo(): void;
  reset(): void;
}

export interface InlineDiffProps extends Omit<
  ComponentProps<"fieldset">,
  "children" | "ref" | "onChange" | "disabled"
> {
  /** 原文；与 suggested 一起经 diffWords 生成分段 */
  original?: string;
  /** 改写后的文本 */
  suggested?: string;
  /** 预先分好的修改分段；提供时优先于 original / suggested */
  changes?: readonly DiffSegment[];
  /** 正文上方的修改来源或要求 */
  label?: ReactNode;
  surface?: InlineDiffSurface;
  /** 受控的审阅决定，按建议顺序排列 */
  choices?: readonly InlineDiffChoice[];
  /** 非受控的初始审阅决定 */
  defaultChoices?: readonly InlineDiffChoice[];
  /** 采纳、拒绝、撤销或重置后回传全部决定 */
  onChoicesChange?: (choices: InlineDiffChoice[]) => void;
  /** 禁用：不可审阅，建议与操作按钮全部不可用 */
  disabled?: boolean;
  /** 只读：展示建议但不提供审阅操作 */
  readOnly?: boolean;
  /** 错误提示，显示在正文下方并以 role="alert" 播报 */
  error?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<InlineDiffLabels>;
  /** 每次决定、撤销或重置时返回当前草稿 */
  onChange?: (text: string) => void;
  /** 最后一条建议处理完毕时返回完整结果 */
  onDone?: (text: string) => void;
  ref?: Ref<InlineDiffHandle>;
}
type Word = { segment: string; index: number };

function words(text: string, segmenter: Intl.Segmenter) {
  const result: Word[] = [];
  for (const part of segmenter.segment(text)) {
    if (part.segment.trim()) result.push(part);
  }
  return result;
}

// Hirschberg 分治只保存当前行，避免为整段文本分配二维矩阵。
function lengths(a: Word[], b: Word[], reverse: boolean) {
  const row = new Uint32Array(b.length + 1);
  for (let i = 0; i < a.length; i++) {
    const token = a[reverse ? a.length - 1 - i : i]!.segment;
    let diagonal = 0;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j]!;
      const other = b[reverse ? b.length - j : j - 1]!.segment;
      row[j] = token === other ? diagonal + 1 : Math.max(above, row[j - 1]!);
      diagonal = above;
    }
  }
  return row;
}

function splitWords(left: Word[], right: Word[], b: Word[]) {
  const prefix = lengths(left, b, false);
  const suffix = lengths(right, b, true);
  let best = 0;
  let split = -1;
  for (let i = 0; i <= b.length; i++) {
    const count = prefix[i]! + suffix[b.length - i]!;
    if (count <= best) continue;
    best = count;
    split = i;
  }
  return split;
}

type MatchWord = (a: Word, b: Word) => void;

function matchWords(a: Word[], b: Word[], match: MatchWord) {
  if (!a.length || !b.length) return;
  if (a.length === 1) {
    const found = b.find((word) => word.segment === a[0]!.segment);
    if (found) match(a[0]!, found);
    return;
  }
  const mid = Math.floor(a.length / 2);
  const left = a.slice(0, mid);
  const right = a.slice(mid);
  const split = splitWords(left, right, b);
  if (split < 0) return;
  matchWords(left, b.slice(0, split), match);
  matchWords(right, b.slice(split), match);
}

function alignWords(a: Word[], b: Word[], match: MatchWord) {
  const limit = Math.min(a.length, b.length);
  let head = 0;
  while (head < limit && a[head]!.segment === b[head]!.segment) {
    match(a[head]!, b[head]!);
    head++;
  }
  let tail = 0;
  while (tail < limit - head && a.at(-tail - 1)!.segment === b.at(-tail - 1)!.segment) tail++;
  matchWords(a.slice(head, a.length - tail), b.slice(head, b.length - tail), match);
  for (; tail > 0; tail--) match(a.at(-tail)!, b.at(-tail)!);
}

function equalText(result: DiffSegment[], text: string) {
  if (!text) return;
  const previous = result.at(-1);
  if (previous?.type === "equal") previous.text += text;
  else result.push({ type: "equal", text });
}

function appendGap(result: DiffSegment[], a: string, b: string) {
  if (a === b) return equalText(result, a);
  let start = 0;
  let end = 0;
  while (a[start] === b[start] && a[start]?.trim() === "") start++;
  const limit = Math.min(a.length, b.length) - start;
  while (end < limit && a.at(-end - 1) === b.at(-end - 1) && a.at(-end - 1)!.trim() === "") end++;
  equalText(result, a.slice(0, start));
  result.push({
    type: "change",
    remove: a.slice(start, a.length - end),
    insert: b.slice(start, b.length - end),
  });
  equalText(result, a.slice(a.length - end));
}

export function diffWords(original: string, suggested: string): DiffSegment[] {
  if (original === suggested) return original ? [{ type: "equal", text: original }] : [];
  const segmenter = new Intl.Segmenter("zh", { granularity: "word" });
  const result: DiffSegment[] = [];
  let from = 0;
  let to = 0;
  alignWords(words(original, segmenter), words(suggested, segmenter), (a, b) => {
    appendGap(result, original.slice(from, a.index), suggested.slice(to, b.index));
    equalText(result, a.segment);
    from = a.index + a.segment.length;
    to = b.index + b.segment.length;
  });
  appendGap(result, original.slice(from), suggested.slice(to));
  return result;
}
const styles = inlineDiffVariants;

interface ControlProps {
  review: Review;
  classic: boolean;
}

function move(review: Review, direction: number) {
  const { active, pending, highlight } = review;
  const current = active === null ? (direction < 0 ? 0 : -1) : pending.indexOf(active);
  highlight(pending[(current + direction + pending.length) % pending.length]!);
}

function Navigation({ review }: { review: Review }) {
  return (
    <>
      <button
        type="button"
        aria-label={review.labels.previous}
        className={cn(styles.button, styles.arrow)}
        onClick={() => move(review, -1)}
      >
        <ChevronLeft size={16} aria-hidden />
      </button>
      <button
        type="button"
        aria-label={review.labels.next}
        className={cn(styles.button, styles.arrow)}
        onClick={() => move(review, 1)}
      >
        <ChevronRight size={16} aria-hidden />
      </button>
    </>
  );
}

function PendingTools({ review, classic }: ControlProps) {
  return (
    <>
      <span className="flex items-center gap-2 text-muted-foreground">
        <span
          className={cn(
            "inline-grid size-6 place-items-center font-medium tabular-nums",
            classic
              ? "rounded-full bg-kept/10 text-success"
              : "rounded-md bg-muted text-foreground",
          )}
        >
          {review.pending.length}
        </span>
        <span className="@max-[265px]:sr-only">{review.labels.pendingCount}</span>
      </span>
      <div className="flex items-center gap-1">
        <Navigation review={review} />
        <button
          type="button"
          className={cn(styles.button, styles.secondary, "mr-1")}
          onClick={review.rejectAll}
        >
          {review.labels.rejectAll}
        </button>
        <button
          type="button"
          className={cn(styles.button, styles.primary)}
          onClick={review.acceptAll}
        >
          {review.labels.acceptAll}
        </button>
      </div>
    </>
  );
}

function ReviewLabel({
  id,
  label,
  classic,
}: {
  id: string;
  label: InlineDiffProps["label"];
  classic: boolean;
}) {
  return (
    <div id={id} className={cn(styles.label, classic && "px-3 pt-1 pb-1.5 text-xs")}>
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        className={cn("size-4 shrink-0 fill-current", !classic && "text-trail")}
      >
        <path d="M7 1Q7.5 6 12 6.5Q7.5 7 7 12Q6.5 7 2 6.5Q6.5 6 7 1M13 10Q13.2 12.2 15.5 12.5Q13.2 12.8 13 15Q12.8 12.8 10.5 12.5Q12.8 12.2 13 10" />
      </svg>
      {label}
    </div>
  );
}

function ReviewBar({ review, classic }: ControlProps) {
  if (review.locked || !review.choices.length) return null;
  const done = !review.pending.length;
  return (
    <div
      key={String(done)}
      data-slot="inline-diff-bar"
      className={cn(
        styles.toolbar,
        "border-0 border-solid border-border",
        classic ? "border-b" : "border-t",
      )}
    >
      {done ? (
        <>
          <span className="flex items-center gap-2 font-medium">
            <Check data-diff-check aria-hidden size={16} className="text-success" />
            {review.labels.allReviewed}
          </span>
          <button
            type="button"
            data-diff-undo
            className={cn(styles.button, styles.secondary)}
            onClick={review.undo}
          >
            <Undo2 size={15} aria-hidden className="text-muted-foreground" />
            {review.labels.undo}
          </button>
        </>
      ) : (
        <PendingTools review={review} classic={classic} />
      )}
    </div>
  );
}

function useActionPosition(root: RefObject<HTMLElement | null>, active: number | null) {
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const card = root.current;
    const menu = panel.current;
    const anchor = card?.querySelector<HTMLElement>(`[data-suggestion="${active}"]`);
    if (!card || !menu || !anchor) return;
    const position = () => {
      const rect = anchor.getClientRects()[0] ?? anchor.getBoundingClientRect();
      const bounds = card.getBoundingClientRect();
      const center = rect.left - bounds.left + (rect.width - menu.offsetWidth) / 2;
      menu.style.left = `${Math.max(0, Math.min(center, card.clientWidth - menu.offsetWidth))}px`;
      menu.style.top = `${rect.top - bounds.top - 5}px`;
    };
    position();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(position);
    observer?.observe(card);
    observer?.observe(menu);
    card.addEventListener("animationend", position);
    return () => {
      observer?.disconnect();
      card.removeEventListener("animationend", position);
    };
  }, [root, active]);
  return panel;
}

function ReviewActions({
  review,
  root,
  classic,
}: ControlProps & { root: RefObject<HTMLElement | null> }) {
  const panel = useActionPosition(root, review.active);
  const { active, accept, reject, labels } = review;
  if (active === null || review.locked) return null;
  const darkButton = "bg-transparent text-card hover:bg-card/15";
  return (
    <div
      ref={panel}
      data-slot="inline-diff-actions"
      onPointerDown={(event) => event.preventDefault()}
      className={cn(styles.popover, classic ? "bg-card-foreground" : "bg-popover")}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label={labels.accept}
        onClick={() => accept(active)}
        className={cn(styles.button, classic ? darkButton : styles.primary)}
      >
        <Check size={15} aria-hidden />
        {labels.accept}
        <kbd aria-hidden className={styles.hint}>
          Y
        </kbd>
      </button>
      <button
        type="button"
        tabIndex={-1}
        aria-label={labels.reject}
        onClick={() => reject(active)}
        className={cn(styles.button, classic ? darkButton : styles.secondary)}
      >
        <X size={15} aria-hidden />
        {labels.reject}
        <kbd aria-hidden className={styles.hint}>
          N
        </kbd>
      </button>
    </div>
  );
}
export const DEFAULT_INLINE_DIFF_LABELS: InlineDiffLabels = {
  blank: "空白",
  describeDelete: (removed) => `删除“${removed}”`,
  describeInsert: (inserted) => `插入“${inserted}”`,
  describeReplace: (removed, inserted) => `替换：“${removed}” → “${inserted}”`,
  suggestion: (index, total, description) =>
    `第 ${index + 1} 条建议，共 ${total} 条。${description}`,
  keyboardHint: "按 Y 采纳，按 N 拒绝",
  pendingCount: "条建议",
  previous: "上一条建议",
  next: "下一条建议",
  acceptAll: "全部采纳",
  rejectAll: "全部拒绝",
  allReviewed: "已审阅全部修改",
  undo: "撤销",
  accept: "采纳",
  reject: "拒绝",
  announceDecision: (choice, count, index) =>
    `已${choice === "accepted" ? "采纳" : "拒绝"}${index === null ? `${count} 条建议` : `第 ${index + 1} 条建议`}`,
  announceUndo: "已撤销",
  announceReset: "已重置",
  announceRemaining: (count) => (count ? `还剩 ${count} 条建议` : "已审阅全部修改"),
  announce: (action, summary) => `${action}，${summary}`,
};

/** 把决定数组补齐或截断到建议数量 */
const normalizeChoices = (
  choices: readonly InlineDiffChoice[] | undefined,
  count: number,
): InlineDiffChoice[] => Array.from({ length: count }, (_, i) => choices?.[i] ?? null);

/** 待审建议的编号 */
const pendingOf = (choices: readonly InlineDiffChoice[]) =>
  choices.flatMap((choice, i) => (choice === null ? [i] : []));

/** 按决定拼出草稿：采纳取改写，拒绝或待审保留原文 */
function readDraft(segments: readonly DiffSegment[], choices: readonly InlineDiffChoice[]) {
  let i = 0;
  return segments
    .map((s) => {
      if (s.type === "equal") return s.text;
      return choices[i++] === "accepted" ? s.insert : s.remove;
    })
    .join("");
}
type ReviewOptions = Pick<
  InlineDiffProps,
  "onChange" | "onDone" | "ref" | "choices" | "defaultChoices" | "onChoicesChange"
> & { labels: InlineDiffLabels; locked: boolean };

interface Review extends InlineDiffHandle {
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

function useReview(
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
type Edit = Extract<DiffSegment, { type: "change" }>;

function describeEdit({ remove, insert }: Edit, labels: InlineDiffLabels) {
  const old = remove.trim() || labels.blank;
  const replacement = insert.trim() || labels.blank;
  if (!insert) return labels.describeDelete(old);
  if (!remove) return labels.describeInsert(replacement);
  return labels.describeReplace(old, replacement);
}

function EditMarks({ edit, classic }: { edit: Edit; classic: boolean }) {
  const { insert, remove } = edit;
  return (
    <>
      {remove && (
        <del className={cn(inlineDiffVariants.remove, classic && "text-destructive")}>{remove}</del>
      )}
      {remove && insert && " "}
      {insert && (
        <ins className={cn(inlineDiffVariants.insert, classic && "text-success")}>{insert}</ins>
      )}
    </>
  );
}

function ResolvedEdit({ edit, accepted }: { edit: Edit; accepted: boolean }) {
  const dropped = accepted ? edit.remove : edit.insert;
  const ghost = dropped ? (
    <span
      aria-hidden
      data-dropped={dropped}
      className={accepted ? "bg-destructive/10 line-through decoration-destructive" : "bg-kept/12"}
    />
  ) : null;
  return (
    <>
      {accepted && ghost}
      <span data-kept>{accepted ? edit.insert : edit.remove}</span>
      {!accepted && ghost}
    </>
  );
}

function handleKey(event: KeyboardEvent, review: Review, index: number) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return;
  const key = event.key.toLowerCase();
  if (!["y", "enter", "n", "backspace"].includes(key)) return;
  event.preventDefault();
  if (event.repeat) return;
  if (key === "y" || key === "enter") review.accept(index);
  else review.reject(index);
}

interface SuggestionProps {
  edit: Edit;
  index: number;
  review: Review;
  classic: boolean;
}

function Suggestion({ edit, index, review, classic }: SuggestionProps) {
  const choice = review.choices[index];
  if (choice !== null && choice !== undefined)
    return <ResolvedEdit edit={edit} accepted={choice === "accepted"} />;
  if (review.locked)
    return (
      <span data-suggestion={index}>
        <EditMarks edit={edit} classic={classic} />
      </span>
    );
  const show = () => review.setActive(index);
  const { labels } = review;
  const name = labels.suggestion(index, review.choices.length, describeEdit(edit, labels));
  return (
    <DiffButton
      nativeButton={false}
      render={<span />}
      data-suggestion={index}
      aria-label={name}
      aria-description={labels.keyboardHint}
      data-active={review.active === index}
      className={inlineDiffVariants.suggestion}
      onFocus={show}
      onClick={show}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") show();
      }}
      onKeyDown={(event) => handleKey(event, review, index)}
    >
      <EditMarks edit={edit} classic={classic} />
    </DiffButton>
  );
}

interface ReviewProps extends InlineDiffProps {
  segments: readonly DiffSegment[];
}

function ReviewText({
  segments,
  review,
  classic,
  label,
}: {
  segments: readonly DiffSegment[];
  review: Review;
  classic: boolean;
  label: boolean;
}) {
  const contents = [];
  let index = 0;
  for (const segment of segments) {
    if (segment.type === "equal") contents.push(segment.text);
    else {
      contents.push(
        <Suggestion key={index} edit={segment} index={index} review={review} classic={classic} />,
      );
      index++;
    }
  }
  return (
    <p className={cn(inlineDiffVariants.body, label && !classic ? "pt-2" : "pt-4")}>{contents}</p>
  );
}

function useDismiss(
  review: Review,
  root: RefObject<HTMLElement | null>,
  { onBlur, onKeyDown, onPointerLeave }: InlineDiffProps,
) {
  const { active, setActive } = review;
  useEffect(() => {
    if (active === null) return;
    const dismiss = (event: globalThis.KeyboardEvent | PointerEvent) => {
      if (event.target instanceof Node && root.current?.contains(event.target)) return;
      if (event.type === "pointerdown" || ("key" in event && event.key === "Escape"))
        setActive(null);
    };
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", dismiss);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", dismiss);
    };
  }, [active, root, setActive]);
  return {
    onKeyDown(event) {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.key !== "Escape" || active === null) return;
      event.stopPropagation();
      setActive(null);
      if (event.target instanceof HTMLElement && event.target.hasAttribute("data-suggestion"))
        event.target.blur();
    },
    onBlur(event) {
      onBlur?.(event);
      if (!event.currentTarget.contains(event.relatedTarget)) setActive(null);
    },
    onPointerLeave(event) {
      onPointerLeave?.(event);
      if (!event.currentTarget.contains(document.activeElement)) setActive(null);
    },
  } satisfies InlineDiffProps;
}

function ReviewCardBody({
  segments,
  review,
  classic,
  hasLabel,
}: {
  segments: readonly DiffSegment[];
  review: Review;
  classic: boolean;
  hasLabel: boolean;
}) {
  const bar = <ReviewBar review={review} classic={classic} />;
  return (
    <div className={classic ? "rounded-3xl bg-card shadow-xs" : undefined}>
      {classic && bar}
      <ReviewText segments={segments} review={review} classic={classic} label={hasLabel} />
      {!classic && bar}
    </div>
  );
}

function ReviewCardError({ id, error }: { id: string; error: InlineDiffProps["error"] }) {
  if (!error) return null;
  return (
    <p id={id} role="alert" data-slot="inline-diff-error" className={inlineDiffVariants.error}>
      {error}
    </p>
  );
}

function resolveCardOptions(props: ReviewProps) {
  const {
    segments,
    label,
    surface = "clean",
    choices,
    defaultChoices,
    onChoicesChange,
    disabled = false,
    readOnly = false,
    error,
    labels,
    onChange,
    onDone,
    ref,
    className,
    ...rest
  } = props;
  const classic = surface === "classic";
  const hasLabel = label !== undefined && label !== null && label !== "";
  return {
    segments,
    label,
    surface,
    classic,
    hasLabel,
    disabled,
    readOnly,
    error,
    labels,
    rootClassName: cn(
      inlineDiffVariants.root,
      classic ? "rounded-4xl bg-muted p-1" : "rounded-xl p-0",
      disabled && "opacity-60",
      error && "ring-destructive",
      className,
    ),
    reviewInput: { ref, onChange, onDone, choices, defaultChoices, onChoicesChange },
    rest,
  };
}

function ReviewCard(props: ReviewProps) {
  const opts = resolveCardOptions(props);
  const text = useMemo(() => ({ ...DEFAULT_INLINE_DIFF_LABELS, ...opts.labels }), [opts.labels]);
  const root = useRef<HTMLFieldSetElement>(null);
  const review = useReview(opts.segments, root, {
    ...opts.reviewInput,
    labels: text,
    locked: opts.disabled || opts.readOnly,
  });
  const events = useDismiss(review, root, opts.rest);
  const ids = useId();
  return (
    <fieldset
      aria-labelledby={opts.hasLabel ? `${ids}-label` : undefined}
      aria-describedby={opts.error ? `${ids}-error` : undefined}
      aria-disabled={opts.disabled || undefined}
      {...opts.rest}
      {...events}
      ref={root}
      data-slot="inline-diff"
      data-surface={opts.surface}
      data-disabled={opts.disabled || undefined}
      data-readonly={opts.readOnly || undefined}
      data-invalid={opts.error ? true : undefined}
      className={opts.rootClassName}
    >
      <style>{diffMotion}</style>
      {opts.hasLabel && (
        <ReviewLabel id={`${ids}-label`} label={opts.label} classic={opts.classic} />
      )}
      <ReviewCardBody
        segments={opts.segments}
        review={review}
        classic={opts.classic}
        hasLabel={opts.hasLabel}
      />
      <ReviewCardError id={`${ids}-error`} error={opts.error} />
      <ReviewActions review={review} root={root} classic={opts.classic} />
      <output className="sr-only">{review.message}</output>
    </fieldset>
  );
}

export function InlineDiff({ original = "", suggested = "", changes, ...props }: InlineDiffProps) {
  const segments = useMemo(
    () => changes ?? diffWords(original, suggested),
    [changes, original, suggested],
  );
  const key = useMemo(() => JSON.stringify(segments), [segments]);
  return <ReviewCard key={key} {...props} segments={segments} />;
}
