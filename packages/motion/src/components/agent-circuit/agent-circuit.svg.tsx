"use client";

import { useId } from "react";
import { buildOrthogonalWirePath, computeCircuitGeometry } from "./agent-circuit.geometry.js";
import type { ComputedToolView } from "./agent-circuit.model.js";
import type { AgentCircuitRunPhase } from "./agent-circuit.types.js";

const WIRE_VIEW_WIDTH = 150;

/** 背景工程图纸 12×12 网格底纹，带径向边缘渐隐遮罩 */
export function CircuitGridBackdrop() {
  const uid = useId();
  return (
    <svg
      aria-hidden="true"
      data-slot="agent-circuit-grid"
      className="pointer-events-none absolute inset-0 size-full text-foreground/[0.045] dark:text-foreground/[0.06]"
    >
      <defs>
        <pattern id={`${uid}-grid`} width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M 12 0 L 0 0 0 12" fill="none" stroke="currentColor" strokeWidth="1" />
        </pattern>
        <radialGradient id={`${uid}-fade`} cx="50%" cy="50%" r="55%">
          <stop offset="55%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <mask id={`${uid}-mask`}>
          <rect width="100%" height="100%" fill={`url(#${uid}-fade)`} />
        </mask>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${uid}-grid)`} mask={`url(#${uid}-mask)`} />
    </svg>
  );
}

function StatusBarPattern({
  id,
  stroke,
  animate,
  cross,
}: {
  id: string;
  stroke: string;
  animate: boolean;
  cross: boolean;
}) {
  return (
    <pattern
      id={id}
      width="6"
      height="6"
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(45)"
    >
      {animate && (
        <animateTransform
          attributeName="patternTransform"
          type="translate"
          from="0 0"
          to="6 0"
          dur="0.7s"
          repeatCount="indefinite"
          additive="sum"
        />
      )}
      <line x1="0" y1="0" x2="0" y2="6" stroke={stroke} strokeWidth="2.2" />
      {cross && <line x1="0" y1="0" x2="6" y2="0" stroke={stroke} strokeWidth="1.4" />}
    </pattern>
  );
}

/** 芯片底部状态纹样条：思考中为流动斜纹，失败为红叉网格，其余为静止灰斜纹 */
export function ChipStatusBar({
  phase,
  modelColor,
  reducedMotion,
}: {
  phase: AgentCircuitRunPhase;
  modelColor: string;
  reducedMotion: boolean;
}) {
  const uid = useId();
  const isThinking = phase === "thinking";
  const isStopped = phase === "stopped";
  const stroke = isStopped
    ? "var(--ui-destructive)"
    : isThinking
      ? modelColor
      : "var(--ui-muted-foreground)";

  return (
    <svg
      aria-hidden="true"
      data-slot="agent-circuit-status-bar"
      className="h-[6px] w-full overflow-hidden rounded-[2px]"
    >
      <defs>
        <StatusBarPattern
          id={`${uid}-bar`}
          stroke={stroke}
          animate={isThinking && !reducedMotion}
          cross={isStopped}
        />
      </defs>
      <rect
        width="100%"
        height="100%"
        fill={`url(#${uid}-bar)`}
        opacity={isThinking || isStopped ? 0.85 : 0.28}
      />
    </svg>
  );
}

function WirePulseDot({
  path,
  color,
  durationMs,
  fallbackX,
  fallbackY,
  reducedMotion,
}: {
  path: string;
  color: string;
  durationMs: number;
  fallbackX: number;
  fallbackY: number;
  reducedMotion: boolean;
}) {
  const dur = `${Math.max(260, durationMs)}ms`;
  const cx = reducedMotion ? fallbackX : 0;
  const cy = reducedMotion ? fallbackY : 0;
  return (
    <g>
      <circle r="5" fill={color} opacity="0.24" cx={cx} cy={cy}>
        {!reducedMotion && <animateMotion dur={dur} repeatCount="indefinite" path={path} />}
      </circle>
      <circle r="2.4" fill={color} cx={cx} cy={cy}>
        {!reducedMotion && <animateMotion dur={dur} repeatCount="indefinite" path={path} />}
      </circle>
    </g>
  );
}

function resolveWireStroke(item: ComputedToolView): { stroke: string; opacity: number } {
  if (item.failed) return { stroke: "var(--ui-destructive)", opacity: 0.72 };
  if (item.active) return { stroke: item.color, opacity: 0.95 };
  if (item.calls.length > 0) return { stroke: item.color, opacity: 0.48 };
  return { stroke: "var(--ui-border)", opacity: 0.9 };
}

function WirePathItem(props: {
  item: ComputedToolView;
  startY: number;
  endY: number;
  turnX: number;
  activeDurationMs: number;
  activeFail: boolean;
  reducedMotion: boolean;
}) {
  const { item, startY, endY, turnX, activeDurationMs, activeFail, reducedMotion } = props;
  const d = buildOrthogonalWirePath(startY, endY, turnX, WIRE_VIEW_WIDTH);
  const { stroke, opacity } = resolveWireStroke(item);
  const pulseColor = activeFail ? "var(--ui-destructive)" : item.color;

  return (
    <g data-wire-active={item.active || undefined}>
      <rect
        x={-1}
        y={startY - 3}
        width={6}
        height={6}
        rx={1}
        fill={item.active ? item.color : "var(--ui-muted-foreground)"}
        opacity={item.active ? 0.95 : 0.35}
      />
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeOpacity={opacity}
        strokeWidth={item.active ? 1.5 : 1.15}
        vectorEffect="non-scaling-stroke"
      />
      {item.active && (
        <WirePulseDot
          path={d}
          color={pulseColor}
          durationMs={activeDurationMs}
          fallbackX={turnX}
          fallbackY={endY}
          reducedMotion={reducedMotion}
        />
      )}
    </g>
  );
}

/** 中间正交电路走线层：桌面横排显示，端口与工具卡片像素级对齐 */
export function CircuitWires({
  tools,
  activeDurationMs,
  activeFail,
  reducedMotion,
}: {
  tools: ComputedToolView[];
  activeDurationMs: number;
  activeFail: boolean;
  reducedMotion: boolean;
}) {
  const { totalHeight, portYs, cardYs } = computeCircuitGeometry(tools.length);
  const centerIndex = (tools.length - 1) / 2;

  return (
    <div
      aria-hidden="true"
      data-slot="agent-circuit-wires"
      className="pointer-events-none relative hidden @min-[34rem]/acirc:block"
      style={{ height: totalHeight }}
    >
      <svg
        viewBox={`0 0 ${WIRE_VIEW_WIDTH} ${totalHeight}`}
        preserveAspectRatio="none"
        className="size-full overflow-visible"
      >
        {tools.map((item, idx) => (
          <WirePathItem
            key={item.tool.id}
            item={item}
            startY={portYs[idx]!}
            endY={cardYs[idx]!}
            turnX={Math.round(72 - Math.abs(idx - centerIndex) * 14)}
            activeDurationMs={activeDurationMs}
            activeFail={activeFail}
            reducedMotion={reducedMotion}
          />
        ))}
      </svg>
    </div>
  );
}
