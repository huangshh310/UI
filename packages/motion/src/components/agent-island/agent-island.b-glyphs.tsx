"use client";

import { Brain, Check, FileText, Pencil, PenLine, Search, Terminal, Wrench } from "lucide-react";
import { motion } from "motion/react";
import { useMemo } from "react";
import { buildIslandPixelGrid } from "./agent-island.a-model.js";
import type { IslandAgent, IslandStatus, IslandStepKind } from "./agent-island.types.js";
import { ISL_GLYPH_SPRING } from "./agent-island.variants.js";

const PIXEL_COORDS = [1.8, 6.2, 10.6] as const;
const RING_RADIUS = 5.5;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export interface IslandPixelMarkProps {
  agent?: IslandAgent;
  working: boolean;
  idle?: boolean;
}

export function IslandPixelMark({ agent, working, idle = false }: IslandPixelMarkProps) {
  const seedKey = agent?.id ?? agent?.name ?? "agent-island";
  const cells = useMemo(() => buildIslandPixelGrid(seedKey), [seedKey]);
  const fillColor = idle
    ? "var(--ui-muted-foreground)"
    : (agent?.color ?? "var(--ui-palette-blue)");

  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      aria-hidden="true"
      data-slot="isl-pixel-mark"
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
            data-slot={working ? "isl-pixel-live" : undefined}
            style={working ? { animationDelay: `${(row + col) * 150}ms` } : undefined}
          />
        );
      })}
    </svg>
  );
}

interface ProgressRingSvgProps {
  progress: number;
}

function ProgressRingSvg({ progress }: ProgressRingSvgProps) {
  const dashOffset = RING_CIRCUMFERENCE * (1 - progress);
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      aria-hidden="true"
      data-slot="isl-progress-ring"
      data-progress={String(Math.round(progress * 100))}
      className="block size-4 shrink-0"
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
        strokeDasharray={RING_CIRCUMFERENCE}
        strokeDashoffset={dashOffset}
        transform="rotate(-90 8 8)"
        className="transition-[stroke-dashoffset] duration-(--ui-duration-normal) motion-reduce:transition-none"
      />
    </svg>
  );
}

function SpinnerArcSvg() {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      aria-hidden="true"
      data-slot="isl-progress-spinner"
      className="block size-4 shrink-0"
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
        strokeDasharray="10 25"
        data-slot="isl-spin"
      />
    </svg>
  );
}

interface WorkingArcSvgProps {
  progress?: number;
}

function WorkingArcSvg({ progress }: WorkingArcSvgProps) {
  return progress !== undefined ? <ProgressRingSvg progress={progress} /> : <SpinnerArcSvg />;
}

function PausedGlyphSvg() {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      aria-hidden="true"
      data-slot="isl-status-paused"
      className="block size-4 shrink-0"
    >
      <rect x={4.75} y={3.75} width={2.2} height={8.5} rx={1.1} fill="var(--ui-muted-foreground)" />
      <rect x={9.05} y={3.75} width={2.2} height={8.5} rx={1.1} fill="var(--ui-muted-foreground)" />
    </svg>
  );
}

function DoneGlyphSvg() {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      aria-hidden="true"
      data-slot="isl-status-done"
      className="block size-4 shrink-0"
    >
      <circle cx={8} cy={8} r={7} fill="var(--ui-success-soft)" />
      <path
        d="M5 8.2 7 10.2 11 6"
        fill="none"
        stroke="var(--ui-success)"
        strokeWidth={1.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export interface IslandStatusGlyphProps {
  status: IslandStatus;
  progress?: number;
  reducedMotion?: boolean;
}

export function IslandStatusGlyph({
  status,
  progress,
  reducedMotion = false,
}: IslandStatusGlyphProps) {
  if (status === "idle") return null;

  return (
    <motion.span
      key={status}
      data-slot="isl-status-glyph"
      data-run-status={status}
      initial={reducedMotion ? false : { scale: 0.72, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={reducedMotion ? { duration: 0 } : ISL_GLYPH_SPRING}
      className="inline-flex size-4 shrink-0 items-center justify-center"
    >
      {status === "working" ? <WorkingArcSvg progress={progress} /> : null}
      {status === "paused" ? <PausedGlyphSvg /> : null}
      {status === "done" ? <DoneGlyphSvg /> : null}
    </motion.span>
  );
}

const STEP_KIND_COLOR: Record<IslandStepKind, string> = {
  think: "var(--ui-palette-purple)",
  search: "var(--ui-palette-blue)",
  read: "var(--ui-palette-cyan)",
  edit: "var(--ui-palette-amber)",
  run: "var(--ui-palette-green)",
  write: "var(--ui-palette-teal)",
  tool: "var(--ui-palette-orange)",
};

const STEP_KIND_ICON = {
  think: Brain,
  search: Search,
  read: FileText,
  edit: Pencil,
  run: Terminal,
  write: PenLine,
  tool: Wrench,
} as const;

export interface IslandStepIconProps {
  kind?: IslandStepKind;
  completed: boolean;
}

export function IslandStepIcon({ kind = "tool", completed }: IslandStepIconProps) {
  if (completed) {
    return (
      <span
        data-slot="isl-step-done"
        aria-hidden="true"
        className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground"
      >
        <Check size={12} strokeWidth={2} />
      </span>
    );
  }

  const Icon = STEP_KIND_ICON[kind];
  return (
    <span
      data-slot="isl-step-icon"
      data-kind={kind}
      aria-hidden="true"
      style={{ color: STEP_KIND_COLOR[kind] }}
      className="inline-flex size-4 shrink-0 items-center justify-center"
    >
      <Icon size={13} strokeWidth={1.9} />
    </span>
  );
}
