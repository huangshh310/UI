// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Button as DiffButton } from "@base-ui/react/button";
import { Check, ChevronLeft, ChevronRight, Undo2, X } from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type Ref,
  type RefObject,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const inlineDiffVariants = {
  root: "@container relative mx-auto box-border w-full min-w-0 bg-card font-sans text-[15px] leading-6 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border",
  label:
    "flex items-center gap-2 px-[18px] pt-4 text-sm leading-5 text-muted-foreground [overflow-wrap:anywhere]",
  body: "m-0 px-[18px] pb-5 leading-[1.7] whitespace-pre-wrap [overflow-wrap:anywhere]",
  suggestion:
    "cursor-pointer rounded-sm box-decoration-clone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[active=true]:outline-2 data-[active=true]:outline-offset-2 data-[active=true]:outline-trail",
  remove:
    "rounded-sm bg-destructive/10 box-decoration-clone px-0.5 py-0.5 text-muted-foreground line-through decoration-destructive",
  insert: "rounded-sm bg-kept/12 box-decoration-clone px-0.5 py-0.5 no-underline",
  toolbar:
    "flex min-h-[50px] flex-wrap items-center justify-between gap-2 px-2.5 py-2 text-sm leading-5 @min-[360px]:pl-[18px]",
  button:
    "m-0 inline-flex min-h-8 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 px-2 py-1 font-sans text-sm leading-5 font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] motion-safe:transition-colors motion-safe:duration-(--ui-duration-fast) pointer-coarse:min-h-11 @min-[360px]:px-3",
  primary: "bg-card-foreground text-card hover:bg-card-foreground/85",
  secondary: "bg-card text-card-foreground shadow-xs ring-1 ring-border hover:bg-muted",
  arrow:
    "hidden size-8 bg-transparent !px-0 text-muted-foreground hover:bg-muted hover:text-foreground @min-[360px]:inline-flex pointer-coarse:size-11",
  popover:
    "absolute z-(--ui-z-popover) flex max-w-full -translate-y-full items-center gap-1 rounded-xl p-1 shadow-lg ring-1 ring-border after:absolute after:inset-x-0 after:top-full after:h-2",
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
  ComponentProps<"div">,
  "children" | "ref" | "onChange"
> {
  original?: string;
  suggested?: string;
  changes?: readonly DiffSegment[];
  label?: string;
  surface?: "clean" | "classic";
  onChange?: (text: string) => void;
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
        aria-label="上一条建议"
        className={cn(styles.button, styles.arrow)}
        onClick={() => move(review, -1)}
      >
        <ChevronLeft size={16} aria-hidden />
      </button>
      <button
        type="button"
        aria-label="下一条建议"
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
        <span className="@max-[265px]:sr-only">条建议</span>
      </span>
      <div className="flex items-center gap-1">
        <Navigation review={review} />
        <button
          type="button"
          className={cn(styles.button, styles.secondary, "mr-1")}
          onClick={review.rejectAll}
        >
          全部拒绝
        </button>
        <button
          type="button"
          className={cn(styles.button, styles.primary)}
          onClick={review.acceptAll}
        >
          全部采纳
        </button>
      </div>
    </>
  );
}

function ReviewBar({ review, classic }: ControlProps) {
  if (!review.choices.length) return null;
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
            已审阅全部修改
          </span>
          <button
            type="button"
            data-diff-undo
            className={cn(styles.button, styles.secondary)}
            onClick={review.undo}
          >
            <Undo2 size={15} aria-hidden className="text-muted-foreground" />
            撤销
          </button>
        </>
      ) : (
        <PendingTools review={review} classic={classic} />
      )}
    </div>
  );
}

