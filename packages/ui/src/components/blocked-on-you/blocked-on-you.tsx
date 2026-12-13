"use client";

import { cn } from "@matt-ui/utils";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { BlockedView } from "./blocked-on-you.detail.js";
import { BlockedRow } from "./blocked-on-you.lane.js";
import {
  blockedDuration,
  blockedPlan,
  blockedTicks,
  blockedTime,
  type BlockedPlan,
} from "./blocked-on-you.model.js";
import type { BlockedOnYouProps } from "./blocked-on-you.types.js";
import { blockedMotion, blockedOnYouVariants, blockedPink } from "./blocked-on-you.variants.js";

function useBlockedClock(now: BlockedOnYouProps["now"]) {
  const [clock, setClock] = useState<number | null>(null);
  const live = now === undefined;
  useEffect(() => {
    if (!live) return;
    function tick() {
      setClock(Date.now());
    }
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [live]);
  return live ? clock : +now;
}
function useBlockedBoard() {
  const board = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(728);
  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry?.contentRect.width) setWidth(entry.contentRect.width);
    });
    observer.observe(board.current!);
    return () => observer.disconnect();
  }, []);
  const compact = width < 528;
  return { board, width, compact, track: Math.max(0, width - (compact ? 82 : 208)) };
}
function BlockedAxis({ plan, view }: { plan: BlockedPlan; view: BlockedView }) {
  const { cursor } = plan;
  const { track, formatTime } = view;
  const nowX = cursor === undefined ? undefined : cursor * track;
  const times = blockedTicks(plan, track, nowX, formatTime);
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-y-0 right-[58px] left-6 text-[11px] leading-4 text-muted-foreground @min-[560px]:left-[150px]"
    >
      {times.map(({ time, x, label }) => {
        return (
          <div key={time} className="absolute inset-y-0 w-px" style={{ left: x }}>
            {label && (
              <span className="absolute top-0.5 left-0 -translate-x-1/2 whitespace-nowrap">
                {label}
              </span>
            )}
            <span className="absolute inset-x-0 top-6 bottom-0 border-0 border-l border-dashed border-border" />
          </div>
        );
      })}
      {nowX !== undefined && (
        <div
          data-slot="blocked-now"
          className="absolute top-0.5 bottom-0 w-px bg-foreground/30"
          style={{ left: nowX }}
        >
          <span className="absolute left-0 -translate-x-1/2 rounded-md bg-foreground px-1.5 whitespace-nowrap text-background">
            现在
          </span>
        </div>
      )}
    </div>
  );
}
function BlockedHead({ title, plan }: { title: string; plan: BlockedPlan }) {
  return (
    <div className="flex min-h-6 flex-wrap items-center justify-between gap-x-3 gap-y-1">
      <h2 className="m-0 min-w-0 text-[13px] leading-5 font-medium wrap-anywhere">{title}</h2>
      <output
        aria-live="polite"
        className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs leading-5 text-muted-foreground"
      >
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md px-1.5 font-medium",
            plan.pending ? "bg-(--blocked-pink)/10 text-(--blocked-pink)" : "bg-muted",
          )}
        >
          {plan.pending > 0 && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
          {plan.pending ? `${plan.pending} 项待处理` : "暂无待处理"}
        </span>
        <span>累计等待 {blockedDuration(plan.total)}</span>
      </output>
    </div>
  );
}
function BlockedRows({ plan, view }: { plan: BlockedPlan; view: BlockedView }) {
  if (!plan.lanes.length)
    return <p className="m-0 py-4 text-center text-muted-foreground">暂无智能体</p>;
  return (
    <ul className="m-0 list-none p-0 shadow-[inset_0_1px_var(--ui-border,var(--border))]">
      {plan.lanes.map((lane) => (
        <BlockedRow key={lane.agent.id} lane={lane} view={view} from={plan.from} />
      ))}
    </ul>
  );
}
export function BlockedOnYou({
  agents,
  spans,
  from,
  to,
  now,
  formatTime = blockedTime,
  title = "等待你确认",
  onResolve,
  className,
  ...rest
}: BlockedOnYouProps) {
  const id = useId();
  const clock = useBlockedClock(now);
  const { board, ...size } = useBlockedBoard();
  const plan = useMemo(
    () => blockedPlan(agents, spans, clock ?? -Infinity, from, to),
    [agents, spans, clock, from, to],
  );
  const view = { ...size, formatTime, onResolve };
  return (
    <section
      aria-label={`${title} ${id}`}
      data-slot="blocked-on-you"
      className={cn(blockedOnYouVariants, blockedPink, className)}
      {...rest}
    >
      <style>{blockedMotion}</style>
      <div className="px-4 pt-3 pb-3.5">
        <BlockedHead title={title} plan={plan} />
        <div
          className="relative mt-3 [--blocked-columns:24px_minmax(0,1fr)_58px] @min-[560px]:[--blocked-columns:150px_minmax(0,1fr)_58px]"
          ref={board}
        >
          <div
            aria-hidden
            className="h-6 pt-0.5 text-right text-[11px] leading-4 text-muted-foreground"
          >
            等待
          </div>
          {clock !== null && <BlockedAxis plan={plan} view={view} />}
          <BlockedRows plan={plan} view={view} />
        </div>
      </div>
    </section>
  );
}
