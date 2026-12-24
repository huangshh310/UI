"use client";

import { motion } from "motion/react";
import { useMemo } from "react";
import { buildAgentPixelGrid } from "./agent-group.a-model.js";
import type { GroupAgent, GroupAgentState } from "./agent-group.types.js";
import { AGP_GLYPH_SPRING, AGP_SPRING, agpAvatarClass } from "./agent-group.variants.js";

const PIXEL_OFFSETS = [1, 4.2, 7.4] as const;

interface PixelMatrixProps {
  id: string;
  color: string;
  live: boolean;
  size: 30 | 24 | 20 | 16;
}

function PixelMatrix({ id, color, live, size }: PixelMatrixProps) {
  const cells = useMemo(() => buildAgentPixelGrid(id), [id]);
  const svgSize = Math.round(size * 0.62);

  return (
    <svg
      width={svgSize}
      height={svgSize}
      viewBox="0 0 11 11"
      aria-hidden="true"
      className="block shrink-0"
    >
      {cells.map((active, idx) => {
        if (!active) return null;
        const row = Math.floor(idx / 3);
        const col = idx % 3;
        return (
          <rect
            key={idx}
            x={PIXEL_OFFSETS[col]}
            y={PIXEL_OFFSETS[row]}
            width={2.6}
            height={2.6}
            rx={0.55}
            fill={color}
            data-slot={live ? "agp-pixel-live" : undefined}
            style={live ? { animationDelay: `${(row + col) * 160}ms` } : undefined}
          />
        );
      })}
    </svg>
  );
}

export interface GroupAgentFaceProps {
  agent: GroupAgent;
  size: 30 | 24 | 20 | 16;
  layoutId?: string;
  stacked?: boolean;
  live?: boolean;
  reducedMotion?: boolean;
  className?: string;
  zIndex?: number;
}

export function GroupAgentFace({
  agent,
  size,
  layoutId,
  stacked = false,
  live = false,
  reducedMotion = false,
  className,
  zIndex,
}: GroupAgentFaceProps) {
  const fillColor = agent.color ?? "var(--ui-palette-blue)";
  const sharedLayoutId = reducedMotion ? undefined : layoutId;

  return (
    <motion.span
      layoutId={sharedLayoutId}
      transition={reducedMotion ? { duration: 0 } : AGP_SPRING}
      data-slot="agp-avatar"
      aria-hidden="true"
      style={zIndex !== undefined ? { zIndex } : undefined}
      className={agpAvatarClass(size, stacked, className)}
    >
      {agent.logo ? (
        <span className="inline-flex size-full items-center justify-center [&_svg]:size-[62%]">
          {agent.logo}
        </span>
      ) : (
        <PixelMatrix id={agent.id} color={fillColor} live={live} size={size} />
      )}
    </motion.span>
  );
}

export interface GroupStateGlyphProps {
  state: GroupAgentState;
  label: string;
  reducedMotion?: boolean;
}

function WorkingGlyphSvg() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" aria-hidden="true" className="block">
      <circle
        cx={8}
        cy={8}
        r={5.5}
        fill="none"
        stroke="var(--ui-border-strong)"
        strokeWidth={1.5}
      />
      <circle
        cx={8}
        cy={8}
        r={5.5}
        fill="none"
        stroke="var(--ui-signal)"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeDasharray="9.7 25"
        data-slot="agp-spin"
      />
    </svg>
  );
}

function DoneGlyphSvg() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" aria-hidden="true" className="block">
      <circle cx={8} cy={8} r={6.5} fill="var(--ui-secondary)" />
      <path
        d="M5.2 8.2 7.1 10.1 10.9 6.1"
        fill="none"
        stroke="var(--ui-muted-foreground)"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function QueuedGlyphSvg() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" aria-hidden="true" className="block">
      <circle
        cx={8}
        cy={8}
        r={5.5}
        fill="none"
        stroke="var(--ui-muted-foreground)"
        strokeWidth={1.35}
        strokeDasharray="2 2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface StateGlyphSvgProps {
  state: GroupAgentState;
}

function StateGlyphSvg({ state }: StateGlyphSvgProps) {
  if (state === "working") return <WorkingGlyphSvg />;
  if (state === "done") return <DoneGlyphSvg />;
  return <QueuedGlyphSvg />;
}

export function GroupStateGlyph({ state, label, reducedMotion = false }: GroupStateGlyphProps) {
  return (
    <motion.span
      key={state}
      data-slot="agp-state-glyph"
      data-state={state}
      title={label}
      initial={reducedMotion ? false : { scale: 0.72, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={reducedMotion ? { duration: 0 } : AGP_GLYPH_SPRING}
      className="inline-flex size-4 shrink-0 items-center justify-center"
    >
      <StateGlyphSvg state={state} />
      <span className="sr-only">{label}</span>
    </motion.span>
  );
}
