"use client";

import {
  CreditCard,
  Database,
  FileText,
  Mail,
  MessageSquare,
  Package,
  ShieldCheck,
  Terminal,
  Wrench,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo } from "react";
import { buildTaskQueuePixelGrid } from "./agent-task-queue.a-model.js";
import type { TaskQueueAgent, TaskQueueJobIcon } from "./agent-task-queue.types.js";
import { ATQ_DIGIT_DURATION, ATQ_STAGE_EASE } from "./agent-task-queue.variants.js";

const PIXEL_COORDS = [1.8, 6.2, 10.6] as const;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export interface TaskQueuePixelMarkProps {
  agent?: TaskQueueAgent;
  working: boolean;
}

export function TaskQueuePixelMark({ agent, working }: TaskQueuePixelMarkProps) {
  const seedKey = agent?.id ?? agent?.name ?? "agent-task-queue";
  const cells = useMemo(() => buildTaskQueuePixelGrid(seedKey), [seedKey]);
  const fillColor = agent?.color ?? "var(--ui-palette-blue)";

  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      aria-hidden="true"
      data-slot="atq-pixel-mark"
      className="block size-4 shrink-0"
    >
      {cells.map((active, idx) => {
        if (!active) return null;
        const row = Math.floor(idx / 3);
        const col = idx % 3;
        return (
          <rect
            key={idx}
            x={PIXEL_COORDS[col]}
            y={PIXEL_COORDS[row]}
            width={3.6}
            height={3.6}
            rx={0.85}
            fill={fillColor}
            data-slot={working ? "atq-pixel-live" : undefined}
            style={working ? { animationDelay: `${(row + col) * 150}ms` } : undefined}
          />
        );
      })}
    </svg>
  );
}

function DigitColumn({ digit, reducedMotion }: { digit: number; reducedMotion: boolean }) {
  const transition = { duration: reducedMotion ? 0 : ATQ_DIGIT_DURATION, ease: ATQ_STAGE_EASE };
  return (
    <span className="relative inline-block h-[1.25em] w-[0.62em] overflow-hidden align-top">
      <motion.span
        initial={false}
        animate={{ y: `${-digit * 10}%` }}
        transition={transition}
        className="flex flex-col"
      >
        {DIGITS.map((num) => (
          <span key={num} className="flex h-[1.25em] items-center justify-center leading-[1.25em]">
            {num}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export interface DigitRollerProps {
  value: number;
  reducedMotion: boolean;
  slot?: string;
}

export function DigitRoller({ value, reducedMotion, slot = "atq-digit-roller" }: DigitRollerProps) {
  const safeValue = Math.max(0, Math.floor(Number.isFinite(value) ? value : 0));
  const chars = String(safeValue).split("");

  return (
    <span
      data-slot={slot}
      data-value={String(safeValue)}
      className="inline-flex items-center tabular-nums"
    >
      <span className="sr-only">{safeValue}</span>
      <span aria-hidden="true" className="inline-flex items-center">
        {chars.map((ch, idx) => (
          <DigitColumn
            key={`pos-${chars.length - idx}`}
            digit={Number(ch)}
            reducedMotion={reducedMotion}
          />
        ))}
      </span>
    </span>
  );
}

const JOB_ICON_MAP = {
  "credit-card": CreditCard,
  message: MessageSquare,
  package: Package,
  file: FileText,
  mail: Mail,
  shield: ShieldCheck,
  database: Database,
  terminal: Terminal,
  wrench: Wrench,
} as const;

export function TaskJobIcon({ icon = "file" }: { icon?: TaskQueueJobIcon }) {
  const Icon = JOB_ICON_MAP[icon] ?? FileText;
  return (
    <span
      data-slot="atq-job-icon"
      data-icon={icon}
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground"
    >
      <Icon size={14} strokeWidth={1.8} />
    </span>
  );
}
