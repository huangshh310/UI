"use client";

import { motion } from "motion/react";
import { clampTaskProgress } from "./agent-task-queue.a-model.js";
import type { AgentTaskQueueLabels } from "./agent-task-queue.types.js";
import { ATQ_GLYPH_SPRING } from "./agent-task-queue.variants.js";

const RING_RADIUS = 6.5;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function ProgressRingSvg({ progress }: { progress?: number }) {
  const hasValue = progress !== undefined;
  const dashOffset = hasValue ? RING_CIRCUMFERENCE * (1 - progress) : undefined;
  return (
    <svg
      width={13}
      height={13}
      viewBox="0 0 16 16"
      aria-hidden="true"
      data-slot="atq-progress-ring"
      data-progress={hasValue ? String(Math.round(progress * 100)) : "indeterminate"}
      className="block size-[13px] shrink-0"
    >
      <circle
        cx={8}
        cy={8}
        r={RING_RADIUS}
        fill="none"
        stroke="var(--ui-border-strong)"
        strokeWidth={1.6}
      />
      <circle
        cx={8}
        cy={8}
        r={RING_RADIUS}
        fill="none"
        stroke="var(--ui-signal)"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeDasharray={hasValue ? RING_CIRCUMFERENCE : "12 29"}
        strokeDashoffset={dashOffset}
        transform={hasValue ? "rotate(-90 8 8)" : undefined}
        data-slot={hasValue ? undefined : "atq-spin"}
        className="transition-[stroke-dashoffset] duration-(--ui-duration-normal) motion-reduce:transition-none"
      />
    </svg>
  );
}

function DoneCheckSvg({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <motion.span
      data-slot="atq-progress-done"
      initial={reducedMotion ? false : { scale: 0.72, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={reducedMotion ? { duration: 0 } : ATQ_GLYPH_SPRING}
      className="inline-flex size-[13px] shrink-0 items-center justify-center"
    >
      <svg
        width={13}
        height={13}
        viewBox="0 0 16 16"
        aria-hidden="true"
        className="block size-full"
      >
        <circle cx={8} cy={8} r={7.5} fill="var(--ui-kept, #22a55b)" />
        <path
          d="M4.8 8.2 7 10.4 11.4 5.8"
          fill="none"
          stroke="var(--ui-success-foreground)"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </motion.span>
  );
}

function ActiveCardStatus({
  progress,
  held,
  labels,
  reducedMotion,
}: {
  progress?: number;
  held: boolean;
  labels: AgentTaskQueueLabels;
  reducedMotion: boolean;
}) {
  const ratio = clampTaskProgress(progress);
  const done = ratio !== undefined && ratio >= 1;
  return (
    <span data-slot="atq-card-status" className="inline-flex min-w-0 items-center gap-1.5">
      {done ? <DoneCheckSvg reducedMotion={reducedMotion} /> : <ProgressRingSvg progress={ratio} />}
      <span
        data-slot={!done && !held ? "atq-shimmer" : "atq-status-text"}
        className={
          done ? "truncate font-medium text-success" : "truncate font-medium text-muted-foreground"
        }
      >
        {done ? labels.completed : labels.workingNow}
      </span>
    </span>
  );
}

function UpNextCardStatus({ label }: { label: string }) {
  return (
    <span data-slot="atq-card-status" className="inline-flex min-w-0 items-center gap-1.5">
      <svg
        width={13}
        height={13}
        viewBox="0 0 16 16"
        aria-hidden="true"
        data-slot="atq-status-next"
        className="block size-[13px] shrink-0"
      >
        <circle cx={8} cy={8} r={6} fill="none" stroke="var(--ui-signal)" strokeWidth={1.5} />
        <path d="M8 2 A6 6 0 0 0 8 14 Z" fill="var(--ui-signal)" />
      </svg>
      <span data-slot="atq-status-text" className="truncate font-medium text-signal">
        {label}
      </span>
    </span>
  );
}

function QueuedCardStatus({ label }: { label: string }) {
  return (
    <span data-slot="atq-card-status" className="inline-flex min-w-0 items-center gap-1.5">
      <svg
        width={13}
        height={13}
        viewBox="0 0 16 16"
        aria-hidden="true"
        data-slot="atq-status-queued"
        className="block size-[13px] shrink-0"
      >
        <circle
          cx={8}
          cy={8}
          r={6}
          fill="none"
          stroke="var(--ui-muted-foreground)"
          strokeWidth={1.4}
          strokeDasharray="2.6 2.4"
          strokeLinecap="round"
        />
      </svg>
      <span data-slot="atq-status-text" className="truncate text-muted-foreground">
        {label}
      </span>
    </span>
  );
}

export interface TaskCardStatusProps {
  index: number;
  progress?: number;
  held: boolean;
  labels: AgentTaskQueueLabels;
  reducedMotion: boolean;
}

export function TaskCardStatus({
  index,
  progress,
  held,
  labels,
  reducedMotion,
}: TaskCardStatusProps) {
  if (index === 0) {
    return (
      <ActiveCardStatus
        progress={progress}
        held={held}
        labels={labels}
        reducedMotion={reducedMotion}
      />
    );
  }
  if (index === 1) return <UpNextCardStatus label={labels.upNext} />;
  return <QueuedCardStatus label={labels.queuedAt(index)} />;
}
