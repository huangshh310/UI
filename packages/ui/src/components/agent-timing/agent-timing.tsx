"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import { TimingDetail, TimingHeader, TimingNames } from "./agent-timing.details.js";
import {
  timingPlan,
  timingRowHeight,
  type TimingItem,
  type TimingPlan,
} from "./agent-timing.model.js";
import { signalColor, timingLevel, TimingAxis, TimingSignals } from "./agent-timing.signal.js";
import { useTimingNavigation, useTimingWidth } from "./agent-timing.state.js";
import type { AgentTimingProps } from "./agent-timing.types.js";
import {
  agentTimingVariants,
  timingInk,
  timingMotion,
  timingStepButton,
} from "./agent-timing.variants.js";

function timingBox(item: TimingItem, scale: number) {
  const left = item.at * scale;
  if ("target" in item) {
    const start = item.row.baseline,
      end = item.target.baseline;
    return {
      left: left - 5,
      top: Math.min(start, end) - 4,
      width: 10,
      height: Math.abs(end - start) + 8,
    };
  }
  const h = timingLevel(item);
  return {
    left,
    top: item.row.baseline - h - 3,
    width: Math.max(5, (item.end - item.at) * scale),
    height: h + 3,
  };
}
type TimingControls = ReturnType<typeof useTimingNavigation>;
function TimingHit({
  item,
  scale,
  nav,
  tipId,
}: {
  item: TimingItem;
  scale: number;
  nav: TimingControls;
  tipId: string;
}) {
  const box = timingBox(item, scale);
  const show = "state" in item && box.width >= 40;
  const color = "state" in item ? signalColor(item) : item.row.color;
  return (
    <li>
      <button
        type="button"
        aria-label={item.name}
        aria-describedby={nav.selected === item ? tipId : undefined}
        {...nav.bind(item)}
        className={cn(
          timingStepButton,
          nav.selected && nav.selected !== item && "text-muted-foreground",
        )}
        style={{ ...box, color }}
      >
        {show && (
          <span
            style={{
              color:
                nav.selected && nav.selected !== item
                  ? "var(--ui-muted-foreground,var(--muted-foreground))"
                  : timingInk,
            }}
            className="absolute inset-x-1.5 top-1.5 block truncate"
          >
            {item.label}
          </span>
        )}
      </button>
    </li>
  );
}
function TimingPlot({ plan, title }: { plan: TimingPlan; title: string }) {
  const { ref, width } = useTimingWidth();
  const scale = width / plan.span;
  const nav = useTimingNavigation(plan.events);
  const id = useId();
  return (
    <div
      ref={ref}
      className="relative min-w-0 flex-1"
      data-slot="timing-plot"
      style={{ height: timingRowHeight * plan.rows.length }}
    >
      <TimingAxis plan={plan} width={width} />
      <TimingSignals plan={plan} scale={scale} selected={nav.selected} />
      <ul className="m-0 list-none p-0" aria-label={title}>
        {plan.events.map((item) => (
          <TimingHit key={item.key} item={item} scale={scale} nav={nav} tipId={id} />
        ))}
      </ul>
      {nav.selected && (
        <TimingDetail item={nav.selected} scale={scale} id={id} rows={plan.rows.length} />
      )}
    </div>
  );
}
export function AgentTiming({
  title = "智能体运行时序",
  participants,
  segments,
  handoffs,
  now,
  duration,
  className,
  ...props
}: AgentTimingProps) {
  const plan = useMemo(
    () => timingPlan({ participants, segments, handoffs, now, duration }),
    [participants, segments, handoffs, now, duration],
  );
  const waiting = plan.rows.some((row) => row.active?.state === "waiting");
  return (
    <div data-slot="agent-timing" className={cn(agentTimingVariants, className)} {...props}>
      <style>{timingMotion}</style>
      <TimingHeader title={title} plan={plan} waiting={waiting} />
      {plan.rows.length ? (
        <div dir="ltr" className="flex pb-[26px]">
          <div className="w-7 shrink-0 @min-[500px]:w-[var(--ui-atg-gutter,120px)]">
            <TimingNames plan={plan} waiting={waiting} />
          </div>
          <TimingPlot plan={plan} title={title} />
        </div>
      ) : (
        <p className="m-0 py-8 text-center text-xs text-muted-foreground">暂无运行记录</p>
      )}
    </div>
  );
}
