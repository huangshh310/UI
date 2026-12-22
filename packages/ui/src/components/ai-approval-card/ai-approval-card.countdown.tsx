"use client";

/**
 * AiApprovalCard 倒计时徽标：环形进度 + tabular-nums 秒数，hover 暂停时显示暂停指示；
 * 归零后替换为过期徽标。
 */
import { cn } from "@matt-ui/utils";
import { Clock, Pause } from "lucide-react";

const RADIUS = 7;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const RingTrack = () => (
  <circle
    cx="9"
    cy="9"
    r={RADIUS}
    fill="none"
    strokeWidth="2"
    className="stroke-border/70 dark:stroke-white/15"
  />
);

const RingProgress = ({ ratio }: { ratio: number }) => (
  <circle
    cx="9"
    cy="9"
    r={RADIUS}
    fill="none"
    strokeWidth="2"
    strokeLinecap="round"
    strokeDasharray={CIRCUMFERENCE}
    strokeDashoffset={CIRCUMFERENCE * (1 - ratio)}
    className="stroke-warning transition-[stroke-dashoffset] duration-(--ui-duration-slow) ease-linear motion-reduce:transition-none"
  />
);

const CountdownText = ({ remaining }: { remaining: number }) => (
  <span className="font-mono text-[11px] font-medium leading-none tabular-nums">
    {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}
  </span>
);

const PauseMark = ({ paused }: { paused: boolean }) => (
  <Pause
    aria-hidden="true"
    className={cn(
      "size-3 transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none",
      paused ? "opacity-100" : "opacity-0",
    )}
  />
);

export const CountdownChip = ({
  remaining,
  total,
  paused,
}: {
  remaining: number;
  total: number;
  paused: boolean;
}) => (
  <span
    data-slot="ai-approval-countdown"
    data-paused={paused || undefined}
    className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2 py-1 text-muted-foreground"
  >
    <svg aria-hidden="true" viewBox="0 0 18 18" className="size-4 -rotate-90">
      <RingTrack />
      <RingProgress ratio={total > 0 ? remaining / total : 0} />
    </svg>
    <CountdownText remaining={remaining} />
    <PauseMark paused={paused} />
  </span>
);

/** 倒计时归零后的过期徽标 */
export const ExpiredChip = ({ label }: { label: string }) => (
  <span
    data-slot="ai-approval-countdown"
    data-expired="true"
    className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-muted-foreground"
  >
    <Clock aria-hidden="true" className="size-3" />
    <span className="text-[11px] font-medium leading-none">{label}</span>
  </span>
);
