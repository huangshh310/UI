"use client";

/**
 * InlineDiff：在段落内逐项审阅改写建议。
 * 审阅决定支持受控（choices / onChoicesChange）与非受控（defaultChoices），
 * 文案经 labels 覆盖，支持禁用、只读与错误提示；草稿经 onChange / onDone 交给使用者。
 */
import { Button as DiffButton } from "@base-ui/react/button";
import { cn } from "@matt-ui/utils";
import { useEffect, useId, useMemo, useRef, type KeyboardEvent, type RefObject } from "react";
import { diffWords } from "./diff-words.js";
import { ReviewActions, ReviewBar, ReviewLabel } from "./inline-diff.controls.js";
import { DEFAULT_INLINE_DIFF_LABELS } from "./inline-diff.model.js";
import { useReview, type Review } from "./inline-diff.review.js";
import type { DiffSegment, InlineDiffLabels, InlineDiffProps } from "./inline-diff.types.js";
import { diffMotion, inlineDiffVariants } from "./inline-diff.variants.js";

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
