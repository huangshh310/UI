"use client";

import { cn } from "@matt-ui/utils";
import type { ReviewRound } from "./self-review-loop.types.js";

function toRad(deg: number): number {
  return ((deg - 90) * Math.PI) / 180;
}

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const x1 = cx + r * Math.cos(toRad(startDeg));
  const y1 = cy + r * Math.sin(toRad(startDeg));
  const x2 = cx + r * Math.cos(toRad(endDeg));
  const y2 = cy + r * Math.sin(toRad(endDeg));
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

interface SpiralRingProps {
  r: number;
  round?: ReviewRound;
  writerColor: string;
  criticColor: string;
  isFinalPass: boolean;
}

function SpiralRing({ r, round, writerColor, criticColor, isFinalPass }: SpiralRingProps) {
  const phase = round?.phase ?? "done";
  const showCritic = Boolean(round && phase !== "writing");
  return (
    <g>
      <circle
        cx="88"
        cy="88"
        r={r}
        fill="none"
        stroke="var(--ui-border)"
        strokeWidth="1"
        opacity="0.55"
      />
      {round && (
        <path
          d={arcPath(88, 88, r, 0, 178)}
          fill="none"
          stroke={isFinalPass ? "var(--ui-kept)" : writerColor}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      )}
      {showCritic && (
        <path
          d={arcPath(88, 88, r, 182, 354)}
          fill="none"
          stroke={isFinalPass ? "var(--ui-kept)" : criticColor}
          strokeWidth="2.1"
          strokeLinecap="round"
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

export function SpiralMeter(props: SpiralMeterProps) {
  const slots = Math.max(1, Math.min(12, props.maxRounds));
  const stepR = 38 / Math.max(slots, 3);
  return (
    <div
      aria-hidden="true"
      className="relative flex h-[176px] w-[176px] shrink-0 items-center justify-center"
    >
      <svg width="176" height="176" viewBox="0 0 176 176" className="overflow-visible">
        {Array.from({ length: slots }, (_, idx) => (
          <SpiralRing
            key={idx}
            r={78 - idx * stepR}
            round={props.rounds[idx]}
            writerColor={props.writerColor}
            criticColor={props.criticColor}
            isFinalPass={props.passed && idx === props.rounds.length - 1}
          />
        ))}
      </svg>
      <div
        className={cn(
          "absolute flex h-[64px] w-[64px] flex-col items-center justify-center rounded-full ring-1",
          props.passed
            ? "bg-kept/15 text-success ring-kept/35"
            : "bg-muted/60 text-card-foreground ring-border",
        )}
      >
        <span className="text-lg leading-5 font-semibold tabular-nums">
          {props.latestScore ?? "—"}
        </span>
        <span className="text-[10px] leading-3.5 text-muted-foreground">
          {props.passed ? "已通过" : `阈值 ${props.threshold}`}
        </span>
      </div>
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
