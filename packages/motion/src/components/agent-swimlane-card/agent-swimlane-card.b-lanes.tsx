"use client";

import { useMemo, useState } from "react";
import { buildSwimlanePixelGrid, formatSwimlaneTime } from "./agent-swimlane-card.a-model.js";
import type {
  ComputedSwimlaneAgent,
  ComputedSwimlaneHandoff,
  ComputedSwimlaneStep,
  SwimlaneComputedModel,
} from "./agent-swimlane-card.types.js";
import {
  SWL_CLS,
  SWL_EDGE_MASK,
  SWL_LAYOUT,
  SWL_PIXEL_COORDS,
  SWL_SWEEP_BG,
  SWL_WIRE_COLORS,
  swlAgentBtnClass,
  swlLiveBarStyle,
} from "./agent-swimlane-card.variants.js";

export interface SwimlanePixelIconProps {
  id: string;
  color: string;
  live?: boolean;
  size?: number;
}

export function SwimlanePixelIcon({ id, color, live = false, size = 15 }: SwimlanePixelIconProps) {
  const cells = useMemo(() => buildSwimlanePixelGrid(id), [id]);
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
            x={SWL_PIXEL_COORDS[i % 3]}
            y={SWL_PIXEL_COORDS[Math.floor(i / 3)]}
            width={2.6}
            height={2.6}
            rx={0.55}
            fill={color}
            data-slot={live ? "swl-pixel-live" : undefined}
            style={
              live ? { animationDelay: `${(Math.floor(i / 3) + (i % 3)) * 160}ms` } : undefined
            }
          />
        ) : null,
      )}
    </svg>
  );
}

interface AgentLaneButtonProps {
  agent: ComputedSwimlaneAgent;
  rowHeight: number;
  shown: boolean;
  tooltipId: string;
  onHover: (id: string | null) => void;
}

function AgentLaneButton({ agent, rowHeight, shown, tooltipId, onHover }: AgentLaneButtonProps) {
  const show = () => onHover(agent.id);
  const hide = () => onHover(null);
  return (
    <div className="relative flex items-center justify-center" style={{ height: rowHeight }}>
      <button
        type="button"
        data-slot="swl-agent-btn"
        data-state={agent.status}
        aria-label={agent.name}
        aria-describedby={shown ? tooltipId : undefined}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        className={swlAgentBtnClass(agent.status === "idle")}
      >
        <SwimlanePixelIcon id={agent.id} color={agent.color} live={agent.status === "working"} />
      </button>
      {shown ? (
        <span
          id={tooltipId}
          role="tooltip"
          data-slot="swl-agent-tooltip"
          className={SWL_CLS.tooltip}
        >
          {agent.name}
        </span>
      ) : null}
    </div>
  );
}

interface StepItemProps {
  step: ComputedSwimlaneStep;
  rowHeight: number;
}

