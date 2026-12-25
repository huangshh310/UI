"use client";

import { Check, CircleAlert, Hand } from "lucide-react";
import { useMemo } from "react";
import {
  buildCpuPixelGrid,
  resolveStatusPillText,
  resolveStatusPillTone,
} from "./computer-use.a-model.js";
import type {
  ComputerUseAgent,
  ComputerUseControl,
  ComputerUseRenderContext,
  ComputerUseSessionStatus,
  ComputerUseStatusTone,
} from "./computer-use.types.js";
import { CPU_CLS, cpuStatusPillClass } from "./computer-use.variants.js";

const PIXEL_COORDS = [1.8, 6.2, 10.6] as const;

function CpuPixelMark({ agent, live }: { agent?: ComputerUseAgent; live: boolean }) {
  const seedKey = agent?.id ?? agent?.name ?? "computer-use";
  const cells = useMemo(() => buildCpuPixelGrid(seedKey), [seedKey]);
  const fillColor = agent?.color ?? "var(--ui-palette-blue)";

  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      aria-hidden="true"
      data-slot="cpu-pixel-mark"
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
            data-slot={live ? "cpu-pixel-live" : undefined}
            style={live ? { animationDelay: `${(row + col) * 150}ms` } : undefined}
          />
        );
      })}
    </svg>
  );
}

function NeutralModelGlyph() {
  return (
    <svg
      width={12}
      height={12}
      viewBox="0 0 12 12"
      aria-hidden="true"
      data-slot="cpu-model-glyph"
      className="block size-3 shrink-0 text-palette-orange"
    >
      <path
        d="M6 1.1 7.35 4.65 10.9 6 7.35 7.35 6 10.9 4.65 7.35 1.1 6 4.65 4.65 6 1.1Z"
        fill="currentColor"
      />
    </svg>
  );
}

function StatusPillGlyph({ tone }: { tone: ComputerUseStatusTone }) {
  if (tone === "running") {
    return (
      <svg
        width={11}
        height={11}
        viewBox="0 0 12 12"
        aria-hidden="true"
        data-slot="cpu-status-spinner"
        className="block size-[11px] shrink-0"
      >
        <circle
          cx={6}
          cy={6}
          r={4.5}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.25}
          strokeWidth={1.6}
        />
        <circle
          cx={6}
          cy={6}
          r={4.5}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeDasharray="9 20"
          data-slot="cpu-spin"
        />
      </svg>
    );
  }
  if (tone === "done") return <Check size={11} strokeWidth={2.4} aria-hidden="true" />;
  if (tone === "failed") return <CircleAlert size={11} strokeWidth={2.1} aria-hidden="true" />;
  return <Hand size={10} strokeWidth={2.1} aria-hidden="true" />;
}

export interface ComputerUseHeaderProps {
  agent?: ComputerUseAgent;
  agentName: string;
  sessionStatus: ComputerUseSessionStatus;
  control: ComputerUseControl;
  ctx: ComputerUseRenderContext;
}

export function ComputerUseHeader({
  agent,
  agentName,
  sessionStatus,
  control,
  ctx,
}: ComputerUseHeaderProps) {
  const tone = resolveStatusPillTone(sessionStatus, control);
  const statusText = resolveStatusPillText(tone, ctx.labels);
  const live = sessionStatus === "running" && control === "agent";

  return (
    <div data-slot="cpu-header" className={CPU_CLS.header}>
      <div className={CPU_CLS.headerLeft}>
        <CpuPixelMark agent={agent} live={live} />
        <h3 className={CPU_CLS.agentName}>{agentName}</h3>
        {agent?.model ? (
          <span data-slot="cpu-model" className={CPU_CLS.modelTag}>
            <NeutralModelGlyph />
            <span className={CPU_CLS.modelText}>{agent.model}</span>
          </span>
        ) : null}
      </div>
      <output data-slot="cpu-status-pill" data-tone={tone} className={cpuStatusPillClass(tone)}>
        <StatusPillGlyph tone={tone} />
        <span>{statusText}</span>
      </output>
    </div>
  );
}
