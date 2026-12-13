import { cn } from "@matt-ui/utils";
import { Check, CircleCheck, CornerDownRight, Pause, Play, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { AgentSteeringProps, SteerStep, SteerNote } from "./agent-steering.types.js";
import { steerButton, steerSpring } from "./agent-steering.variants.js";

type RunStatus = NonNullable<AgentSteeringProps["status"]>;
function steerElapsed(ms: number, detail: boolean) {
  const sec = Math.floor(ms / 1000);
  if (sec < 60) return `${detail ? (ms / 1000).toFixed(1) : sec}s`;
  return `${Math.floor(sec / 60)}m ${String(sec % 60).padStart(2, "0")}s`;
}
function SteerClock({
  startedAt,
  status,
  detail = false,
}: {
  startedAt?: number | Date;
  status: RunStatus;
  detail?: boolean;
}) {
  const start = Number(startedAt);
  const [text, setText] = useState("");
  useEffect(() => {
    if (!Number.isFinite(start)) return;
    const update = () => setText(steerElapsed(Math.max(0, Date.now() - start), detail));
    update();
    if (status !== "running") return;
    const timer = setInterval(update, detail ? 100 : 1000);
    return () => clearInterval(timer);
  }, [start, status, detail]);
  return Number.isFinite(start) && text ? (
    <>
      {!detail && " · "}
      {text}
    </>
  ) : null;
}
function SteerRun({ status, startedAt }: { status: RunStatus; startedAt?: number | Date }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs text-muted-foreground tabular-nums">
      <span
        aria-hidden
        className={cn(
          "relative size-1.5 rounded-full",
          { paused: "bg-warning", done: "bg-success", running: "bg-(--steer-blue)" }[status],
        )}
      >
        {status === "running" && (
          <span data-slot="steer-pulse" className="absolute inset-0 rounded-full bg-inherit" />
        )}
      </span>
      <span>
        {{ running: "运行中", paused: "已暂停", done: "已完成" }[status]}
        {status !== "paused" && <SteerClock status={status} startedAt={startedAt} />}
      </span>
    </span>
  );
}
type SteerHeaderProps = Pick<
  AgentSteeringProps,
  "agent" | "title" | "startedAt" | "steps" | "onPause" | "onResume"
> & { status: RunStatus };
export function SteerHeader(props: SteerHeaderProps) {
  const { title, agent, status, steps, startedAt, onPause, onResume } = props;
  const paused = status === "paused",
    active = steps.findIndex((s) => s.status === "active");
  const change = paused ? onResume : onPause;
  const Icon = paused ? Play : Pause;
  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-0 border-b border-solid border-border px-(--steer-pad) py-[12px]">
      <Sparkles
        aria-hidden
        size={16}
        className={cn("shrink-0", paused ? "text-warning" : "text-(--steer-blue)")}
        fill="currentColor"
        strokeWidth={1}
      />
      <div className="min-w-0 flex-1 basis-24">
        <h2 className="m-0 text-[13px] leading-5 font-medium wrap-anywhere">{title}</h2>
        <div className="flex flex-wrap gap-x-1.5 text-xs leading-5 text-muted-foreground">
          {agent && (
            <>
              <bdi className="truncate">{agent}</bdi>
              <span>·</span>
            </>
          )}
          <span className="tabular-nums">
            {active >= 0 && status !== "done"
              ? `第 ${active + 1}/${steps.length} 步`
              : `共 ${steps.length} 步`}
          </span>
        </div>
      </div>
      <SteerRun status={status} startedAt={startedAt} />
      {change && status !== "done" && (
        <button
          type="button"
          aria-label={paused ? "继续运行" : "暂停运行"}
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
function SteerPicked({ note }: { note: SteerNote }) {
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
        {note.picked === "now" ? "已立即执行" : "已采纳"}
      </span>
    </motion.div>
  );
}
function SteerDuration({ step, status }: { step: SteerStep; status: RunStatus }) {
  if (step.status === "active")
    return status === "running" ? (
      <SteerClock startedAt={step.startedAt} status={status} detail />
    ) : null;
  if (typeof step.duration === "string") return step.duration;
  return step.duration !== undefined && Number.isFinite(step.duration)
    ? steerElapsed(Math.max(0, step.duration), true)
    : null;
}
export function SteerPlan({ steps, status }: { steps: readonly SteerStep[]; status: RunStatus }) {
  return (
    <ol aria-label="执行计划" className="m-0 list-none px-(--steer-pad) pt-2.5 pb-3">
      {steps.map((step) => {
        const active = step.status === "active",
          running = status === "running";
        return (
          <motion.li
            layout="position"
            transition={steerSpring}
            key={step.id}
            aria-current={active ? "step" : undefined}
            className="relative grid grid-cols-[16px_minmax(0,1fr)] items-start gap-x-2.5 py-1.5 before:absolute before:top-[25px] before:bottom-0 before:left-[7.5px] before:w-px before:bg-border last:before:hidden"
          >
            <span className="grid h-5 place-items-center">
              <SteerMarker status={step.status} running={running} />
            </span>
            <div className="min-w-0">
              <div className="flex items-start justify-between gap-2">
                <bdi
                  data-slot={active && running ? "steer-current" : undefined}
                  className={
                    active ? "font-medium wrap-anywhere" : "wrap-anywhere text-muted-foreground"
                  }
                >
                  {step.title}
                </bdi>
                <span className="shrink-0 text-xs leading-5 text-muted-foreground tabular-nums">
                  <SteerDuration step={step} status={status} />
                </span>
              </div>
              {step.notes?.map((note) => (
                <SteerPicked key={note.id} note={note} />
              ))}
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}
