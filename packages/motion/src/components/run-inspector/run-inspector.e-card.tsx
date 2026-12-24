import { cn } from "@matt-ui/utils";
import { ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import {
  computeScopeMetrics,
  formatRiDuration,
  splitAgentChildren,
} from "./run-inspector.a-model.js";
import { RiSpanGlyph, RiStatusPill } from "./run-inspector.b-icons.js";
import { RunAgentTraceList } from "./run-inspector.d-trace.js";
import type { RunInspectorLabels, RunInspectorSurface, RunSpan } from "./run-inspector.types.js";
import { riAgentCardClass } from "./run-inspector.variants.js";

export interface RunAgentCardProps {
  agent: RunSpan;
  surface: RunInspectorSurface;
  selectedId: string | null;
  openCallId: string | null;
  clock: number;
  maxVisibleCalls: number;
  reducedMotion: boolean;
  folded?: boolean;
  onToggleFold?: () => void;
  formatCost: (amount: number) => string;
  labels: RunInspectorLabels;
  onPickAgent: (id: string) => void;
  onToggleCall: (id: string) => void;
  onCloseCall: () => void;
}

function AgentCardHeader({
  agent,
  selected,
  reducedMotion,
  labels,
  onPick,
}: {
  agent: RunSpan;
  selected: boolean;
  reducedMotion: boolean;
  labels: RunInspectorLabels;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      data-ri-pick={agent.id}
      aria-pressed={selected}
      onClick={onPick}
      className="flex w-full cursor-pointer flex-col gap-1.5 rounded-md border-0 bg-transparent p-0.5 text-left transition-colors hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-flex size-[22px] shrink-0 items-center justify-center rounded-[6px] bg-secondary/80 ring-1 ring-border/70"
          >
            <RiSpanGlyph icon={agent.icon} kind="llm" />
          </span>
          <div className="min-w-0">
            <p className="m-0 truncate text-[13px] leading-4 font-medium text-foreground">
              {agent.name}
            </p>
            {agent.model ? (
              <p className="m-0 truncate text-[11px] leading-[14px] text-muted-foreground">
                {agent.model}
              </p>
            ) : null}
          </div>
        </div>
        <RiStatusPill status={agent.status} reducedMotion={reducedMotion} labels={labels} />
      </div>
      {agent.task ? (
        <p className="m-0 line-clamp-2 text-xs leading-4 text-muted-foreground">{agent.task}</p>
      ) : null}
    </button>
  );
}

function AgentCardFooter({
  costText,
  durationText,
  subCount,
  folded,
  labels,
  onToggleFold,
}: {
  costText: string;
  durationText: string;
  subCount: number;
  folded?: boolean;
  labels: RunInspectorLabels;
  onToggleFold?: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 pt-1 text-[11.5px] leading-4 text-muted-foreground tabular-nums">
      <span>
        <strong className="font-medium text-foreground">{costText}</strong>
        {" · "}
        {durationText}
      </span>
      {subCount > 0 && onToggleFold ? (
        <button
          type="button"
          data-ri-fold=""
          aria-expanded={!folded}
          aria-label={labels.foldBranchLabel(subCount, !folded)}
          onClick={onToggleFold}
          className="inline-flex h-5 cursor-pointer items-center gap-0.5 rounded px-1 text-[11.5px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          <span>{subCount}</span>
          <ChevronDown
            size={12}
            strokeWidth={1.8}
            aria-hidden="true"
            className={cn(
              "transition-transform duration-200 motion-reduce:transition-none",
              folded && "-rotate-90",
            )}
          />
        </button>
      ) : null}
    </div>
  );
}

export function RunAgentCard(p: RunAgentCardProps) {
  const [expandedCalls, setExpandedCalls] = useState(false);
  const { calls, subAgents } = splitAgentChildren(p.agent);
  const totals = computeScopeMetrics([p.agent], p.clock);
  const isSelected = p.selectedId === p.agent.id;
  const winStart = p.agent.start;
  const winEnd = Math.max(winStart + 1, p.agent.end ?? p.clock);

  const dimmed = p.selectedId !== null && !isSelected;

  return (
    <motion.div
      data-ri-agent={p.agent.id}
      data-kept={isSelected ? "true" : undefined}
      initial={p.reducedMotion ? false : { opacity: 0, y: 8, scale: 0.985 }}
      animate={{ opacity: dimmed ? 0.4 : 1, y: 0, scale: 1 }}
      transition={p.reducedMotion ? { duration: 0 } : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className={riAgentCardClass(p.surface, isSelected, dimmed)}
    >
      <AgentCardHeader
        agent={p.agent}
        selected={isSelected}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
        onPick={() => p.onPickAgent(p.agent.id)}
      />
      <RunAgentTraceList
        calls={calls}
        winStart={winStart}
        winEnd={winEnd}
        clock={p.clock}
        openCallId={p.openCallId}
        expanded={expandedCalls}
        maxVisible={p.maxVisibleCalls}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
        onToggleExpand={() => setExpandedCalls((v) => !v)}
        onToggleCall={p.onToggleCall}
        onCloseCall={p.onCloseCall}
      />
      <AgentCardFooter
        costText={p.formatCost(totals.cost)}
        durationText={formatRiDuration(totals.durationMs)}
        subCount={subAgents.length}
        folded={p.folded}
        labels={p.labels}
        onToggleFold={p.onToggleFold}
      />
    </motion.div>
  );
}
