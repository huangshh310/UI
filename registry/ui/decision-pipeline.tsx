// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileSearch,
  GitFork,
  LucideSparkles,
  MessageSquare,
  Pause,
  Play,
  UserRound,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useState,
  useSyncExternalStore,
} from "react";

export const decisionPipelineVariants =
  "@container/pipeline mx-auto box-border w-full min-w-0 max-w-[756px] font-sans text-xs leading-4 text-card-foreground [&_*]:box-border";
export const pipeCard =
  "relative flex min-h-[158px] w-full min-w-0 flex-col items-stretch justify-start gap-0.5 rounded-lg bg-card p-1.5 text-left shadow-sm ring-1 ring-border/40";
export const pipeButton =
  "m-0 cursor-pointer appearance-none rounded-md border-0 bg-transparent p-1 font-[inherit] text-inherit outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring";
export const pipeTrack =
  "relative grid grid-cols-1 gap-12 @min-[720px]/pipeline:grid-cols-3 @min-[720px]/pipeline:gap-x-[84px] @min-[720px]/pipeline:gap-y-[76px]";
export type PipeStepKind = string;
export type PipeStepStatus = "waiting" | "working" | "done" | "skipped";
export interface PipeStep {
  id: string;
  kind: PipeStepKind;
  label: string;
  ask?: string;
}
export interface PipeResult {
  value: string;
  score?: number;
  wire?: string;
  ask?: string;
  missing?: boolean;
  ms: number;
  cost: number;
}
export interface PipeSource {
  name: string;
  logo?: ReactNode;
}
export interface PipeAction {
  label: string;
  via?: string;
  logo?: ReactNode;
  status: string;
  person?: string | boolean;
}
export interface PipeRun {
  id: string;
  title: string;
  source?: PipeSource;
  text?: string;
  results: Record<string, PipeResult>;
  action: PipeAction;
}
export interface DecisionPipelineProps extends Omit<ComponentProps<"div">, "children"> {
  steps: readonly PipeStep[];
  runs: readonly PipeRun[];
  autoPlay?: boolean;
}
function pipeDuration(ms: number) {
  if (ms >= 60000) return (ms / 60000).toFixed(1) + " min";
  if (ms >= 1000) return (ms / 1000).toFixed(1) + " s";
  return ms.toFixed(2) + " ms";
}
function pipeCost(value: number) {
  return (
    "$" +
    value.toLocaleString("en-US", {
      minimumFractionDigits: value >= 1 ? 2 : 5,
      maximumFractionDigits: value >= 1 ? 2 : 5,
    })
  );
}
interface Stage {
  label: string;
  kind: string;
  question?: string;
  value: string;
  wire: string;
  result?: PipeResult;
  status: string;
  logo?: PipeRun["action"]["logo"];
}
function pipelineStages(run: PipeRun, steps: readonly PipeStep[], progress: number) {
  const stages: Stage[] = steps.map((step, i) => {
    const result = Object.hasOwn(run.results, step.id) ? run.results[step.id] : undefined;
    const { status, value, wire } = stageValues(result, progress, i);
    return {
      label: step.label,
      kind: step.kind,
      question: result?.ask ?? step.ask,
      result,
      status,
      value,
      wire,
    };
  });
  const { action } = run;
  stages.push({
    label: action.label,
    kind: action.person ? "review" : "action",
    logo: action.logo,
    question: action.via,
    value: action.status,
    status: progress >= steps.length ? "done" : "waiting",
    wire: String(stages.filter((stage) => stage.result).length),
  });
  return stages;
}
const icons = new Map([
  [
    "extract",
    <FileSearch key="extract" className="shrink-0 text-muted-foreground" size={15} aria-hidden />,
  ],
  [
    "check",
    <CheckCircle2 key="check" className="shrink-0 text-muted-foreground" size={15} aria-hidden />,
  ],
  [
    "route",
    <GitFork key="route" className="shrink-0 text-muted-foreground" size={15} aria-hidden />,
  ],
  [
    "review",
    <UserRound key="review" className="shrink-0 text-muted-foreground" size={15} aria-hidden />,
  ],
]);

