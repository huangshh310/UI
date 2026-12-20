// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "motion/react";
import { type ComponentProps, useId } from "react";

export const srlRoot = "group/srl @container/srl w-full font-sans text-card-foreground";

export const srlFrame = [
  "overflow-hidden rounded-2xl bg-card ring-1 ring-border shadow-xs",
  "group-data-[surface=classic]/srl:rounded-[18px] group-data-[surface=classic]/srl:bg-muted/80 group-data-[surface=classic]/srl:p-1.5",
].join(" ");

export const srlHeader = [
  "flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-3",
  "group-data-[surface=classic]/srl:border-b-0 group-data-[surface=classic]/srl:px-2.5 group-data-[surface=classic]/srl:pt-1.5 group-data-[surface=classic]/srl:pb-2.5",
].join(" ");

export const srlBody = [
  "flex flex-col items-center gap-4 p-4 @min-[30rem]/srl:flex-row @min-[30rem]/srl:items-stretch",
  "group-data-[surface=classic]/srl:rounded-xl group-data-[surface=classic]/srl:bg-card group-data-[surface=classic]/srl:ring-1 group-data-[surface=classic]/srl:ring-border/80",
].join(" ");

export const srlRow = [
  "flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs leading-4",
  "group-data-[surface=classic]/srl:rounded-full",
].join(" ");
export type ReviewPhase = "writing" | "reviewing" | "done";
export type SelfReviewSurface = "clean" | "classic";

export interface ReviewRound {
  id: string;
  draft: string;
  critique?: string;
  score?: number;
  phase?: ReviewPhase;
}

export interface ReviewAgent {
  id: string;
  name: string;
  color?: string;
}

export interface SelfReviewLoopProps extends Omit<ComponentProps<"div">, "children"> {
  rounds: readonly ReviewRound[];
  writer?: ReviewAgent;
  critic?: ReviewAgent;
  threshold?: number;
  maxRounds?: number;
  task?: string;
  title?: string;
  surface?: SelfReviewSurface;
}
function toRad(deg: number): number {
  return ((deg - 90) * Math.PI) / 180;
}

function pointOnCircle(cx: number, cy: number, r: number, deg: number) {
  return {
    x: cx + r * Math.cos(toRad(deg)),
    y: cy + r * Math.sin(toRad(deg)),
  };
}

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const p1 = pointOnCircle(cx, cy, r, startDeg);
  const p2 = pointOnCircle(cx, cy, r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${large} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
}

interface SpiralRingProps {
  r: number;
  round?: ReviewRound;
  writerColor: string;
  criticColor: string;
  isFinalPass: boolean;
  isActive: boolean;
  reduced: boolean;
  gradId: string;
}

