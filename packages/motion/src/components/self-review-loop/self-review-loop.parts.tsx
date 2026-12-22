"use client";

/**
 * SelfReviewLoop 的轮次列表部件：代理图例、轮次行与分值增量。
 */
import { cn } from "@matt-ui/utils";
import { formatRoundBody, type ReviewView } from "./self-review-loop.model.js";
import { MiniScoreRing } from "./self-review-loop.spiral.js";
import type { SelfReviewLoopBaseProps, SelfReviewLoopItem } from "./self-review-loop.types.js";
import { srlRow } from "./self-review-loop.variants.js";

function AgentDotLegend({ name, color }: { name: string; color: string }) {
  return (
    <span
      data-slot="self-review-loop-agent"
      className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-card-foreground"
    >
      <span aria-hidden="true" className="grid h-2.5 w-2.5 grid-cols-2 gap-[1px]">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            style={{ backgroundColor: color, opacity: i % 2 === 0 ? 1 : 0.45 }}
            className="rounded-[1px]"
          />
        ))}
      </span>
      <span>{name}</span>
    </span>
  );
}

function RoundDeltaBadge({
  score,
  prevScore,
  format,
}: {
  score?: number;
  prevScore?: number;
  format: (value: number) => string;
}) {
  if (typeof score !== "number" || typeof prevScore !== "number") return null;
  const delta = Number((score - prevScore).toFixed(1));
  if (delta === 0) return null;
  return (
    <span
      className={cn(
        "shrink-0 text-[11px] font-medium tabular-nums",
        delta > 0 ? "text-success" : "text-destructive",
      )}
    >
      {delta > 0 ? `+${format(delta)}` : `-${format(-delta)}`}
    </span>
  );
}

interface RoundRowProps {
  round: SelfReviewLoopItem;
  index: number;
  prevScore?: number;
  view: ReviewView;
  onRoundSelect?: SelfReviewLoopBaseProps["onRoundSelect"];
}

function RoundRowContent({
  round,
  index,
  prevScore,
  view,
  passed,
}: RoundRowProps & { passed: boolean }) {
  return (
    <>
      <MiniScoreRing score={round.score} passed={passed} color={view.criticColor} />
      <span className="min-w-0 flex-1 truncate text-left text-card-foreground">
        {formatRoundBody(round, index, view.labels)}
      </span>
      <RoundDeltaBadge score={round.score} prevScore={prevScore} format={view.format} />
      {typeof round.score === "number" && (
        <span
          className={cn(
            "shrink-0 font-semibold tabular-nums",
            passed ? "text-success" : "text-card-foreground",
          )}
        >
          {view.format(round.score)}
        </span>
      )}
    </>
  );
}

function RoundRow(props: RoundRowProps) {
  const { round, index, view, onRoundSelect } = props;
  const passed = typeof round.score === "number" && round.score >= view.threshold;
  const titleTip = round.critique ? `${round.draft} · ${round.critique}` : round.draft;
  const tone = passed ? "bg-kept/10 ring-1 ring-kept/25" : "bg-muted/50";
  if (!onRoundSelect) {
    return (
      <li title={titleTip} data-slot="self-review-loop-round" className={cn(srlRow, tone)}>
        <RoundRowContent {...props} passed={passed} />
      </li>
    );
  }
  return (
    <li data-slot="self-review-loop-round" className="flex">
      <button
        type="button"
        title={titleTip}
        onClick={() => onRoundSelect(round, index)}
        className={cn(
          srlRow,
          tone,
          "w-full cursor-pointer border-0 font-sans outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        )}
      >
        <RoundRowContent {...props} passed={passed} />
      </button>
    </li>
  );
}

const PlaceholderRow = () => (
  <li aria-hidden="true" className="flex h-7 items-center px-2.5">
    <span className="h-2 w-3/5 rounded-full bg-muted/80" />
  </li>
);

export function RoundsListPanel({
  rounds,
  view,
  onRoundSelect,
}: {
  rounds: readonly SelfReviewLoopItem[];
  view: ReviewView;
  onRoundSelect?: SelfReviewLoopBaseProps["onRoundSelect"];
}) {
  const slots = Math.max(view.maxRounds, rounds.length);
  return (
    <div
      data-slot="self-review-loop-rounds"
      className="flex min-w-0 flex-1 flex-col gap-2 rounded-xl bg-muted/35 p-3 ring-1 ring-border/60"
    >
      <div className="flex items-center gap-3">
        <AgentDotLegend name={view.writerName} color={view.writerColor} />
        <AgentDotLegend name={view.criticName} color={view.criticColor} />
      </div>
      <ol aria-label={view.labels.roundList} className="m-0 flex list-none flex-col gap-1.5 p-0">
        {Array.from({ length: slots }, (_, idx) => {
          const round = rounds[idx];
          if (!round) return <PlaceholderRow key={`slot-${idx}`} />;
          return (
            <RoundRow
              key={round.id}
              round={round}
              index={idx}
              prevScore={idx > 0 ? rounds[idx - 1]?.score : undefined}
              view={view}
              onRoundSelect={onRoundSelect}
            />
          );
        })}
      </ol>
    </div>
  );
}
