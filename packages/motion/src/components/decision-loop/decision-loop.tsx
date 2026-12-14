"use client";
import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight, Pause, Play, CornerLeftUp } from "lucide-react";
import { useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useState, useRef } from "react";
import type { DecisionLoopProps, LoopRule } from "./decision-loop.types.js";
import { evaluateLoop, scoreBound, type Outcome } from "./decision-loop.model.js";
import { LoopInput, LoopScoring, LoopActions } from "./decision-loop.nodes.js";
import { decisionLoopVariants, loopButton } from "./decision-loop.variants.js";
import { LoopGuards } from "./decision-loop.guards.js";
const noRules: readonly LoopRule[] = [];
function usePlayback(size: number, auto: boolean) {
  const motionPreference = useReducedMotion();
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => motionPreference,
    () => false,
  );
  const [play, setPlay] = useState<boolean>();
  const [position, set] = useState(0);
  const running = play ?? (auto && !reduced);
  const index = position % Math.max(1, size);
  useEffect(() => {
    if (!running || size < 2) return;
    const timer = setInterval(() => set((n) => (n + 1) % size), 4500);
    return () => clearInterval(timer);
  }, [running, size]);
  function step(delta: number) {
    setPlay(false);
    set((index + delta + size) % size);
  }
  return { index, running, toggle: () => setPlay(!running), step };
}
function useNotify(result: Outcome | undefined, notify: DecisionLoopProps["onRoute"]) {
  const last = useRef<string>("");
  useEffect(() => {
    if (!result) {
      last.current = "";
      return;
    }
    const key = JSON.stringify([result.event.id, result.target]);
    if (last.current === key) return;
    last.current = key;
    notify?.(result.event, result.target);
  }, [notify, result]);
}
interface ControlsProps {
  step: (d: number) => void;
  running: boolean;
  toggle: () => void;
  index: number;
  size: number;
}
function Controls({ step, running, toggle, index, size }: ControlsProps) {
  const Icon = running ? Pause : Play;
  return (
    <div className="absolute top-2 right-2 flex items-center gap-1 text-muted-foreground">
      {!running && (
        <>
          <button
            type="button"
            className={loopButton}
            onClick={() => step(-1)}
            aria-label="Previous"
          >
            <ChevronLeft size={12} />
          </button>
          <span className="sr-only">
            {index + 1} of {size}
          </span>
          <button type="button" className={loopButton} onClick={() => step(1)} aria-label="Next">
            <ChevronRight size={12} />
          </button>
        </>
      )}
      <button
        type="button"
        className={loopButton}
        aria-label={running ? "Pause" : "Play"}
        onClick={toggle}
      >
        <Icon size={11} fill="currentColor" aria-hidden />
      </button>
    </div>
  );
}
export function DecisionLoop(props: DecisionLoopProps) {
  const {
    events,
    actions,
    rules = noRules,
    model = { id: "triage", name: "Ticket triage" },
    review = { label: "Human review" },
    threshold,
    defaultThreshold = 0.85,
    onThresholdChange,
    onRoute,
    autoPlay = true,
    className,
    ...rest
  } = props;
  const playback = usePlayback(events.length, autoPlay);
  const event = events[playback.index];
  const { value, change } = useThreshold(threshold, defaultThreshold, onThresholdChange);
  const result = useMemo(
    () => event && evaluateLoop(event, actions, rules, value),
    [event, actions, rules, value],
  );
  useNotify(result, onRoute);
  const destinations = [...actions, { ...review, id: "review" }];
  return (
    <div {...rest} className={cn(decisionLoopVariants, className)} data-slot="decision-loop">
      {result ? (
        <>
          <div className="relative grid items-center gap-4 @min-[760px]/loop:grid-cols-[1.25fr_1.25fr_1fr] @min-[760px]/loop:gap-10 @min-[760px]/loop:pb-10">
            <LoopInput event={result.event}>
              <Controls {...playback} size={events.length} />
            </LoopInput>
            <div className="relative grid min-w-0 gap-7">
              <LoopScoring actions={actions} model={model} result={result} />
              <LoopGuards rules={rules} threshold={value} change={change} result={result} />
            </div>
            <LoopActions result={result} actions={destinations} />
            <LearnPath />
          </div>
          <RoutingStatus
            result={result}
            label={destinations.find((d) => d.id === result.target)?.label}
          />
        </>
      ) : (
        <output>Waiting for events</output>
      )}
    </div>
  );
}

function RoutingStatus({ result, label }: { result: Outcome; label?: string }) {
  return (
    <output className="sr-only">
      {result.event.title}: {result.choice?.label} at {result.score.toFixed(2)} → {label}
    </output>
  );
}

function useThreshold(
  threshold: number | undefined,
  defaultThreshold: number,
  onThresholdChange: DecisionLoopProps["onThresholdChange"],
) {
  const [manual, set] = useState(defaultThreshold);
  const value = scoreBound(threshold ?? manual);
  function change(delta: number) {
    const next = scoreBound(value + delta);
    if (next === value) return;
    set(next);
    onThresholdChange?.(next);
  }
  return { value, change };
}

const subscribeMotion = () => () => {};

function LearnPath() {
  return (
    <div
      className="pointer-events-none absolute right-[13%] bottom-3 left-[16%] hidden h-[30%] rounded-b-lg border-0 border-x border-b border-dashed border-trail/40 @min-[760px]/loop:block"
      aria-hidden
    >
      <span className="absolute bottom-0 left-1/2 flex -translate-x-1/2 translate-y-1/2 items-center gap-1 rounded-md bg-card px-2 text-[11px] text-trail-strong">
        <CornerLeftUp size={10} />
        Learn
      </span>
    </div>
  );
}
