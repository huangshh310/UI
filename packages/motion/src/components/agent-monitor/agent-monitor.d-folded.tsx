"use client";

import { Maximize2 } from "lucide-react";
import { motion } from "motion/react";
import { type RefObject, useState } from "react";
import {
  AM_FOLDED_STACK_LIMIT,
  formatMonitorDuration,
  resolveMonitorStateLabel,
} from "./agent-monitor.a-model.js";
import { MonitorAvatar, StepKindGlyph } from "./agent-monitor.b-well.js";
import type {
  AgentMonitorData,
  AgentMonitorLabels,
  AgentMonitorSurface,
  AgentRunStep,
  MonitorAgentInfo,
  MonitorRunState,
} from "./agent-monitor.types.js";
import { AM_CLS, AM_SPRING, amFoldedClass, amStateDotClass } from "./agent-monitor.variants.js";

interface ToolStackBubbleProps {
  step: AgentRunStep;
  liveTick: number;
}

function ToolStackBubble({ step, liveTick }: ToolStackBubbleProps) {
  const dur = step.state === "running" ? (step.took ?? 0) + liveTick : (step.took ?? 0);
  return (
    <span
      data-slot="am-stack-tooltip"
      className="pointer-events-none absolute bottom-full left-1/2 z-(--ui-z-tooltip) mb-2 -translate-x-1/2 rounded-[8px] border border-border bg-popover px-2 py-1 text-[11px] whitespace-nowrap text-popover-foreground shadow-sm"
    >
      <span className="font-medium">{step.label}</span>
      {step.tool ? (
        <span className="ml-1.5 font-mono text-[10px] text-muted-foreground">{step.tool}</span>
      ) : null}
      <span className="ml-1.5 font-mono text-[10px] text-muted-foreground tabular-nums">
        {formatMonitorDuration(dur)}
      </span>
    </span>
  );
}

interface FoldedToolStackProps {
  steps: readonly AgentRunStep[];
  liveTick: number;
  hoveredId: string | null;
  onHoverChange: (id: string | null) => void;
}

function FoldedToolStack({ steps, liveTick, hoveredId, onHoverChange }: FoldedToolStackProps) {
  const visible = steps.slice(-AM_FOLDED_STACK_LIMIT);
  if (visible.length === 0) return null;

  return (
    <span data-slot="am-tool-stack" className="flex shrink-0 items-center -space-x-1.5">
      {visible.map((step, idx) => {
        const active = hoveredId === step.id;
        return (
          <span
            key={step.id}
            data-slot="am-stack-item"
            style={{ zIndex: active ? visible.length + 2 : idx + 1 }}
            onMouseEnter={() => onHoverChange(step.id)}
            onMouseLeave={() => onHoverChange(null)}
            className={active ? AM_CLS.stackItemActive : AM_CLS.stackItem}
          >
            <StepKindGlyph kind={step.kind} icon={step.icon} size={11} />
            {active ? <ToolStackBubble step={step} liveTick={liveTick} /> : null}
          </span>
        );
      })}
    </span>
  );
}

interface FoldedLeadButtonProps {
  agent: MonitorAgentInfo;
  ariaText: string;
  expandBtnRef: RefObject<HTMLButtonElement | null>;
  onExpand: () => void;
}

function FoldedLeadButton({ agent, ariaText, expandBtnRef, onExpand }: FoldedLeadButtonProps) {
  return (
    <button
      ref={expandBtnRef}
      type="button"
      aria-expanded={false}
      aria-label={ariaText}
      onClick={(event) => {
        event.stopPropagation();
        onExpand();
      }}
      className={AM_CLS.foldedLeadBtn}
    >
      <MonitorAvatar agent={agent} compact />
      <span className="min-w-0 flex-1 truncate text-xs font-semibold text-foreground">
        {agent.name}
      </span>
    </button>
  );
}

interface FoldedStatusTailProps {
  state: MonitorRunState;
  durationText: string;
}

function FoldedStatusTail({ state, durationText }: FoldedStatusTailProps) {
  const isLive = state === "running" || state === "waiting";
  return (
    <span className="flex shrink-0 items-center gap-1.5 pl-1 font-mono text-[11px] text-muted-foreground tabular-nums">
      <span
        data-slot={isLive ? "am-dot-pulse" : "am-dot"}
        className={amStateDotClass(state)}
        aria-hidden="true"
      />
      <span>{durationText}</span>
      <Maximize2 size={11} strokeWidth={1.9} aria-hidden="true" />
    </span>
  );
}

export interface MonitorFoldedBarProps {
  data: AgentMonitorData;
  executedSteps: readonly AgentRunStep[];
  elapsedSec: number;
  liveTick: number;
  surface: AgentMonitorSurface;
  labels: AgentMonitorLabels;
  idPrefix: string;
  reducedMotion: boolean;
  expandBtnRef: RefObject<HTMLButtonElement | null>;
  onExpand: () => void;
}

export function MonitorFoldedBar({
  data,
  executedSteps,
  elapsedSec,
  liveTick,
  surface,
  labels,
  idPrefix,
  reducedMotion,
  expandBtnRef,
  onExpand,
}: MonitorFoldedBarProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const durationText = formatMonitorDuration(elapsedSec);
  const ariaText = labels.foldedAria(
    data.agent.name,
    resolveMonitorStateLabel(data.state, labels),
    durationText,
  );

  return (
    <motion.div
      data-slot="am-folded"
      layoutId={reducedMotion ? undefined : `${idPrefix}-shell`}
      transition={reducedMotion ? { duration: 0 } : AM_SPRING}
      onClick={onExpand}
      className={amFoldedClass(surface)}
    >
      <FoldedLeadButton
        agent={data.agent}
        ariaText={ariaText}
        expandBtnRef={expandBtnRef}
        onExpand={onExpand}
      />
      <FoldedToolStack
        steps={executedSteps}
        liveTick={liveTick}
        hoveredId={hoveredId}
        onHoverChange={setHoveredId}
      />
      <FoldedStatusTail state={data.state} durationText={durationText} />
    </motion.div>
  );
}