const stageNames = new Map([
  ["extract", "Extraction"],
  ["check", "Fact check"],
  ["infer", "Inference"],
  ["route", "Decision"],
]);
function StageText({ node }: { node: Stage }) {
  const outcome = node.kind === "review" || node.kind === "action";
  const ready = node.status === "done";
  return (
    <>
      <StageHead node={node} ready={ready} outcome={outcome} />
      <StageBody node={node} ready={ready} outcome={outcome} />
      <span className="flex h-6 items-center gap-2 px-2 text-[11px] text-muted-foreground tabular-nums">
        {ready && node.result ? (
          <>
            {pipeDuration(node.result.ms)} · {pipeCost(node.result.cost)}
            <span className="ml-auto">{node.result.score?.toFixed(2)}</span>
          </>
        ) : (
          "–"
        )}
      </span>
    </>
  );
}
interface StageProps {
  node: Stage;
  incoming: string;
  open: boolean;
  toggle: () => void;
}
function StageButton({ node, incoming, open, toggle }: StageProps) {
  const id = useId();
  const complete = node.status === "done";
  return (
    <>
      <button
        type="button"
        className={cn(
          pipeButton,
          pipeCard,
          "focus-visible:ring-ring",
          node.status === "working" && "bg-linear-to-l from-trail/10 to-card ring-trail/30",
          open && "ring-info",
        )}
        data-status={node.status}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={toggle}
        onBlur={() => {
          if (open) toggle();
        }}
      >
        <StageText node={node} />
      </button>
      {open && (
        <div
          id={id}
          className="relative z-(--ui-z-popover) mt-2 grid gap-1 rounded-lg bg-popover p-3 break-words text-popover-foreground shadow-lg ring-1 ring-border @min-[720px]/pipeline:absolute @min-[720px]/pipeline:inset-x-0"
        >
          <span className="text-muted-foreground">Received</span>
          {node.status === "waiting" ? "Waiting" : incoming}
          <span className="mt-1 text-muted-foreground">Passed on</span>
          {complete ? node.wire : node.status}
        </div>
      )}
    </>
  );
}
function PipeWire({ turn, label }: { turn: boolean; label?: string }) {
  const reduce = useReducedMotion();
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute top-full left-1/2 flex h-12 w-px items-center justify-center bg-trail/30",
        turn
          ? "@min-[720px]/pipeline:right-1/2 @min-[720px]/pipeline:left-auto @min-[720px]/pipeline:h-[76px] @min-[720px]/pipeline:w-[calc(200%+168px)] @min-[720px]/pipeline:bg-transparent"
          : "@min-[720px]/pipeline:top-1/2 @min-[720px]/pipeline:left-full @min-[720px]/pipeline:h-px @min-[720px]/pipeline:w-[84px]",
      )}
    >
      {turn && (
        <svg
          viewBox="0 0 600 76"
          preserveAspectRatio="none"
          className="absolute inset-0 hidden size-full overflow-visible text-trail/35 @min-[720px]/pipeline:block"
        >
          <path
            vectorEffect="non-scaling-stroke"
            d="M600 0 V26 Q600 38 588 38 H12 Q0 38 0 50 V76"
            fill="none"
            stroke="currentColor"
          />
          <circle cy="76" r="3" fill="var(--ui-card)" stroke="currentColor" />
          <circle cx="600" r="3" fill="var(--ui-card)" stroke="currentColor" />
        </svg>
      )}
      {!turn && (
        <span className="absolute inset-x-0 hidden justify-between @min-[720px]/pipeline:flex">
          <i className="-ml-0.5 size-1.5 rounded-full bg-card ring-1 ring-trail/50" />
          <i className="-mr-0.5 size-1.5 rounded-full bg-card ring-1 ring-trail/50" />
        </span>
      )}
      {label && (
        <motion.span
          key={label}
          initial={false}
          animate={{ x: reduce ? 0 : [turn ? 32 : -22, 0] }}
          className="absolute max-w-[84px] -translate-y-3 truncate rounded-sm bg-card px-1.5 py-0.5 font-mono text-[11px] text-trail-strong shadow-sm"
        >
          {label}
        </motion.span>
      )}
    </div>
  );
}
function PipeRequest({ run }: { run: PipeRun }) {
  return (
    <div className={pipeCard}>
      <div className="flex items-center gap-2 p-2">
        <span className="grid size-6 place-items-center rounded-md bg-trail/10 text-trail-strong">
          {run.source?.logo ?? <MessageSquare size={14} aria-hidden />}
        </span>
        <span>
          <strong className="block font-medium">{run.source?.name ?? "Request"}</strong>
          <span className="block text-muted-foreground">Input</span>
        </span>
      </div>
      <div className="flex-1 rounded-md bg-muted/40 p-2.5">
        <strong className="mb-1 block truncate text-[13px] font-medium" title={run.title}>
          {run.title}
        </strong>
        <span className="line-clamp-3 text-muted-foreground">{run.text}</span>
      </div>
    </div>
  );
}
function stageValues(result: PipeResult | undefined, progress: number, i: number) {
  if (!result) return { status: "skipped", value: "Skipped", wire: "Skipped" };
  const status = progress > i ? "done" : progress === i ? "working" : "waiting";
  const value = result.missing ? "Not in input" : result.value;
  return { status, value, wire: result.missing ? value : (result.wire ?? value) };
}

