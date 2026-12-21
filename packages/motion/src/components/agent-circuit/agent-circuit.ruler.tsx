"use client";

import { motion } from "motion/react";
import { useId } from "react";
import { RULER_WIDTH } from "./agent-circuit.geometry.js";
import type { CircuitCallBlock, ComputedToolView } from "./agent-circuit.model.js";
import type { AgentCircuitLabels } from "./agent-circuit.types.js";
import { acircCallHitButton } from "./agent-circuit.variants.js";

const RULER_TICKS = Array.from({ length: Math.floor(RULER_WIDTH / 5) + 1 }, (_, i) => i * 5);
const DIM_STROKE = { stroke: "var(--ui-muted-foreground)", strokeOpacity: 0.45, strokeWidth: 0.9 };
const TICK_STROKE = { stroke: "var(--ui-muted-foreground)", strokeOpacity: 0.55, strokeWidth: 1 };
const MONO_FONT = "var(--font-mono, ui-monospace, SFMono-Regular, monospace)";

function DimensionLine({ block, label }: { block: CircuitCallBlock; label: string }) {
  const x1 = block.x + 1;
  const x2 = block.x + block.width - 1;
  const y = 23;
  const cx = (x1 + x2) / 2;
  const textHalf = Math.min((x2 - x1) / 2 - 4, label.length * 3.1 + 3);
  const textFill = block.fail ? "var(--ui-destructive)" : "var(--ui-muted-foreground)";

  return (
    <g aria-hidden="true">
      <line x1={x1 - 2} y1={y + 2.5} x2={x1 + 2} y2={y - 2.5} {...TICK_STROKE} />
      <line x1={x2 - 2} y1={y + 2.5} x2={x2 + 2} y2={y - 2.5} {...TICK_STROKE} />
      {block.showLabel && textHalf > 8 ? (
        <>
          <line x1={x1} y1={y} x2={cx - textHalf} y2={y} {...DIM_STROKE} />
          <line x1={cx + textHalf} y1={y} x2={x2} y2={y} {...DIM_STROKE} />
          <text
            x={cx}
            y={y + 3}
            textAnchor="middle"
            fill={textFill}
            fontSize="9.5"
            fontFamily={MONO_FONT}
          >
            {label}
          </text>
        </>
      ) : (
        <line x1={x1} y1={y} x2={x2} y2={y} {...DIM_STROKE} />
      )}
    </g>
  );
}

function RulerDefs({ uid, color }: { uid: string; color: string }) {
  return (
    <defs>
      <pattern
        id={`${uid}-read`}
        width="5"
        height="5"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <line x1="0" y1="0" x2="0" y2="5" stroke={color} strokeWidth="2.1" />
      </pattern>
      <pattern
        id={`${uid}-fail`}
        width="5"
        height="5"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <line x1="0" y1="0" x2="0" y2="5" stroke="var(--ui-destructive)" strokeWidth="1.5" />
        <line x1="0" y1="0" x2="5" y2="0" stroke="var(--ui-destructive)" strokeWidth="1.5" />
      </pattern>
    </defs>
  );
}

function RulerScaleTicks() {
  return (
    <g aria-hidden="true">
      <line x1="0" y1="14.5" x2={RULER_WIDTH} y2="14.5" stroke="var(--ui-border)" strokeWidth="1" />
      {RULER_TICKS.map((tx) => {
        const major = tx % 20 === 0;
        return (
          <line
            key={tx}
            x1={tx}
            y1={major ? 10 : 12}
            x2={tx}
            y2={14.5}
            stroke="var(--ui-muted-foreground)"
            strokeOpacity={major ? 0.3 : 0.16}
            strokeWidth="0.9"
          />
        );
      })}
    </g>
  );
}