function useActionPosition({ root, active }: Review) {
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

function ReviewActions({ review, classic }: ControlProps) {
  const panel = useActionPosition(review);
  const { active, accept, reject } = review;
  if (active === null) return null;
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
        aria-label="采纳"
        onClick={() => accept(active)}
        className={cn(styles.button, classic ? darkButton : styles.primary)}
      >
        <Check size={15} aria-hidden />
        采纳
        <kbd aria-hidden className={styles.hint}>
          Y
        </kbd>
      </button>
      <button
        type="button"
        tabIndex={-1}
        aria-label="拒绝"
        onClick={() => reject(active)}
        className={cn(styles.button, classic ? darkButton : styles.secondary)}
      >
        <X size={15} aria-hidden />
        拒绝
        <kbd aria-hidden className={styles.hint}>
          N
        </kbd>
      </button>
    </div>
  );
}
type Revision = { indices: number[]; accepted: boolean };
type Decision = boolean | undefined;
type ReviewOptions = Pick<InlineDiffProps, "onChange" | "onDone" | "ref">;
interface ReviewState {
  choices: Decision[];
  pending: number[];
  message: string;
}
interface Review extends ReviewState, InlineDiffHandle {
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

function useReview(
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
type Edit = Extract<DiffSegment, { type: "change" }>;

function describeEdit({ remove, insert }: Edit) {
  const old = remove.trim() || "空白";
  const replacement = insert.trim() || "空白";
  if (!insert) return `删除“${old}”`;
  if (!remove) return `插入“${replacement}”`;
  return `替换：“${old}” → “${replacement}”`;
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
  if (choice !== undefined) return <ResolvedEdit edit={edit} accepted={choice} />;
  const { insert, remove } = edit;
  const show = () => review.setActive(index);
  const name = `第 ${index + 1} 条建议，共 ${review.choices.length} 条。${describeEdit(edit)}`;
  return (
    <DiffButton
      nativeButton={false}
      render={<span />}
      data-suggestion={index}
      aria-label={name}
      aria-description="按 Y 采纳，按 N 拒绝"
      data-active={review.active === index}
      className={inlineDiffVariants.suggestion}
      onFocus={show}
      onClick={show}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") show();
      }}
      onKeyDown={(event) => handleKey(event, review, index)}
    >
      {remove && (
        <del className={cn(inlineDiffVariants.remove, classic && "text-destructive")}>{remove}</del>
      )}
      {remove && insert && " "}
      {insert && (
        <ins className={cn(inlineDiffVariants.insert, classic && "text-success")}>{insert}</ins>
      )}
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
  label?: string;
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

function useDismiss(review: Review, { onBlur, onKeyDown, onPointerLeave }: InlineDiffProps) {
  const { active, setActive, root } = review;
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

function ReviewCard({
  segments,
  label,
  surface = "clean",
  onChange,
  onDone,
  ref,
  className,
  ...props
}: ReviewProps) {
  const review = useReview(segments, { ref, onChange, onDone });
  const { root, message } = review;
  const events = useDismiss(review, props);
  const classic = surface === "classic";
  const bar = <ReviewBar review={review} classic={classic} />;
  const shell = classic ? "rounded-4xl bg-muted p-1" : "rounded-xl";
  return (
    <div
      {...props}
      {...events}
      ref={root}
      data-slot="inline-diff"
      data-surface={surface}
      className={cn(inlineDiffVariants.root, shell, className)}
    >
      <style>{diffMotion}</style>
      {label && (
        <div className={cn(inlineDiffVariants.label, classic && "px-3 pt-1 pb-1.5 text-xs")}>
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            className={cn("size-4 shrink-0 fill-current", !classic && "text-trail")}
          >
            <path d="M7 1Q7.5 6 12 6.5Q7.5 7 7 12Q6.5 7 2 6.5Q6.5 6 7 1M13 10Q13.2 12.2 15.5 12.5Q13.2 12.8 13 15Q12.8 12.8 10.5 12.5Q12.8 12.2 13 10" />
          </svg>
          {label}
        </div>
      )}
      <div className={classic ? "rounded-3xl bg-card shadow-xs" : undefined}>
        {classic && bar}
        <ReviewText segments={segments} review={review} classic={classic} label={label} />
        {!classic && bar}
      </div>
      <ReviewActions review={review} classic={classic} />
      <output className="sr-only">{message}</output>
    </div>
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