interface StageLabelProps {
  node: Stage;
  ready: boolean;
  outcome: boolean;
}
function StageHead({ node, outcome, ready }: StageLabelProps) {
  const icon = icons.get(node.kind) ?? (
    <LucideSparkles className="shrink-0" size={15} aria-hidden />
  );
  return (
    <span className="flex items-center gap-2 p-2">
      <span className="grid size-6 shrink-0 place-items-center rounded-md bg-card shadow-sm ring-1 ring-border/50">
        {node.logo ?? icon}
      </span>
      <span className="min-w-0 flex-1">
        <strong className="block truncate text-[13px] font-medium">{node.label}</strong>
        <span className="block truncate text-[11px] text-muted-foreground">
          {outcome ? node.question : (stageNames.get(node.kind) ?? node.kind)}
        </span>
      </span>
      <span
        className={cn(
          "size-2 rounded-full",
          ready
            ? "bg-success/70"
            : node.status === "working"
              ? "bg-trail motion-safe:animate-pulse"
              : "bg-border",
        )}
      />
      <span className="sr-only">{node.status}</span>
    </span>
  );
}
function StageBody({ node, outcome, ready }: StageLabelProps) {
  return (
    <span className="grid gap-1.5 rounded-md bg-muted/40 p-2.5">
      <span className="grid grid-cols-[48px_1fr] gap-1">
        <span className="text-muted-foreground">{outcome ? "Result" : "Asks"}</span>
        <span className="truncate" title={node.question}>
          {outcome ? (ready ? node.value : "–") : node.question}
        </span>
      </span>
      <span className="grid grid-cols-[48px_1fr] gap-1">
        <span className="text-muted-foreground">{outcome ? "Calls" : "Answer"}</span>
        <strong className="truncate font-medium" title={ready ? node.value : undefined}>
          {ready
            ? outcome
              ? node.wire
              : node.value
            : node.status === "working"
              ? "Working…"
              : "–"}{" "}
        </strong>
      </span>
    </span>
  );
}
function useProgress(size: number, count: number, auto: boolean) {
  const motionPreference = useReducedMotion();
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => motionPreference,
    () => false,
  );
  const [manual, set] = useState<boolean>();
  const [index, move] = useState(0);
  const [tick, advance] = useState(0);
  const [open, show] = useState(-1);
  const playing = manual ?? (auto && !reduced);
  const progress = playing && !reduced ? Math.min(tick, count) : count;
  useEffect(() => {
    if (!playing || open >= 0 || !size) return;
    const id = setTimeout(
      () => {
        if (progress < count) advance((n) => n + 1);
        else {
          move((index + 1) % size);
          advance(0);
        }
      },
      progress < count ? 850 : 3200,
    );
    return () => clearTimeout(id);
  }, [size, count, playing, open, progress, index]);
  function change(by: number) {
    move((index + size + by) % size);
    advance(0);
    show(-1);
  }
  return {
    index: index % Math.max(1, size),
    progress,
    playing,
    change,
    toggle: () => set(!playing),
    open,
    show,
  };
}
function PipelineSummary({ nodes, run }: { nodes: Stage[]; run: PipeRun }) {
  const done = nodes.filter((n) => n.result && n.status === "done");
  const ms = done.reduce((a, n) => a + n.result!.ms, 0);
  const cost = done.reduce((a, n) => a + n.result!.cost, 0);
  return (
    <output className="flex-1 tabular-nums">
      {nodes.at(-1)?.status === "done" && (
        <span className="sr-only">
          {run.title}: {run.action.label}, {run.action.status} ·{" "}
        </span>
      )}
      {done.length} {done.length === 1 ? "call" : "calls"} in {pipeDuration(ms)} for{" "}
      {pipeCost(cost)}
    </output>
  );
}
interface TrackProps {
  nodes: Stage[];
  run: PipeRun;
  open: number;
  show: (index: number) => void;
}
function Track({ nodes, run, open, show }: TrackProps) {
  const input = run.text ?? run.title;
  return (
    <div className={pipeTrack}>
      {[null, ...nodes].map((node, i) => {
        const incoming = nodes[i - 2]?.wire ?? input;
        return (
          <div key={i} className="relative min-w-0">
            {node ? (
              <StageButton
                node={node}
                incoming={incoming}
                open={open === i}
                toggle={() => show(open === i ? -1 : i)}
              />
            ) : (
              <PipeRequest run={run} />
            )}
            {i < nodes.length && (
              <PipeWire
                turn={i % 3 === 2}
                label={!node ? "text" : node.status === "done" ? node.wire : undefined}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
export function DecisionPipeline({
  steps,
  runs,
  autoPlay = true,
  className,
  ...props
}: DecisionPipelineProps) {
  const { index, progress, playing, change, toggle, open, show } = useProgress(
    runs.length,
    steps.length,
    autoPlay,
  );
  const run = runs[index];
  if (!run) return <output>No requests</output>;
  const nodes = pipelineStages(run, steps, progress);

  return (
    <div
      {...props}
      className={cn(decisionPipelineVariants, className)}
      data-slot="decision-pipeline"
    >
      <fieldset
        className="m-0 min-w-0 border-0 p-0"
        onKeyDownCapture={(e) => {
          if (e.key === "Escape") show(-1);
        }}
      >
        <Track nodes={nodes} run={run} open={open} show={show} />
        <div className="mt-4 flex flex-wrap items-center gap-1 text-muted-foreground">
          <PipelineSummary nodes={nodes} run={run} />
          <div className="flex items-center gap-1 rounded-md bg-card shadow-sm">
            <Playback
              playing={playing}
              toggle={toggle}
              change={change}
              index={index}
              size={runs.length}
            />
          </div>
        </div>
      </fieldset>
    </div>
  );
}
function Playback({
  playing,
  toggle,
  change,
  index,
  size,
}: {
  playing: boolean;
  toggle: () => void;
  change: (by: number) => void;
  index: number;
  size: number;
}) {
  const Icon = playing ? Pause : Play;
  return (
    <>
      {" "}
      <button
        type="button"
        className={cn(pipeButton, "inline-flex items-center gap-1")}
        onClick={toggle}
      >
        <Icon aria-hidden size={13} />
        {playing ? "Pause" : "Play"}
      </button>
      {!playing && (
        <>
          <button
            type="button"
            className={pipeButton}
            aria-label="Previous"
            onClick={() => change(-1)}
          >
            <ChevronLeft size={14} />
          </button>
          {index + 1} / {size}
          <button type="button" className={pipeButton} aria-label="Next" onClick={() => change(1)}>
            <ChevronRight size={14} />
          </button>
        </>
      )}
    </>
  );
}

const subscribeMotion = () => () => {};