function ArcSegment({
  path,
  stroke,
  dot,
  isActive,
  showSpark,
}: {
  path: string;
  stroke: string;
  dot: { x: number; y: number };
  isActive: boolean;
  showSpark: boolean;
}) {
  return (
    <>
      <path
        d={path}
        fill="none"
        stroke={stroke}
        strokeWidth="2.1"
        strokeLinecap="round"
        opacity={isActive ? 1 : 0.78}
      />
      <circle cx={dot.x} cy={dot.y} r="2.2" fill={stroke} />
      {showSpark && (
        <motion.path
          d={path}
          fill="none"
          stroke="white"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeDasharray="18 280"
          initial={{ strokeDashoffset: 298 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
        />
      )}
    </>
  );
}

function resolveRingTone(p: SpiralRingProps) {
  const phase = p.round?.phase ?? "done";
  const animated = p.isActive && !p.reduced;
  return {
    hasRound: Boolean(p.round),
    showCritic: Boolean(p.round && phase !== "writing"),
    wStroke: p.isFinalPass ? "var(--ui-kept)" : p.writerColor,
    cStroke: p.isFinalPass ? "var(--ui-kept)" : p.criticColor,
    wSpark: animated && phase === "writing",
    cSpark: animated && phase === "reviewing",
  };
}

function SpiralRing(p: SpiralRingProps) {
  const t = resolveRingTone(p);
  return (
    <g>
      <circle
        cx="96"
        cy="96"
        r={p.r + 5.5}
        fill={`url(#${p.gradId})`}
        opacity={t.hasRound ? 0.85 : 0.4}
      />
      <circle
        cx="96"
        cy="96"
        r={p.r}
        fill="none"
        stroke="var(--ui-border)"
        strokeWidth="1"
        opacity="0.55"
      />
      {t.hasRound && (
        <ArcSegment
          dot={pointOnCircle(96, 96, p.r, 0)}
          isActive={p.isActive}
          path={arcPath(96, 96, p.r, 4, 176)}
          showSpark={t.wSpark}
          stroke={t.wStroke}
        />
      )}
      {t.showCritic && (
        <ArcSegment
          dot={pointOnCircle(96, 96, p.r, 180)}
          isActive={p.isActive}
          path={arcPath(96, 96, p.r, 184, 356)}
          showSpark={t.cSpark}
          stroke={t.cStroke}
        />
      )}
    </g>
  );
}

interface SpiralMeterProps {
  rounds: readonly ReviewRound[];
  maxRounds: number;
  threshold: number;
  writerColor: string;
  criticColor: string;
  latestScore: number | null;
  passed: boolean;
}

function CenterScoreBadge({
  latestScore,
  passed,
  threshold,
}: {
  latestScore: number | null;
  passed: boolean;
  threshold: number;
}) {
  return (
    <div
      className={cn(
        "absolute flex h-[68px] w-[68px] flex-col items-center justify-center rounded-full shadow-xs ring-1",
        passed ? "bg-card text-success ring-kept/45" : "bg-card text-card-foreground ring-border",
      )}
    >
      <span className="text-xl leading-5 font-semibold tracking-tight tabular-nums">
        {latestScore ?? "—"}
      </span>
      <span className="mt-0.5 text-[10px] leading-3 text-muted-foreground">
        {passed ? "已通过" : `阈值 ${threshold}`}
      </span>
    </div>
  );
}

function SpiralDiscDefs({ gradId }: { gradId: string }) {
  return (
    <defs>
      <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="var(--ui-card)" stopOpacity="0.95" />
        <stop offset="100%" stopColor="var(--ui-muted)" stopOpacity="0.7" />
      </linearGradient>
    </defs>
  );
}

function SpiralMeter(props: SpiralMeterProps) {
  const reduced = Boolean(useReducedMotion());
  const gradId = `${useId().replaceAll(":", "")}-disc`;
  const slots = Math.max(1, Math.min(8, props.maxRounds));
  const stepR = 40 / Math.max(slots, 3);
  const lastIdx = props.rounds.length - 1;
  const lastR = 84 - Math.max(0, lastIdx) * stepR;

  return (
    <div
      aria-hidden="true"
      className="relative flex h-[192px] w-[192px] shrink-0 items-center justify-center"
    >
      <svg width="192" height="192" viewBox="0 0 192 192" className="overflow-visible">
        <SpiralDiscDefs gradId={gradId} />
        {Array.from({ length: slots }, (_, idx) => (
          <SpiralRing
            key={idx}
            criticColor={props.criticColor}
            gradId={gradId}
            isActive={idx === lastIdx}
            isFinalPass={props.passed && idx === lastIdx}
            r={84 - idx * stepR}
            reduced={reduced}
            round={props.rounds[idx]}
            writerColor={props.writerColor}
          />
        ))}
        {props.passed && lastIdx >= 0 && (
          <line
            x1="96"
            y1={96 - lastR}
            x2="96"
            y2="62"
            stroke="var(--ui-kept)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        )}
      </svg>
      <CenterScoreBadge
        latestScore={props.latestScore}
        passed={props.passed}
        threshold={props.threshold}
      />
    </div>
  );
}

function MiniScoreRing({
  score,
  passed,
  color,
}: {
  score?: number;
  passed: boolean;
  color: string;
}) {
  const pct = Math.max(0, Math.min(100, score ?? 0)) / 100;
  const r = 5.5;
  const c = 2 * Math.PI * r;
  return (
    <svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" className="shrink-0">
      <circle cx="8" cy="8" r={r} fill="none" stroke="var(--ui-border)" strokeWidth="1.6" />
      <circle
        cx="8"
        cy="8"
        r={r}
        fill="none"
        stroke={passed ? "var(--ui-kept)" : color}
        strokeWidth="1.8"
        strokeDasharray={`${pct * c} ${c}`}
        strokeLinecap="round"
        transform="rotate(-90 8 8)"
      />
    </svg>
  );
}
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
