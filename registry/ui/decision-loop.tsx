// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  CornerLeftUp,
  Cpu,
  Minus,
  Pause,
  Play,
  UserRound,
  X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export const decisionLoopVariants =
  "@container/loop mx-auto box-border w-full min-w-0 max-w-[760px] font-sans text-xs leading-4 text-card-foreground [&_*]:box-border";
export const loopButton =
  "m-0 inline-flex shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-transparent p-1 font-[inherit] text-inherit outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-default aria-disabled:text-muted-foreground";
export const loopPanel =
  "relative z-[1] min-w-0 rounded-lg bg-card p-2.5 shadow-sm ring-1 ring-border/40";
interface LoopField {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
}
export interface LoopEvent {
  id: string;
  title: string;
  text?: string;
  source?: { name: string; logo?: ReactNode };
  fields?: readonly LoopField[];
  decision: { choice: string; scores: Record<string, number> };
  outcome?: "right" | "wrong";
}
export interface LoopAction {
  id: string;
  label: string;
  via?: string;
  logo?: ReactNode;
  count?: number;
}
export interface LoopRule {
  id: string;
  code: string;
  why?: string;
  test: (event: LoopEvent) => boolean;
}
export interface LoopModel {
  id: string;
  name: string;
  subtitle?: string;
  logo?: ReactNode;
  details?: readonly LoopField[];
}
export interface DecisionLoopProps extends Omit<ComponentProps<"div">, "children"> {
  events: readonly LoopEvent[];
  actions: readonly LoopAction[];
  rules?: readonly LoopRule[];
  model?: LoopModel;
  review?: Omit<LoopAction, "id">;
  threshold?: number;
  defaultThreshold?: number;
  onThresholdChange?: (value: number) => void;
  autoPlay?: boolean;
  onRoute?: (event: LoopEvent, to: string) => void;
}
interface GuardProps {
  threshold: number;
  change: (delta: number) => void;
  rules: readonly LoopRule[];
  result: Outcome;
}
function LoopGuards({ threshold, change, rules, result }: GuardProps) {
  const checks = [
    { id: "score", code: "score ≥", why: "Below the threshold, ask a person." },
    ...rules,
  ];
  return (
    <section className={loopPanel}>
      <div className="absolute bottom-full left-1/2 hidden h-7 w-px bg-trail/40 @min-[760px]/loop:block" />
      <div className="flex items-center gap-2 px-1 py-1.5">
        <Code2 size={15} aria-hidden />
        <div>
          <b className="block font-medium">Rules</b>
          <span className="text-muted-foreground">Code, before anything happens</span>
        </div>
      </div>
      {checks.map((rule, i) => {
        const value = result.results[i];

        return (
          <div key={rule.id} title={rule.why} className="bg-muted/40 px-2 py-0.5">
            <div className="flex min-h-7 items-center gap-1.5">
              <span
                className={cn(
                  "rounded-sm px-1 font-mono text-[10px]",
                  i === 0 ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning",
                )}
              >
                {i === 0 ? "IF" : "AND"}
              </span>
              <RuleResult value={value} />
              <code className="truncate" title={rule.code}>
                {rule.code}
              </code>
              {i === 0 && <Threshold threshold={threshold} change={change} />}
            </div>
          </div>
        );
      })}
      <div className="flex flex-wrap gap-2 rounded-b-md bg-muted/40 p-2 text-[11px]">
        <span className="text-success">THEN</span> Act alone{" "}
        <span className="text-muted-foreground">ELSE</span> Ask a person
      </div>
    </section>
  );
}

