import { cn } from "@matt-ui/utils";
import { useCallback, useState } from "react";
import type { PlanDisplay, PlanRow } from "./plan-vs-actual.model.js";
import { PlanItem } from "./plan-vs-actual.rows.js";
import {
  differenceTone,
  planBarStyle,
  planChartLayout,
  planTone,
} from "./plan-vs-actual.variants.js";

function PlanAxis({ schedule, formatTime, labels }: PlanDisplay) {
  const { ticks, percent } = schedule;
  const tickWidth = `${100 / (ticks.length + 1)}%`;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 text-xs text-muted-foreground"
    >
      <div className="flex h-[1.875rem] items-center border-x-0 border-t-0 border-b border-solid border-border pl-(--plan-edge)">
        {labels.steps}
      </div>
      <div className="absolute inset-y-0 right-(--plan-edge) left-(--plan-name)">
        {ticks.map((tick, index) => (
          <div
            key={tick}
            className="absolute inset-y-0 border-y-0 border-r-0 border-l border-solid border-border/70"
            style={{ left: percent(tick), width: tickWidth }}
          >
            <span
              className={cn(
                "flex h-[1.875rem] w-[300%] -translate-x-1/2 items-center justify-center @[22rem]:w-[200%] @[22rem]:translate-x-0 @[22rem]:justify-start @[22rem]:pl-1 @[35rem]:w-full",
                index % 2 === 1 || index === ticks.length - 1
                  ? "hidden @[35rem]:flex"
                  : index % 4 === 2 && "hidden @[22rem]:flex",
              )}
            >
              <span className="truncate">{formatTime(tick)}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function FinishLines({ plan, finish, delta, time, done, percent }: PlanDisplay["schedule"]) {
  return (
    <>
      <div
        className={cn("absolute inset-y-0", delta > 0 ? "bg-conflict/6" : "bg-kept/6")}
        style={{ left: percent(Math.min(plan, finish)), width: percent(Math.abs(delta)) }}
      />
      <div
        className="absolute inset-y-0 border-y-0 border-r-0 border-l border-dashed border-muted-foreground/50"
        style={{ left: percent(plan) }}
      />
      {delta !== 0 && (
        <div
          className={cn("absolute inset-y-0 w-px", delta > 0 ? "bg-conflict/45" : "bg-kept/45")}
          style={{ left: percent(finish) }}
        />
      )}
      {!done && (
        <div className="absolute inset-y-0 w-px bg-trail-strong/50" style={{ left: percent(time) }}>
          <span className="absolute top-0 left-1/2 size-1.5 -translate-1/2 rounded-full bg-trail-strong ring-2 ring-card" />
        </div>
      )}
    </>
  );
}

function PlanLinks({ row, schedule }: { row: PlanRow; schedule: PlanDisplay["schedule"] }) {
  function link(from: PlanRow, to: PlanRow) {
    const x1 = (from.finish / schedule.range) * 1000;
    const x2 = (to.start / schedule.range) * 1000;
    const y1 = from.index * 32 + 23;
    const y2 = to.index * 32 + 9;
    const mid = (y1 + y2) / 2;
    return (
      <path
        key={`${from.index}-${to.index}`}
        d={`M${x1} ${y1} C${x1} ${mid} ${x2} ${mid} ${x2} ${y2}`}
        vectorEffect="non-scaling-stroke"
      />
    );
  }
  return (
    <svg
      data-slot="plan-dependencies"
      className="absolute inset-0 size-full fill-none stroke-muted-foreground/50"
      viewBox={`0 0 1000 ${schedule.rows.length * 32}`}
      preserveAspectRatio="none"
    >
      {row.before.map((from) => link(from, row))}
      {row.after.map((to) => link(row, to))}
    </svg>
  );
}

function PlanLegend({ labels }: Pick<PlanDisplay, "labels">) {
  return (
    <div
      aria-hidden="true"
      className="hidden items-center gap-1.5 pl-(--plan-edge) text-muted-foreground @[35rem]:flex"
    >
      <span className={cn("h-2 w-3.5", planBarStyle.plan)} />
      {labels.legendPlan}
      <span className={cn("ml-1 h-2 w-3.5", planBarStyle.actual)} />
      {labels.legendActual}
      <span className={cn("ml-1 h-2 w-3.5 rounded-sm", planBarStyle.over)} />
      {labels.legendOver}
    </div>
  );
}

function PlanFooter({ schedule, formatTime, labels }: PlanDisplay) {
  const { percent, plan, finish, delta, done } = schedule;
  const planned = labels.planned(formatTime(plan));
  const expected = (done ? labels.actual : labels.expected)(formatTime(finish));
  const tone = differenceTone(delta);
  return (
    <footer
      data-slot="plan-vs-actual-footer"
      className="grid min-h-10 items-center border-x-0 border-t border-b-0 border-solid border-border pr-(--plan-edge) text-xs @[35rem]:grid-cols-[var(--plan-name)_minmax(0,1fr)]"
    >
      <PlanLegend labels={labels} />
      <div className="flex items-center justify-end gap-2 pl-(--plan-edge) @[35rem]:justify-start @[35rem]:gap-0 @[35rem]:pl-0 [&>span]:min-w-16 [&>span]:rounded-sm [&>span]:px-1 [&>span]:py-0.5 [&>span]:text-center [&>span]:wrap-anywhere">
        <div
          className="hidden @[35rem]:block"
          style={{ width: `calc(${percent(Math.min(plan, finish))} - 4rem)` }}
        />
        <span className={delta < 0 ? tone : planTone.even}>{delta < 0 ? expected : planned}</span>
        <div className="hidden @[35rem]:block" style={{ width: percent(Math.abs(delta)) }} />
        <span className={delta < 0 ? planTone.even : tone}>{delta < 0 ? planned : expected}</span>
      </div>
    </footer>
  );
}

export function PlanTimeline(display: PlanDisplay) {
  const { schedule } = display;
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const activeId = hovered ?? focused;
  const active = activeId === null ? undefined : schedule.byId.get(activeId);
  const focusStep = useCallback((id: string | null) => {
    if (id !== null) setHovered(null);
    setFocused(id);
  }, []);
  return (
    <div data-slot="plan-vs-actual-timeline" className={planChartLayout}>
      <div className="relative pt-[1.875rem] pb-1">
        <PlanAxis {...display} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[1.875rem] right-(--plan-edge) bottom-0 left-(--plan-name)"
        >
          <FinishLines {...schedule} />
          {active && (
            <div className="absolute inset-x-0 top-0 bottom-1">
              <PlanLinks row={active} schedule={schedule} />
            </div>
          )}
        </div>
        <ol aria-label={display.labels.stepList} className="relative m-0 list-none p-0">
          {schedule.rows.map((row) => (
            <PlanItem
              key={row.step.id}
              {...display}
              row={row}
              active={row === active}
              onHover={setHovered}
              onFocus={focusStep}
            />
          ))}
        </ol>
      </div>
      <PlanFooter {...display} />
    </div>
  );
}
