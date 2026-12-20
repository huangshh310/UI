"use client";

import { cn } from "@matt-ui/utils";
import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";
import type { ReviewView } from "./self-review-loop.model.js";
import type { SelfReviewLoopItem } from "./self-review-loop.types.js";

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
  round?: SelfReviewLoopItem;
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
  rounds: readonly SelfReviewLoopItem[];
  maxRounds: number;
  threshold: number;
  writerColor: string;
  criticColor: string;
  latestScore: number | null;
  passed: boolean;
  view: ReviewView;
}

function CenterScoreBadge({
  latestScore,
  passed,
  view,
}: {
  latestScore: number | null;
  passed: boolean;
  view: ReviewView;
}) {
  return (
    <div
      className={cn(
        "absolute flex h-[68px] w-[68px] flex-col items-center justify-center rounded-full shadow-xs ring-1",
        passed ? "bg-card text-success ring-kept/45" : "bg-card text-card-foreground ring-border",
      )}
    >
      <span className="text-xl leading-5 font-semibold tracking-tight tabular-nums">
        {latestScore === null ? "—" : view.format(latestScore)}
      </span>
      <span className="mt-0.5 text-[10px] leading-3 text-muted-foreground">
        {passed ? view.labels.passed : view.labels.threshold(view.format(view.threshold))}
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

export function SpiralMeter(props: SpiralMeterProps) {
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
      <CenterScoreBadge latestScore={props.latestScore} passed={props.passed} view={props.view} />
    </div>
  );
}

export function MiniScoreRing({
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
