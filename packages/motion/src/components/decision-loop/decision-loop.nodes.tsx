import { cn } from "@matt-ui/utils";
import { Cpu, UserRound } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { loopCount, type Outcome } from "./decision-loop.model.js";
import type { LoopAction, LoopModel } from "./decision-loop.types.js";
import { loopButton, loopPanel } from "./decision-loop.variants.js";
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
export function LoopInput({ event, children }: { event: Outcome["event"]; children: ReactNode }) {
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
export function LoopScoring({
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
export function LoopActions({
  actions,
  result,
}: {
  actions: readonly LoopAction[];
  result: Outcome;
}) {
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
