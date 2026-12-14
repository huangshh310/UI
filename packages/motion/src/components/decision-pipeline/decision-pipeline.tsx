"use client";
import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";
import { useState, useEffect } from "react";
import {
  pipeDuration,
  pipeCost,
  pipelineStages,
  PipeWire,
  PipeRequest,
  StageButton,
  type Stage,
} from "./decision-pipeline.nodes.js";
import type { DecisionPipelineProps, PipeRun } from "./decision-pipeline.types.js";
import { decisionPipelineVariants, pipeTrack, pipeButton } from "./decision-pipeline.variants.js";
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
