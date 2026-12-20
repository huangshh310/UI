import { Repeat } from "lucide-react";
import { cn } from "@matt-ui/utils";
import type { RuleRow } from "./feedback-memory.model.js";
import type { FeedbackMemoryBaseProps, FeedbackMemoryLabels } from "./feedback-memory.types.js";
import { memoryBadge, memoryButton, memoryCard, memoryPort } from "./feedback-memory.variants.js";

function Strength({ count }: { count: number }) {
  return (
    <span aria-hidden className="flex h-3.5 shrink-0 gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={cn(
            "w-[3px] rounded-full bg-current transition-colors duration-(--ui-duration-normal)",
            n > count && "bg-foreground/10",
          )}
        />
      ))}
    </span>
  );
}
function Topic({ label }: { label: string }) {
  return (
    <span title={label} className={cn(memoryBadge, "min-w-0 bg-current/15")}>
      <span className="text-[color-mix(in_srgb,currentColor_52%,var(--color-card-foreground))]">
        {label}
      </span>
    </span>
  );
}

/** 规则卡片的审核出口：未提供的回调不渲染对应按钮 */
export type RuleReview = Pick<FeedbackMemoryBaseProps, "onKeep" | "onForget">;

interface RuleCardProps {
  row: RuleRow;
  review: RuleReview;
  labels: FeedbackMemoryLabels;
}
function RuleUsage({ used, labels }: { used?: number; labels: FeedbackMemoryLabels }) {
  const usage = used ? labels.used(used) : labels.notUsed;
  return (
    <span className="ml-auto flex min-w-0 items-center gap-1 text-muted-foreground" title={usage}>
      {!!used && (
        <Repeat
          aria-hidden
          size={14}
          strokeWidth={1.5}
          className="shrink-0 @max-[280px]/memory:hidden @min-[560px]/memory:@max-[600px]/memory:hidden"
        />
      )}
      <span className="truncate">{usage}</span>
    </span>
  );
}

function ReviewActions({ id, review, labels }: { id: string } & Omit<RuleCardProps, "row">) {
  const { onKeep, onForget } = review;
  return (
    <>
      {onKeep && (
        <button
          type="button"
          data-slot="feedback-memory-keep"
          className={cn(
            memoryButton,
            "ml-auto bg-foreground text-background hover:bg-foreground/85 active:bg-foreground/80",
          )}
          onClick={() => onKeep(id)}
        >
          {labels.keep}
        </button>
      )}
      {onForget && (
        <button
          type="button"
          data-slot="feedback-memory-forget"
          className={cn(memoryButton, !onKeep && "ml-auto")}
          onClick={() => onForget(id)}
        >
          {labels.forget}
        </button>
      )}
    </>
  );
}

function RuleDetails({ row, review, labels }: RuleCardProps) {
  const { rule, count, pending } = row;
  const corrections = labels.corrections(count);
  return (
    <div className="flex min-w-0 items-center gap-1.5 text-xs leading-[18px]">
      {rule.topic && <Topic label={rule.topic} />}
      {pending ? (
        <>
          <span className="sr-only">{corrections}</span>
          <span className="truncate text-muted-foreground">{labels.newRule}</span>
          <ReviewActions id={rule.id} review={review} labels={labels} />
        </>
      ) : (
        <>
          <span className="min-w-0 truncate text-muted-foreground" title={corrections}>
            {corrections}
          </span>
          <RuleUsage used={rule.used} labels={labels} />
        </>
      )}
    </div>
  );
}
export function RuleCard({ row, review, labels }: RuleCardProps) {
  const { rule, tone, count, pending } = row;
  return (
    <li
      data-slot="feedback-memory-rule"
      data-state={pending ? "new" : "kept"}
      style={{ color: rule.color }}
      className={cn(
        memoryCard,
        tone,
        "gap-1 bg-card pl-3.5 shadow-xs ring-1 ring-border dark:bg-foreground/5",
        pending &&
          "gap-0.5 motion-safe:animate-[memory-rule-in_calc(var(--ui-duration-slow)*3)_ease-out]",
      )}
    >
      {count > 0 && <span aria-hidden className={cn(memoryPort, "-left-[3px]")} />}
      <div className="flex min-w-0 items-center justify-between gap-2.5">
        <span className="truncate font-medium text-card-foreground" title={rule.text}>
          {rule.text}
        </span>
        <Strength count={count} />
      </div>
      <RuleDetails row={row} review={review} labels={labels} />
    </li>
  );
}