function RulerBlockItem({
  uid,
  block,
  color,
  selected,
  reducedMotion,
  formatDuration,
}: {
  uid: string;
  block: CircuitCallBlock;
  color: string;
  selected: boolean;
  reducedMotion: boolean;
  formatDuration: (ms: number) => string;
}) {
  const fill = block.fail ? `url(#${uid}-fail)` : block.write ? color : `url(#${uid}-read)`;
  const stroke = block.fail ? "var(--ui-destructive)" : color;
  return (
    <g>
      <motion.g
        initial={reducedMotion ? false : { scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.24, ease: "easeOut" }}
        style={{ transformOrigin: `${block.x}px 8px` }}
      >
        <rect
          x={block.x}
          y={2}
          width={block.width}
          height={12}
          rx={2.5}
          fill={fill}
          stroke={stroke}
          strokeWidth={selected ? 1.6 : 1}
        />
      </motion.g>
      {!block.running && <DimensionLine block={block} label={formatDuration(block.step.latency)} />}
    </g>
  );
}

function RulerHitButtons({
  toolView,
  selectedStepId,
  formatDuration,
  labels,
  onHoverStep,
  onSelectStep,
}: {
  toolView: ComputedToolView;
  selectedStepId: string | null;
  formatDuration: (ms: number) => string;
  labels: AgentCircuitLabels;
  onHoverStep: (stepId: string | null) => void;
  onSelectStep: (block: CircuitCallBlock) => void;
}) {
  return (
    <>
      {toolView.calls.map((block) => {
        const leftPct = (block.x / RULER_WIDTH) * 100;
        const widthPct = (block.width / RULER_WIDTH) * 100;
        const kind = block.fail ? "fail" : block.write ? "write" : "read";
        const isSelected = selectedStepId === block.stepId;
        return (
          <button
            key={block.stepId}
            type="button"
            data-slot="agent-circuit-call"
            data-kind={kind}
            data-selected={isSelected || undefined}
            aria-pressed={isSelected}
            aria-label={labels.callAriaLabel(
              toolView.tool.name,
              formatDuration(block.step.latency),
              kind,
            )}
            style={{ left: `${leftPct}%`, width: `${Math.max(widthPct, 6)}%` }}
            className={acircCallHitButton}
            onMouseEnter={() => onHoverStep(block.stepId)}
            onMouseLeave={() => onHoverStep(null)}
            onFocus={() => onHoverStep(block.stepId)}
            onBlur={() => onHoverStep(null)}
            onClick={() => onSelectStep(block)}
          />
        );
      })}
    </>
  );
}

/** 单张工具卡片下部的工程耗时刻度尺 + 读写/失败块 + 尺寸标注线 + 键盘交互热区 */
export function ToolLatencyRuler({
  toolView,
  selectedStepId,
  reducedMotion,
  formatDuration,
  labels,
  onHoverStep,
  onSelectStep,
}: {
  toolView: ComputedToolView;
  selectedStepId: string | null;
  reducedMotion: boolean;
  formatDuration: (ms: number) => string;
  labels: AgentCircuitLabels;
  onHoverStep: (stepId: string | null) => void;
  onSelectStep: (block: CircuitCallBlock) => void;
}) {
  const uid = useId();
  return (
    <div className="relative aspect-[226/30] max-h-[34px] w-full">
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${RULER_WIDTH} 30`}
        className="block size-full overflow-visible"
      >
        <RulerDefs uid={uid} color={toolView.color} />
        <RulerScaleTicks />
        {toolView.calls.map((block) => (
          <RulerBlockItem
            key={block.stepId}
            uid={uid}
            block={block}
            color={toolView.color}
            selected={selectedStepId === block.stepId}
            reducedMotion={reducedMotion}
            formatDuration={formatDuration}
          />
        ))}
      </svg>
      <RulerHitButtons
        toolView={toolView}
        selectedStepId={selectedStepId}
        formatDuration={formatDuration}
        labels={labels}
        onHoverStep={onHoverStep}
        onSelectStep={onSelectStep}
      />
    </div>
  );
}
