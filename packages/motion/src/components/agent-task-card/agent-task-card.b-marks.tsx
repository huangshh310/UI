"use client";

import { useMemo } from "react";
import { buildTaskPixelGrid } from "./agent-task-card.a-model.js";
import type {
  AgentTaskPriority,
  ComputedTaskAgent,
  TaskHexBadgeProps,
  TaskProgressBarProps,
} from "./agent-task-card.types.js";
import {
  ATC_CLS,
  ATC_HEX_PATH,
  ATC_PIXEL_COORDS,
  ATC_PRIORITY_META,
  ATC_PROGRESS_GRADIENT,
  ATC_SIGNAL_HEIGHTS,
  ATC_SWEEP_BG,
} from "./agent-task-card.variants.js";

export interface TaskPixelIconProps {
  id: string;
  color: string;
  live?: boolean;
  size?: number;
}

export function TaskPixelIcon({ id, color, live = false, size = 15 }: TaskPixelIconProps) {
  const cells = useMemo(() => buildTaskPixelGrid(id), [id]);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 11 11"
      aria-hidden="true"
      className="block shrink-0"
    >
      {cells.map((on, i) =>
        on ? (
          <rect
            key={i}
            x={ATC_PIXEL_COORDS[i % 3]}
            y={ATC_PIXEL_COORDS[Math.floor(i / 3)]}
            width={2.6}
            height={2.6}
            rx={0.55}
            fill={color}
            data-slot={live ? "atc-pixel-live" : undefined}
            style={
              live ? { animationDelay: `${(Math.floor(i / 3) + (i % 3)) * 160}ms` } : undefined
            }
          />
        ) : null,
      )}
    </svg>
  );
}

export interface TaskAgentMarkProps {
  agent: ComputedTaskAgent;
  size?: number;
  live?: boolean;
}

export function TaskAgentMark({ agent, size = 15, live = false }: TaskAgentMarkProps) {
  if (!agent.logo) {
    return <TaskPixelIcon id={agent.id} color={agent.color} live={live} size={size} />;
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size, color: agent.color }}
    >
      {agent.logo}
    </span>
  );
}

export function TaskHexBadge({ color, icon }: TaskHexBadgeProps) {
  const style = { backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`, color };
  return (
    <span aria-hidden="true" data-slot="atc-hex-badge" className={ATC_CLS.hexBadge} style={style}>
      {icon ?? (
        <svg width={14} height={14} viewBox="0 0 16 16" fill="none">
          <path d={ATC_HEX_PATH} stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
          <circle cx={8} cy={8} r={2} fill="currentColor" />
        </svg>
      )}
    </span>
  );
}

export function TaskProgressBar({ percent, live, ariaLabel }: TaskProgressBarProps) {
  const safe = Math.max(0, Math.min(100, percent));
  return (
    <span data-slot="atc-progress" className={ATC_CLS.progressWrap}>
      <progress value={safe} max={100} aria-label={ariaLabel} className="sr-only" />
      <span aria-hidden="true" className={ATC_CLS.progressTrack}>
        <span
          className="relative block h-full overflow-hidden rounded-full"
          style={{ width: `${safe}%` }}
        >
          <span className="block h-full w-16" style={{ background: ATC_PROGRESS_GRADIENT }} />
          {live && safe > 0 ? (
            <span
              data-slot="atc-bar-sweep"
              className={ATC_CLS.progressSweep}
              style={{ background: ATC_SWEEP_BG }}
            />
          ) : null}
        </span>
      </span>
      <span data-slot="atc-percent" className={ATC_CLS.percentText}>
        {safe}%
      </span>
    </span>
  );
}

export function PrioritySignalBars({ priority }: { priority: AgentTaskPriority }) {
  const meta = ATC_PRIORITY_META[priority];
  return (
    <svg
      width={13}
      height={14}
      viewBox="0 0 13 14"
      aria-hidden="true"
      data-slot="atc-priority-bars"
      className="shrink-0"
    >
      {ATC_SIGNAL_HEIGHTS.map((h, i) => (
        <rect
          key={h}
          x={i * 3.4}
          y={14 - h}
          width={2.2}
          height={h}
          rx={0.7}
          fill={i < meta.bars ? meta.color : "var(--ui-border-strong)"}
        />
      ))}
    </svg>
  );
}
