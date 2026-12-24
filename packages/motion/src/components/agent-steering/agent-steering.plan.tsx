import { cn } from "@matt-ui/utils";
import { Check, CircleCheck, CornerDownRight, Pause, Play, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import type {
  AgentSteeringLabels,
  AgentSteeringRunState,
  SteerNote,
  SteerStep,
} from "./agent-steering.types.js";
import { steerButton, steerSpring } from "./agent-steering.variants.js";

function SteerClock({
  startedAt,
  runState,
  detail = false,
  formatValue,
}: {
  startedAt?: number | Date;
  runState: AgentSteeringRunState;
  detail?: boolean;
  formatValue: (ms: number, detail: boolean) => string;
}) {
  const start = Number(startedAt);
  const [text, setText] = useState("");
  useEffect(() => {
    if (!Number.isFinite(start)) return;
    const update = () => setText(formatValue(Math.max(0, Date.now() - start), detail));
    update();
    if (runState !== "running") return;
    const timer = setInterval(update, detail ? 100 : 1000);
    return () => clearInterval(timer);
  }, [start, runState, detail, formatValue]);
  if (!Number.isFinite(start) || !text) return null;
  return (
    <>
      {!detail && " · "}
      {text}
    </>
  );
}

function SteerRun({
  runState,
  startedAt,
  labels,
  formatValue,
}: {
  runState: AgentSteeringRunState;
  startedAt?: number | Date;
  labels: AgentSteeringLabels;
  formatValue: (ms: number, detail: boolean) => string;
}) {
  const statusText = { running: labels.running, paused: labels.paused, done: labels.done }[
    runState
  ];
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs text-muted-foreground tabular-nums">
      <span
        aria-hidden
        className={cn(
          "relative size-1.5 rounded-full",
          { paused: "bg-warning", done: "bg-success", running: "bg-(--steer-blue)" }[runState],
        )}
      >
        {runState === "running" && (
          <span data-slot="steer-pulse" className="absolute inset-0 rounded-full bg-inherit" />
        )}
      </span>
      <span>
        {statusText}
        {runState !== "paused" && (
          <SteerClock runState={runState} startedAt={startedAt} formatValue={formatValue} />
        )}
      </span>
    </span>
  );
}

export interface SteerHeaderProps {
  title: ReactNode;
  agent?: string;
  steps?: readonly SteerStep[];
  runState: AgentSteeringRunState;
  startedAt?: number | Date;
  showRunMeta: boolean;
  labels: AgentSteeringLabels;
  formatValue: (ms: number, detail: boolean) => string;
  onPause?: () => void;
  onResume?: () => void;
}

function formatStepProgress(
  steps: readonly SteerStep[],
  runState: AgentSteeringRunState,
  labels: AgentSteeringLabels,
): string {
  const active = steps.findIndex((s) => s.status === "active");
  return active >= 0 && runState !== "done"
    ? labels.stepProgress(active + 1, steps.length)
    : labels.stepTotal(steps.length);
}

function SteerHeaderMeta({
  agent,
  steps,
  runState,
  showRunMeta,
  labels,
}: Pick<SteerHeaderProps, "agent" | "steps" | "runState" | "showRunMeta" | "labels">) {
  const hasSteps = Boolean(showRunMeta && steps?.length);
  if (!agent && !hasSteps) return null;
  return (
    <div className="flex flex-wrap gap-x-1.5 text-xs leading-5 text-muted-foreground">
      {agent && <bdi className="truncate">{agent}</bdi>}
      {agent && hasSteps && <span>·</span>}
      {hasSteps && steps && (
        <span className="tabular-nums">{formatStepProgress(steps, runState, labels)}</span>
      )}
    </div>
  );
}

export function SteerHeader(props: SteerHeaderProps) {
  const { title, agent, runState, steps, startedAt, showRunMeta, labels, formatValue } = props;
  const paused = runState === "paused";
  const change = paused ? props.onResume : props.onPause;
  const Icon = paused ? Play : Pause;
  return (
    <div
      data-slot="steer-header"
      className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-0 border-b border-solid border-border px-(--steer-pad) py-[12px]"
    >
      <Sparkles
        aria-hidden
        size={16}
        className={cn("shrink-0", showRunMeta && paused ? "text-warning" : "text-(--steer-blue)")}
        fill="currentColor"
        strokeWidth={1}
      />
      <div className="min-w-0 flex-1 basis-24">
        <h2 className="m-0 text-[13px] leading-5 font-medium wrap-anywhere">{title}</h2>
        <SteerHeaderMeta
          agent={agent}
          steps={steps}
          runState={runState}
          showRunMeta={showRunMeta}
          labels={labels}
        />
      </div>
      {showRunMeta && (
        <SteerRun
          runState={runState}
          startedAt={startedAt}
          labels={labels}
          formatValue={formatValue}
        />
      )}
      {showRunMeta && change && runState !== "done" && (
        <button
          type="button"
          aria-label={paused ? labels.resume : labels.pause}
          className={cn(steerButton, "size-7 shadow-xs ring-1 ring-border")}
          onClick={change}
        >
          <Icon aria-hidden size={12} fill="currentColor" />
        </button>
      )}
    </div>
  );
}

