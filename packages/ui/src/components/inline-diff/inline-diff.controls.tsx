import { cn } from "@matt-ui/utils";
import { Check, ChevronLeft, ChevronRight, Undo2, X } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import type { Review } from "./inline-diff.review.js";
import { inlineDiffVariants } from "./inline-diff.variants.js";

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

export function ReviewBar({ review, classic }: ControlProps) {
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

export function ReviewActions({ review, classic }: ControlProps) {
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
