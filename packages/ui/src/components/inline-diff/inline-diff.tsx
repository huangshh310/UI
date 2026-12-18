"use client";

import { Button as DiffButton } from "@base-ui/react/button";
import { cn } from "@matt-ui/utils";
import { useEffect, useMemo, type KeyboardEvent } from "react";
import { diffWords } from "./diff-words.js";
import { ReviewActions, ReviewBar } from "./inline-diff.controls.js";
import { useReview, type Review } from "./inline-diff.review.js";
import type { DiffSegment, InlineDiffProps } from "./inline-diff.types.js";
import { diffMotion, inlineDiffVariants } from "./inline-diff.variants.js";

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
