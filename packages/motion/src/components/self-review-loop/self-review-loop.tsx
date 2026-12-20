"use client";

import { cn } from "@matt-ui/utils";
import { MiniScoreRing, SpiralMeter } from "./self-review-loop.spiral.js";
import type { ReviewRound, SelfReviewLoopProps } from "./self-review-loop.types.js";
import { srlBody, srlFrame, srlHeader, srlRoot, srlRow } from "./self-review-loop.variants.js";

function AgentDotLegend({ name, color }: { name: string; color: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-card-foreground">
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

function formatStatusText(
  count: number,
  maxRounds: number,
  passed: boolean,
  exhausted: boolean,
  phase: string,
): string {
  if (passed) return `第 ${count} 轮通过`;
  if (exhausted) return `已达上限 ${maxRounds} 轮`;
  if (phase === "writing") return `第 ${count} 轮 · 起草中`;
  if (phase === "reviewing") return `第 ${count} 轮 · 评审中`;
  return `已完成 ${count} 轮`;
}

function findLastScored(rounds: readonly ReviewRound[]): ReviewRound | undefined {
  for (let i = rounds.length - 1; i >= 0; i -= 1) {
    const item = rounds[i];
    if (item && typeof item.score === "number") return item;
  }
  return undefined;
}

function resolveStatusSummary(
  rounds: readonly ReviewRound[],
  threshold: number,
  maxRounds: number,
) {
  const last = rounds.at(-1);
  const scored = findLastScored(rounds);
  const latestScore = scored?.score ?? null;
  const passed = latestScore !== null && latestScore >= threshold;
  const activePhase = last?.phase ?? "done";
  const exhausted = !passed && rounds.length >= maxRounds && activePhase === "done";
  return {
    latestScore,
    passed,
    exhausted,
    text: formatStatusText(rounds.length, maxRounds, passed, exhausted, activePhase),
  };
}

function formatRoundBody(round: ReviewRound, index: number): string {
  const phase = round.phase ?? "done";
  if (phase === "writing") return `正在起草第 ${index + 1} 稿…`;
  if (phase === "reviewing") return `正在评审第 ${index + 1} 稿…`;
  return round.critique ?? round.draft;
}

function RoundDeltaBadge({ score, prevScore }: { score?: number; prevScore?: number }) {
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
      {delta > 0 ? `+${delta}` : delta}
    </span>
  );
}

function RoundSlotRow(props: {
  round?: ReviewRound;
  index: number;
  prevScore?: number;
  threshold: number;
  criticColor: string;
}) {
  const { round, index, prevScore, threshold, criticColor } = props;
  if (!round) {
    return (
      <li aria-hidden="true" className="flex h-7 items-center px-2.5">
        <span className="h-2 w-3/5 rounded-full bg-muted/80" />
      </li>
    );
  }
  const passed = typeof round.score === "number" && round.score >= threshold;
  const titleTip = round.critique ? `${round.draft} · ${round.critique}` : round.draft;

  return (
    <li
      title={titleTip}
      className={cn(srlRow, passed ? "bg-kept/10 ring-1 ring-kept/25" : "bg-muted/50")}
    >
      <MiniScoreRing score={round.score} passed={passed} color={criticColor} />
      <span className="min-w-0 flex-1 truncate text-card-foreground">
        {formatRoundBody(round, index)}
      </span>
      <RoundDeltaBadge score={round.score} prevScore={prevScore} />
      {typeof round.score === "number" && (
        <span
          className={cn(
            "shrink-0 font-semibold tabular-nums",
            passed ? "text-success" : "text-card-foreground",
          )}
        >
          {round.score}
        </span>
      )}
    </li>
  );
}

function stripReviewProps(raw: SelfReviewLoopProps) {
  const {
    rounds: _r,
    writer: _w,
    critic: _c,
    threshold: _th,
    maxRounds: _mr,
    task: _t,
    title: _ti,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function resolveReviewConfig(raw: SelfReviewLoopProps) {
  const threshold = raw.threshold ?? 85;
  const maxRounds = Math.max(1, Math.min(12, raw.maxRounds ?? 5));
  const writer = raw.writer ?? { id: "writer", name: "起草代理" };
  const critic = raw.critic ?? { id: "critic", name: "评审代理" };
  return {
    threshold,
    maxRounds,
    writerName: writer.name,
    criticName: critic.name,
    writerColor: writer.color ?? "var(--ui-trail-strong)",
    criticColor: critic.color ?? "var(--ui-context-file)",
  };
}

function RoundsListPanel({
  rounds,
  cfg,
}: {
  rounds: SelfReviewLoopProps["rounds"];
  cfg: ReturnType<typeof resolveReviewConfig>;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2 rounded-xl bg-muted/35 p-3 ring-1 ring-border/60">
      <div className="flex items-center gap-3">
        <AgentDotLegend name={cfg.writerName} color={cfg.writerColor} />
        <AgentDotLegend name={cfg.criticName} color={cfg.criticColor} />
      </div>
      <ol aria-label="迭代轮次" className="m-0 flex list-none flex-col gap-1.5 p-0">
        {Array.from({ length: cfg.maxRounds }, (_, idx) => (
          <RoundSlotRow
            key={rounds[idx]?.id ?? `slot-${idx}`}
            round={rounds[idx]}
            index={idx}
            prevScore={idx > 0 ? rounds[idx - 1]?.score : undefined}
            threshold={cfg.threshold}
            criticColor={cfg.criticColor}
          />
        ))}
      </ol>
    </div>
  );
}

export function SelfReviewLoop(raw: SelfReviewLoopProps) {
  const cfg = resolveReviewConfig(raw);
  const summary = resolveStatusSummary(raw.rounds, cfg.threshold, cfg.maxRounds);
  const statusTone = summary.passed
    ? "text-success"
    : summary.exhausted
      ? "text-destructive"
      : "text-muted-foreground";

  return (
    <div
      {...stripReviewProps(raw)}
      data-slot="self-review-loop"
      data-surface={raw.surface ?? "clean"}
      className={cn(srlRoot, raw.className)}
    >
      <div className={srlFrame}>
        <div className={srlHeader}>
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="text-[13.5px] leading-5 font-semibold text-card-foreground">
              {raw.title ?? "自检闭环"}
            </span>
            {raw.task && <span className="truncate text-xs text-muted-foreground">{raw.task}</span>}
          </div>
          <span
            aria-live="polite"
            className={cn("shrink-0 text-xs font-medium tabular-nums", statusTone)}
          >
            {summary.text}
          </span>
        </div>
        <div className={srlBody}>
          <SpiralMeter
            rounds={raw.rounds}
            maxRounds={cfg.maxRounds}
            threshold={cfg.threshold}
            writerColor={cfg.writerColor}
            criticColor={cfg.criticColor}
            latestScore={summary.latestScore}
            passed={summary.passed}
          />
          <RoundsListPanel cfg={cfg} rounds={raw.rounds} />
        </div>
      </div>
    </div>
  );
}