function SteerMarker({ status, running }: { status: SteerStep["status"]; running: boolean }) {
  if (status === "done")
    return (
      <CircleCheck
        aria-hidden
        size={14}
        className="fill-(--steer-blue) text-card"
        strokeWidth={2.5}
      />
    );
  if (status === "active")
    return (
      <span
        aria-hidden
        data-slot={running ? "steer-spinner" : undefined}
        className="size-[13px] rounded-full border-[1.5px] border-solid border-border border-t-(--steer-blue) border-r-(--steer-blue)"
      />
    );
  return <span aria-hidden className="size-3 rounded-full border border-dashed border-input" />;
}

function SteerPicked({ note, labels }: { note: SteerNote; labels: AgentSteeringLabels }) {
  return (
    <motion.div
      data-slot="steer-picked"
      layoutId={note.id}
      transition={steerSpring}
      className="relative mt-1 flex min-w-0 flex-wrap items-start gap-x-1.5 gap-y-1 rounded-md bg-card px-2 py-1 text-xs leading-4 shadow-xs ring-1 ring-border"
    >
      <CornerDownRight size={12} className="mt-0.5 shrink-0 text-muted-foreground" aria-hidden />
      <span className="min-w-0 flex-1 basis-20 whitespace-pre-wrap wrap-anywhere">{note.text}</span>
      <span className="ml-auto inline-flex items-center gap-0.5 text-(--steer-blue)">
        <Check size={11} aria-hidden strokeWidth={2.5} />
        {note.picked === "now" ? labels.pickedNow : labels.pickedNext}
      </span>
    </motion.div>
  );
}

function SteerDuration({
  step,
  runState,
  formatValue,
}: {
  step: SteerStep;
  runState: AgentSteeringRunState;
  formatValue: (ms: number, detail: boolean) => string;
}) {
  if (step.status === "active")
    return runState === "running" ? (
      <SteerClock startedAt={step.startedAt} runState={runState} detail formatValue={formatValue} />
    ) : null;
  if (typeof step.duration === "string") return step.duration;
  return step.duration !== undefined && Number.isFinite(step.duration)
    ? formatValue(Math.max(0, step.duration), true)
    : null;
}

function SteerPlanRow({
  step,
  runState,
  labels,
  formatValue,
}: {
  step: SteerStep;
  runState: AgentSteeringRunState;
  labels: AgentSteeringLabels;
  formatValue: (ms: number, detail: boolean) => string;
}) {
  const active = step.status === "active";
  const running = runState === "running";
  return (
    <motion.li
      layout="position"
      transition={steerSpring}
      aria-current={active ? "step" : undefined}
      className={cn(
        "relative grid grid-cols-[16px_minmax(0,1fr)] items-start gap-x-2.5 py-1.5 transition-opacity duration-(--ui-duration-normal) before:absolute before:top-[25px] before:bottom-0 before:left-[7.5px] before:w-px before:bg-border last:before:hidden",
        step.dimmed && "opacity-35",
      )}
    >
      <span className="grid h-5 place-items-center">
        <SteerMarker status={step.status} running={running} />
      </span>
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-2">
          <bdi
            data-slot={active && running ? "steer-current" : undefined}
            className={active ? "font-medium wrap-anywhere" : "wrap-anywhere text-muted-foreground"}
          >
            {step.title}
          </bdi>
          <span className="shrink-0 text-xs leading-5 text-muted-foreground tabular-nums">
            <SteerDuration step={step} runState={runState} formatValue={formatValue} />
          </span>
        </div>
        {step.notes?.map((note) => (
          <SteerPicked key={note.id} note={note} labels={labels} />
        ))}
      </div>
    </motion.li>
  );
}

export function SteerPlan({
  steps,
  runState,
  labels,
  formatValue,
}: {
  steps: readonly SteerStep[];
  runState: AgentSteeringRunState;
  labels: AgentSteeringLabels;
  formatValue: (ms: number, detail: boolean) => string;
}) {
  return (
    <ol
      data-slot="steer-plan"
      aria-label={labels.planList}
      className="m-0 list-none px-(--steer-pad) pt-2.5 pb-3"
    >
      {steps.map((step) => (
        <SteerPlanRow
          key={step.id}
          step={step}
          runState={runState}
          labels={labels}
          formatValue={formatValue}
        />
      ))}
    </ol>
  );
}
