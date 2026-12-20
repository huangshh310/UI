import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from "react";
import { cn } from "@matt-ui/utils";
import { PixelMark, StepArrow, StepStatusIcon, ToolTiles } from "./agent-loop.art.js";
import { loopStepExtra, loopTokens } from "./agent-loop.model.js";
import { loopStates } from "./agent-loop.variants.js";
import type { AgentLoopLabels, LoopStep } from "./agent-loop.types.js";

const cardStates: Record<LoopStep["status"], string> = {
  queued: loopStates.cardQueued,
  done: loopStates.cardDone,
  running: loopStates.cardRunning,
  failed: loopStates.cardFailed,
};

const runningWash: CSSProperties = {
  backgroundImage:
    "radial-gradient(ellipse 95% 85% at 15% 0%, color-mix(in srgb, var(--loop-blue) 12%, transparent), transparent 72%)",
};

interface StepsProps {
  steps: LoopStep[];
  runs: Map<string, number>;
  stacked: boolean;
  selectedId?: string;
  labels: AgentLoopLabels;
  formatTime: (ms: number) => string;
  formatValue?: (value: number) => string;
  onOpen: (step: LoopStep, element: HTMLElement) => void;
}

function StepMeta({
  step,
  labels,
  formatValue,
}: {
  step: LoopStep;
  labels: AgentLoopLabels;
  formatValue?: (value: number) => string;
}) {
  const tokens =
    step.tokens !== undefined && formatValue ? formatValue(step.tokens) : loopTokens(step.tokens);
  return (
    <span className={loopStates.meta}>
      {tokens ? (
        <span className="truncate">{labels.tokens(tokens)}</span>
      ) : (
        <span aria-hidden="true">–</span>
      )}
      <ToolTiles tools={step.tools} />
    </span>
  );
}

function StepTop({ step, index }: { step: LoopStep; index: number }) {
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      <PixelMark
        id={step.agent?.id ?? step.id}
        color={step.agent?.color}
        index={index}
        working={step.status === "running"}
      />
      <span
        className={cn(
          "truncate text-[13px] font-semibold tracking-[-0.01em]",
          step.status === "queued" && "font-medium text-muted-foreground",
        )}
      >
        {step.label}
      </span>
      {step.logo ? (
        <span className={loopStates.modelTile} title={step.model} aria-hidden="true">
          {step.logo}
        </span>
      ) : null}
      <span className="ml-auto flex shrink-0 items-center">
        <StepStatusIcon status={step.status} />
      </span>
    </span>
  );
}

function Progress({ step, labels }: { step: LoopStep; labels: AgentLoopLabels }) {
  const percent = step.progress === undefined ? undefined : Math.round(step.progress * 100);
  return (
    <span
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="progressbar"
      aria-label={labels.stepProgress(step.label)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={loopStates.progress}
    >
      <span
        className={cn(loopStates.progressBar, percent === undefined && "w-1/3 animate-pulse")}
        style={percent === undefined ? undefined : { width: `${percent}%` }}
      />
    </span>
  );
}

function StepCard(props: {
  step: LoopStep;
  index: number;
  total: number;
  runs: number;
  stacked: boolean;
  selected: boolean;
  last: boolean;
  labels: AgentLoopLabels;
  formatTime: (ms: number) => string;
  formatValue?: (value: number) => string;
  onOpen: (step: LoopStep, element: HTMLElement) => void;
}) {
  const { step, stacked, labels } = props;
  const active = step.status === "done" || step.status === "running";
  return (
    <span
      className={cn(
        "flex min-w-0 flex-1 items-center",
        stacked ? "w-full flex-col gap-1.5" : "gap-1.5",
      )}
    >
      <button
        type="button"
        data-slot="agent-loop-step"
        aria-expanded={props.selected}
        data-loop-step={step.id}
        style={step.status === "running" ? runningWash : undefined}
        className={cn(
          loopStates.card,
          cardStates[step.status],
          stacked && "w-full",
          props.selected && "ring-2 ring-ring",
        )}
        onClick={(event) => props.onOpen(step, event.currentTarget)}
      >
        <StepTop step={step} index={props.index} />
        <span className={loopStates.summary}>{step.summary ?? labels.waitingSummary}</span>
        <StepMeta step={step} labels={labels} formatValue={props.formatValue} />
        <span className="sr-only">
          ，{loopStepExtra(step, props.index, props.total, props.runs, labels, props.formatTime)}
        </span>
        {step.status === "running" ? <Progress step={step} labels={labels} /> : null}
      </button>
      {props.last ? null : <StepArrow active={active} vertical={stacked} />}
    </span>
  );
}

function moveFocus(event: ReactKeyboardEvent<HTMLDivElement>, total: number) {
  const buttons = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>("[data-loop-step]"),
  );
  const at = buttons.indexOf(event.target as HTMLButtonElement);
  if (at < 0) return;
  const moves: Record<string, number> = {
    ArrowRight: at + 1,
    ArrowDown: at + 1,
    ArrowLeft: at - 1,
    ArrowUp: at - 1,
    Home: 0,
    End: total - 1,
  };
  const next = moves[event.key];
  if (next === undefined) return;
  event.preventDefault();
  buttons[Math.max(0, Math.min(total - 1, next))]?.focus();
}

export function LoopSteps(props: StepsProps) {
  const { steps, runs, stacked, selectedId, labels, formatTime, formatValue, onOpen } = props;
  return (
    <div
      data-slot="agent-loop-steps"
      role="toolbar"
      tabIndex={-1}
      aria-label={labels.stepsRegion}
      className={cn("flex min-w-0 flex-1 items-stretch", stacked ? "flex-col gap-1.5" : "gap-1.5")}
      onKeyDown={(event) => moveFocus(event, steps.length)}
    >
      {steps.map((step, index) => (
        <StepCard
          key={step.id}
          step={step}
          index={index}
          total={steps.length}
          runs={runs.get(step.id) ?? 1}
          stacked={stacked}
          selected={selectedId === step.id}
          last={index === steps.length - 1}
          labels={labels}
          formatTime={formatTime}
          formatValue={formatValue}
          onOpen={onOpen}
        />
      ))}
    </div>
  );
}
