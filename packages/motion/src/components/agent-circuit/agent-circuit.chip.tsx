"use client";

import { Cpu, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import type { ComputedCircuitState } from "./agent-circuit.model.js";
import { ChipStatusBar } from "./agent-circuit.svg.js";
import type { AgentCircuitData, AgentCircuitLabels } from "./agent-circuit.types.js";
import { acircChip, acircChipColumn, acircRetryButton } from "./agent-circuit.variants.js";

export interface CircuitViewContext {
  labels: AgentCircuitLabels;
  formatDuration: (ms: number) => string;
  formatStartTime: (seconds: number) => string;
  reducedMotion: boolean;
}

function resolveCallingStatus(
  data: AgentCircuitData,
  state: ComputedCircuitState,
  labels: AgentCircuitLabels,
): { text: string; toneClass: string } {
  const active = state.activeStep;
  const tool = data.tools.find((t) => t.id === active?.step.tool);
  const name = tool?.name ?? active?.step.tool ?? "";
  if (active && active.retryAttempt > 0) {
    return {
      text: labels.retrying(name, active.retryAttempt, active.retryTotal),
      toneClass: "text-foreground",
    };
  }
  const text = tool?.kind === "person" ? labels.waitingPerson(name) : labels.calling(name);
  return { text, toneClass: "text-foreground" };
}

function resolveChipStatus(
  data: AgentCircuitData,
  state: ComputedCircuitState,
  labels: AgentCircuitLabels,
): { text: string; toneClass: string } {
  if (state.phase === "ready") return { text: labels.ready, toneClass: "text-muted-foreground" };
  if (state.phase === "thinking") return { text: labels.thinking, toneClass: "text-foreground" };
  if (state.phase === "done") {
    return { text: data.outcome?.done ?? labels.done, toneClass: "text-success" };
  }
  if (state.phase === "stopped") {
    return { text: data.outcome?.stopped ?? labels.stopped, toneClass: "text-destructive" };
  }
  return resolveCallingStatus(data, state, labels);
}

function ChipIdentity({ data }: { data: AgentCircuitData }) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1.5">
        <span className="inline-flex size-4 shrink-0 items-center justify-center text-foreground">
          {data.model.icon ?? <Cpu className="size-3.5" aria-hidden="true" />}
        </span>
        <span className="truncate text-[13.5px] font-semibold tracking-[-0.01em] text-foreground">
          {data.agent}
        </span>
      </div>
      <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
        {data.model.name}
      </p>
      {data.task && (
        <p className="mt-2.5 line-clamp-2 text-[12.5px] leading-snug text-foreground/90">
          {data.task}
        </p>
      )}
    </div>
  );
}

function ChipFooter({
  data,
  state,
  view,
}: {
  data: AgentCircuitData;
  state: ComputedCircuitState;
  view: CircuitViewContext;
}) {
  const status = resolveChipStatus(data, state, view.labels);
  const modelColor = data.model.color ?? "var(--ui-palette-blue)";
  const timingParts = [view.formatDuration(state.elapsedLatency)];
  if (typeof data.startedAt === "number") {
    timingParts.push(view.labels.startedFrom(view.formatStartTime(data.startedAt)));
  }

  return (
    <div className="mt-3 flex flex-col gap-1.5">
      <p
        data-slot="agent-circuit-status"
        aria-live="polite"
        className={`truncate text-[12.5px] font-semibold ${status.toneClass}`}
      >
        {status.text}
      </p>
      <p className="truncate font-mono text-[11px] text-muted-foreground">
        {timingParts.join(" · ")}
      </p>
      <span className="sr-only">
        {view.labels.stepProgress(state.completedCount, state.totalSteps)}
      </span>
      <div className="pt-1">
        <ChipStatusBar
          phase={state.phase}
          modelColor={modelColor}
          reducedMotion={view.reducedMotion}
        />
      </div>
    </div>
  );
}

/** 左侧 Agent 芯片与可选失败重试按钮 */
export function AgentChipPanel({
  data,
  state,
  view,
  onRetry,
}: {
  data: AgentCircuitData;
  state: ComputedCircuitState;
  view: CircuitViewContext;
  onRetry?: () => void;
}) {
  return (
    <div className={acircChipColumn}>
      <div data-slot="agent-circuit-chip" className={acircChip}>
        <ChipIdentity data={data} />
        <ChipFooter data={data} state={state} view={view} />
      </div>

      {state.phase === "stopped" && onRetry && (
        <motion.button
          type="button"
          data-slot="agent-circuit-retry"
          initial={view.reducedMotion ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: view.reducedMotion ? 0 : 0.18 }}
          onClick={onRetry}
          className={acircRetryButton}
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          <span>{view.labels.retryRun}</span>
        </motion.button>
      )}
    </div>
  );
}