function RuleResult({ value }: { value: boolean | null | undefined }) {
  const Icon = value === null ? Minus : value ? Check : X;
  return (
    <>
      {" "}
      <Icon
        aria-hidden
        size={14}
        className={cn(
          "order-last ml-auto shrink-0",
          value === null ? "text-muted-foreground" : value ? "text-success" : "text-destructive",
        )}
      />
      <span className="sr-only">
        {value === null ? "Not checked" : value ? "Passed" : "Failed"}
      </span>
    </>
  );
}
function Threshold({ threshold, change }: Pick<GuardProps, "threshold" | "change">) {
  return (
    <div className="ml-auto flex shrink-0 items-center rounded-md bg-muted tabular-nums">
      <button
        type="button"
        className={loopButton}
        aria-label="Lower"
        aria-disabled={threshold <= 0.5}
        onClick={() => change(-0.05)}
      >
        <ChevronDown size={12} />
      </button>
      {threshold.toFixed(2)}
      <button
        type="button"
        className={loopButton}
        aria-label="Raise"
        aria-disabled={threshold >= 0.95}
        onClick={() => change(0.05)}
      >
        <ChevronUp size={12} />
      </button>
    </div>
  );
}
interface Outcome {
  event: LoopEvent;
  score: number;
  choice?: LoopAction;
  results: (boolean | null)[];
  target: string;
}
function evaluateLoop(
  event: LoopEvent,
  actions: readonly LoopAction[],
  rules: readonly LoopRule[],
  threshold: number,
): Outcome {
  const { choice: id, scores } = event.decision;
  const choice = actions.find((action) => action.id === id);
  const score = Object.hasOwn(scores, id) ? scores[id]! : 0;
  let passed = !!choice && score >= threshold;
  const results: (boolean | null)[] = [passed];
  for (const rule of rules) {
    if (!passed) {
      results.push(null);
      continue;
    }
    passed = rule.test(event);
    results.push(passed);
  }
  return { event, score, choice, results, target: passed ? id : "review" };
}
function scoreBound(score: number) {
  return Math.min(0.95, Math.max(0.5, Math.round(score * 100) / 100));
}
const loopCount = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
function Info({
  children,
  detail,
  label,
}: {
  children: ReactNode;
  detail: ReactNode;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const [open, set] = useState(false);
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) set(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  return (
    <div ref={ref} className="relative min-w-0">
      <button
        type="button"
        title={label}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => set(!open)}
        onKeyDown={(e) => {
          if (e.key === "Escape") set(false);
        }}
        onBlur={() => set(false)}
        className={cn(loopButton, "w-full min-w-0 justify-start gap-2 text-left")}
      >
        {children}
      </button>
      {open && (
        <div
          id={id}
          className="absolute top-full right-0 z-(--ui-z-popover) mt-1 w-52 max-w-[90vw] rounded-lg bg-popover p-3 text-popover-foreground shadow-lg ring-1 ring-border"
        >
          <strong>{label}</strong>
          {detail}
        </div>
      )}
    </div>
  );
}
function LoopInput({ event, children }: { event: Outcome["event"]; children: ReactNode }) {
  return (
    <section className={cn(loopPanel, "p-1.5")}>
      <div className="flex items-center gap-2 px-2 py-1.5">
        <span className="grid size-6 place-items-center rounded-md bg-trail/10 text-trail-strong">
          {event.source?.logo}
        </span>
        <div className="min-w-0">
          <b className="block truncate font-medium">{event.source?.name ?? "Request"}</b>
          <div className="text-muted-foreground">Input</div>
        </div>
      </div>
      {children}
      <div className="rounded-md bg-muted/40 p-2.5">
        <div className="truncate font-medium" title={event.title}>
          {event.title}
        </div>
        <p className="my-2 line-clamp-4 text-muted-foreground">{event.text}</p>
        <div className="flex flex-wrap gap-1">
          {event.fields?.map((f, i) => (
            <span
              key={f.label}
              className={cn(
                "rounded-sm px-1 py-0.5 text-[10px]",
                i === 0
                  ? "bg-trail/10 text-trail-strong"
                  : i === 1
                    ? "bg-info/10 text-info"
                    : "bg-success/10 text-success",
              )}
            >
              {f.label} {f.value}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
function LoopScoring({
  result,
  actions,
  model,
}: {
  result: Outcome;
  actions: readonly LoopAction[];
  model: LoopModel;
}) {
  const scores = result.event.decision.scores;
  return (
    <section className={loopPanel}>
      <InputPath />
      <ModelInfo model={model} />
      <div className="my-1 flex items-center gap-2 rounded-md bg-muted/60 p-2 text-muted-foreground">
        Choice <b className="font-medium text-card-foreground">{result.choice?.label}</b>
        <span className="ml-auto rounded-sm bg-trail/10 px-1 text-trail-strong">
          {result.score.toFixed(2)}
        </span>
      </div>
      {actions.map((a) => {
        const score = Object.hasOwn(scores, a.id) ? scores[a.id]! : 0;
        return (
          <div
            key={a.id}
            className={cn(
              "mt-1 grid grid-cols-[16px_1fr_34%_32px] items-center gap-1 text-muted-foreground",
              result.choice === a && "font-medium text-card-foreground",
            )}
          >
            <span className="[&_svg]:size-3.5">{a.logo}</span>
            <span className="truncate" title={a.label}>
              {a.label}
            </span>
            <span className="order-last text-right tabular-nums">{score.toFixed(2)}</span>
            <span className="h-1 overflow-hidden rounded-full bg-muted">
              <span
                className="block h-full rounded-full bg-trail/75 transition-[width] motion-reduce:transition-none"
                style={{ width: score * 100 + "%" }}
              />
            </span>
          </div>
        );
      })}
    </section>
  );
}
function LoopActions({ actions, result }: { actions: readonly LoopAction[]; result: Outcome }) {
  const reduce = useReducedMotion();
  return (
    <div className="relative grid min-w-0 gap-3">
      {actions.map((a, i) => {
        const active = a.id === result.target;

        const y = (actions.length - 1) * 32 + 125 - i * 64;
        return (
          <div
            key={a.id}
            className={cn(
              loopPanel,
              "flex h-[52px] items-center p-1.5 [&>div]:w-full",
              active && (a.id === "review" ? "ring-warning/50" : "ring-trail/30"),
            )}
          >
            <svg
              width="40"
              height="52"
              aria-hidden
              className={cn(
                "pointer-events-none absolute top-0 right-full hidden overflow-visible text-trail/25 @min-[760px]/loop:block",
                active && (a.id === "review" ? "text-warning" : "text-trail/65"),
              )}
            >
              <motion.path
                key={result.event.id}
                d={"M0 " + y + " H10 Q20 " + y + " 20 " + (y - 10) + " V36 Q20 26 30 26 H40"}
                fill="none"
                stroke="currentColor"
                strokeWidth={active ? 2 : 1}
                initial={false}
                animate={{ pathLength: reduce || !active ? 1 : [0, 1] }}
              />
            </svg>
            <TargetDetail a={a} active={active} result={result} />
          </div>
        );
      })}
    </div>
  );
}

function ModelInfo({ model }: { model: LoopModel }) {
  return (
    <Info
      label={model.name}
      detail={
        <>
          {model.details?.map((d) => (
            <div key={d.label} className="mt-2 flex justify-between gap-2">
              <span>
                {d.icon}
                {d.label}
              </span>
              <span>{d.value}</span>
            </div>
          ))}
          <div className="mt-1">{model.subtitle}</div>
        </>
      }
    >
      {model.logo ?? <Cpu aria-hidden className="shrink-0 text-trail-strong" size={16} />}
      <span className="min-w-0">
        <span title={model.name} className="block truncate font-medium">
          {model.name}
        </span>
        <span className="block truncate text-muted-foreground">{model.subtitle}</span>
      </span>
      <span className="ml-auto rounded-md bg-muted px-1.5 py-0.5 text-[10px]">Typed output</span>
    </Info>
  );
}

function TargetDetail({ a, active, result }: { a: LoopAction; active: boolean; result: Outcome }) {
  const count = a.count ?? 0;
  return (
    <Info
      label={a.label}
      detail={
        <>
          <div>{a.via}</div>
          <div className="mt-1">{count.toLocaleString("en-US")} events</div>
          {active && result.event.title}
        </>
      }
    >
      {a.logo ?? <UserRound size={14} aria-hidden />}
      <span className="min-w-0 flex-1">
        <span title={a.label} className="block truncate font-medium">
          {a.label}
        </span>
        <span className="block truncate text-muted-foreground">{a.via}</span>
      </span>
      {a.count !== undefined && (
        <span className="text-muted-foreground tabular-nums">
          {count >= 10000 ? loopCount.format(count) : count.toLocaleString("en-US")}
        </span>
      )}
    </Info>
  );
}

function InputPath() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute top-1/2 right-full hidden h-[114px] w-10 overflow-visible text-trail/65 @min-[760px]/loop:block"
    >
      <path stroke="currentColor" fill="none" d="M0 114 H10 Q20 114 20 104 V10 Q20 0 30 0 H40" />
      <circle cx="40" cy="0" r="3" fill="var(--ui-card)" stroke="currentColor" />
    </svg>
  );
}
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