function StepItem({ step, rowHeight }: StepItemProps) {
  const top = step.laneIndex * rowHeight + (rowHeight - SWL_LAYOUT.barH) / 2;
  const planStyle = { left: step.x, top, width: step.planWidth, height: SWL_LAYOUT.barH };
  const liveStyle = swlLiveBarStyle(step.x, top, step.liveWidth, SWL_LAYOUT.barH, step.color);
  return (
    <div data-slot="swl-step" data-state={step.state}>
      <div data-slot="swl-plan-bar" className={SWL_CLS.planBar} style={planStyle}>
        {step.icon ? <span className="inline-flex shrink-0 opacity-65">{step.icon}</span> : null}
        <span className="truncate">{step.label}</span>
      </div>
      {step.liveWidth > 0 ? (
        <div data-slot="swl-live-bar" className={SWL_CLS.liveBar} style={liveStyle}>
          {step.icon ? <span className="inline-flex shrink-0">{step.icon}</span> : null}
          <span className="relative z-10 truncate">{step.label}</span>
          {step.state === "active" ? (
            <>
              <span
                data-slot="swl-bar-sweep"
                aria-hidden="true"
                className={SWL_CLS.sweep}
                style={{ background: SWL_SWEEP_BG }}
              />
              <span
                aria-hidden="true"
                className={SWL_CLS.liveEdge}
                style={{ backgroundColor: step.color }}
              />
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

interface HandoffWiresProps {
  handoffs: readonly ComputedSwimlaneHandoff[];
  trackWidth: number;
}

function HandoffWires({ handoffs, trackWidth }: HandoffWiresProps) {
  return (
    <svg
      data-slot="swl-handoff-svg"
      width={trackWidth}
      height={SWL_LAYOUT.lanesBodyH}
      aria-hidden="true"
      className={SWL_CLS.wireSvg}
    >
      {handoffs.map((e) => {
        const c = e.triggered ? SWL_WIRE_COLORS.active : SWL_WIRE_COLORS.idle;
        return (
          <g key={e.id} data-slot="swl-handoff-edge" data-active={e.triggered ? "true" : "false"}>
            <path d={e.path} fill="none" stroke={c} strokeWidth={1.5} strokeLinecap="round" />
            <circle
              cx={e.x1}
              cy={e.y1}
              r={2.5}
              fill="var(--ui-card)"
              stroke={c}
              strokeWidth={1.3}
            />
            <circle
              cx={e.x2}
              cy={e.y2}
              r={2.5}
              fill="var(--ui-card)"
              stroke={c}
              strokeWidth={1.3}
            />
          </g>
        );
      })}
    </svg>
  );
}

interface TicksLayerProps {
  ticks: readonly number[];
}

function TicksLayer({ ticks }: TicksLayerProps) {
  return (
    <>
      {ticks.map((sec) => (
        <div
          key={sec}
          aria-hidden="true"
          className={SWL_CLS.tickCol}
          style={{ left: SWL_LAYOUT.leftPad + sec * SWL_LAYOUT.pxPerSec }}
        >
          <span className={SWL_CLS.tickLabel}>{formatSwimlaneTime(sec)}</span>
          <span className="block w-px bg-border/60" style={{ height: SWL_LAYOUT.lanesBodyH }} />
        </div>
      ))}
    </>
  );
}

interface TimelineViewportProps {
  model: SwimlaneComputedModel;
}

function TimelineViewport({ model }: TimelineViewportProps) {
  const maskStyle = { WebkitMaskImage: SWL_EDGE_MASK, maskImage: SWL_EDGE_MASK };
  const trackStyle = { width: model.trackWidth, transform: `translateX(-${model.scrollX}px)` };
  const bodyStyle = { top: SWL_LAYOUT.tickHeaderH, height: SWL_LAYOUT.lanesBodyH };
  return (
    <div data-slot="swl-viewport" className={SWL_CLS.viewport} style={maskStyle}>
      <div className="relative h-full will-change-transform" style={trackStyle}>
        <TicksLayer ticks={model.ticks} />
        <div data-slot="swl-lanes-body" className="relative" style={bodyStyle}>
          {model.agents.map((a) => (
            <div
              key={a.id}
              data-slot="swl-lane-row"
              data-agent={a.id}
              className={SWL_CLS.laneRow}
              style={{ top: a.laneIndex * model.rowHeight, height: model.rowHeight }}
            />
          ))}
          {model.steps.map((s) => (
            <StepItem key={s.id} step={s} rowHeight={model.rowHeight} />
          ))}
          <HandoffWires handoffs={model.handoffs} trackWidth={model.trackWidth} />
          <div
            data-slot="swl-now-line"
            aria-hidden="true"
            className={SWL_CLS.nowLine}
            style={{ left: model.nowX }}
          >
            <span className={SWL_CLS.nowDot} />
          </div>
        </div>
      </div>
    </div>
  );
}

export interface SwimlaneStageProps {
  model: SwimlaneComputedModel;
  idPrefix: string;
}

export function SwimlaneStage({ model, idPrefix }: SwimlaneStageProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  return (
    <div data-slot="swl-stage" className={SWL_CLS.stageGrid}>
      <div data-slot="swl-agent-col" className="relative flex flex-col">
        <div aria-hidden="true" style={{ height: SWL_LAYOUT.tickHeaderH }} />
        {model.agents.map((a) => (
          <AgentLaneButton
            key={a.id}
            agent={a}
            rowHeight={model.rowHeight}
            shown={hoveredId === a.id}
            tooltipId={`${idPrefix}-tip-${a.id}`}
            onHover={setHoveredId}
          />
        ))}
      </div>
      <TimelineViewport model={model} />
    </div>
  );
}
