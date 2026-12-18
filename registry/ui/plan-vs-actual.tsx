// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Check, CircleDashed, LoaderCircle } from "lucide-react";
import {
  memo,
  type ComponentProps,
  type ReactNode,
  useCallback,
  useId,
  useMemo,
  useState,
} from "react";

export const planVsActualVariants = cva(
  "@container group/plan relative mx-auto box-border w-full min-w-0 overflow-hidden bg-card font-sans text-[13px] leading-5 text-card-foreground tabular-nums shadow-sm ring-1 [&_*]:box-border",
  {
    variants: {
      surface: {
        clean: "rounded-xl ring-border",
        classic: "rounded-2xl ring-input/45",
      },
    },
    defaultVariants: { surface: "clean" },
  },
);

export const planChartLayout =
  "relative [--plan-edge:0.5rem] [--plan-name:min(50cqi,8.875rem)] @[24rem]:[--plan-edge:0.75rem] @[35rem]:[--plan-edge:1rem] @[35rem]:[--plan-name:min(29cqi,13.625rem)]";

export const planTone = {
  early: "bg-kept/10 text-success",
  late: "bg-conflict/15 text-warning",
  even: "bg-muted text-muted-foreground",
};

export function differenceTone(delta: number) {
  if (delta > 0) return planTone.late;
  return delta < 0 ? planTone.early : planTone.even;
}

export const planBarStyle = {
  plan: "rounded-sm border border-dashed border-muted-foreground/45",
  actual: "rounded-sm bg-context-file/10 ring-1 ring-context-file/20 ring-inset",
  over: "rounded-r-sm bg-conflict/15 ring-1 ring-conflict/25 ring-inset",
  forecast: "rounded-sm bg-foreground/4 ring-1 ring-border ring-inset",
};

export const planRowStyle =
  "relative grid h-12 grid-cols-[var(--plan-name)_minmax(0,1fr)] items-center pr-(--plan-edge) outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-[active=true]:bg-muted/30 @[24rem]:h-8";
export interface PlanStep {
  id: string;
  title: string;
  /** 计划耗时（毫秒）。 */
  plan: number;
  /** 前置步骤的 ID，未指定时可从零时刻开始。 */
  deps?: readonly string[];
  /** 实际开始、结束时间均相对于任务起点，单位为毫秒。 */
  start?: number;
  end?: number;
  icon?: ReactNode;
  /** 截至当前的实际费用（美元）。 */
  cost?: number;
  /** 计划费用（美元）。 */
  planCost?: number;
}

export interface PlanVsActualProps extends Omit<ComponentProps<"section">, "children" | "title"> {
  /** 每个步骤排在其依赖的所有步骤之后。 */
  steps: readonly PlanStep[];
  /** 从任务起点算起的当前时间（毫秒）。 */
  now: number;
  title?: ReactNode;
  task?: string;
  surface?: "clean" | "classic";
  formatTime?: (ms: number) => string;
  formatCost?: (usd: number) => string;
}
function PlanAxis({ schedule, formatTime }: PlanDisplay) {
  const { ticks, percent } = schedule;
  const tickWidth = `${100 / (ticks.length + 1)}%`;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 text-xs text-muted-foreground"
    >
      <div className="flex h-[1.875rem] items-center border-x-0 border-t-0 border-b border-solid border-border pl-(--plan-edge)">
        步骤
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

function PlanLegend() {
  return (
    <div
      aria-hidden="true"
      className="hidden items-center gap-1.5 pl-(--plan-edge) text-muted-foreground @[35rem]:flex"
    >
      <span className={cn("h-2 w-3.5", planBarStyle.plan)} />
      计划
      <span className={cn("ml-1 h-2 w-3.5", planBarStyle.actual)} />
      实际
      <span className={cn("ml-1 h-2 w-3.5 rounded-sm", planBarStyle.over)} />
      超时
    </div>
  );
}

function PlanFooter({ schedule, formatTime }: PlanDisplay) {
  const { percent, plan, finish, delta, done } = schedule;
  const planned = `计划 ${formatTime(plan)}`;
  const expected = `${done ? "实际" : "预计"} ${formatTime(finish)}`;
  const tone = differenceTone(delta);
  return (
    <footer className="grid min-h-10 items-center border-x-0 border-t border-b-0 border-solid border-border pr-(--plan-edge) text-xs @[35rem]:grid-cols-[var(--plan-name)_minmax(0,1fr)]">
      <PlanLegend />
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

function PlanTimeline(display: PlanDisplay) {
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
    <div className={planChartLayout}>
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
        <ol aria-label="执行步骤" className="relative m-0 list-none p-0">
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
interface PlanRow {
  step: PlanStep;
  index: number;
  before: PlanRow[];
  after: PlanRow[];
  planStart: number;
  start: number;
  finish: number;
  elapsed: number;
  delta: number;
  state: "waiting" | "running" | "done";
}

function planClock(ms: number) {
  if (ms > 0 && ms < 1_000) return `${Math.round(ms)}ms`;
  const seconds = Math.floor(ms / 1_000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function planDollars(usd: number) {
  return `$${usd.toFixed(usd > 0 && usd < 0.01 ? 3 : 2)}`;
}

function planDifference(delta: number, formatTime: (ms: number) => string) {
  const ms = Math.abs(delta);
  if (formatTime !== planClock || ms < 1_000) return formatTime(ms);
  return `${Math.round(ms / 1_000)}s`;
}

// 计划沿依赖的计划终点排布，预测则沿真实或预计终点排布，二者互不覆盖。
function scheduleRow(step: PlanStep, now: number, byId: Map<string, PlanRow>): PlanRow {
  let planStart = 0;
  let ready = now;
  const before: PlanRow[] = [];
  for (const id of step.deps ?? []) {
    const previous = byId.get(id);
    if (!previous) continue;
    before.push(previous);
    planStart = Math.max(planStart, previous.planStart + previous.step.plan);
    ready = Math.max(ready, previous.finish);
  }
  const start = step.start ?? ready;
  const elapsed = Math.max(0, (step.end ?? now) - start);
  const finish = step.end ?? Math.max(now, start + step.plan);
  const delta = elapsed - step.plan;
  return {
    step,
    index: byId.size,
    before,
    after: [],
    planStart,
    start,
    finish,
    elapsed,
    delta: step.end === undefined ? Math.max(0, delta) : delta,
    state: step.start === undefined ? "waiting" : step.end === undefined ? "running" : "done",
  };
}

const tickIntervals = [
  1, 2, 5, 10, 20, 50, 100, 200, 500, 1_000, 2_000, 5_000, 10_000, 15_000, 20_000, 30_000, 60_000,
  120_000, 300_000, 600_000, 900_000, 1_800_000, 3_600_000,
];

function planAxis(span: number) {
  const target = span / 7;
  const interval =
    tickIntervals.find((ms) => ms >= target) ?? Math.ceil(target / 3_600_000) * 3_600_000;
  // 末端给时长及偏差值留出空间，刻度只在跨过完整间隔时移动。
  const count = Math.max(2, Math.ceil((span * 1.25) / interval));
  const range = count * interval;
  return {
    ticks: Array.from({ length: count - 1 }, (_, i) => (i + 1) * interval),
    percent: (ms: number) => `${(ms / range) * 100}%`,
    range,
  };
}

function buildSchedule(steps: readonly PlanStep[], now: number) {
  const byId = new Map<string, PlanRow>();
  let plan = 0;
  let finish = 0;
  let done = true;
  let cost: number | undefined;
  let planCost: number | undefined;
  const rows = steps.map((step) => {
    const row = scheduleRow(step, now, byId);
    byId.set(step.id, row);
    for (const previous of row.before) previous.after.push(row);
    plan = Math.max(plan, row.planStart + step.plan);
    finish = Math.max(finish, row.finish);
    if (row.state !== "done") done = false;
    if (step.cost !== undefined) cost = (cost ?? 0) + step.cost;
    if (step.planCost !== undefined) planCost = (planCost ?? 0) + step.planCost;
    return row;
  });
  return {
    rows,
    byId,
    plan,
    finish,
    done,
    time: done ? finish : now,
    delta: finish - plan,
    cost,
    planCost,
    ...planAxis(Math.max(plan, finish)),
  };
}

interface PlanDisplay {
  schedule: ReturnType<typeof buildSchedule>;
  formatTime: (ms: number) => string;
  formatCost: (usd: number) => string;
}
interface StepDisplay extends PlanDisplay {
  row: PlanRow;
  active: boolean;
}

function stepDescription({ row, formatTime, formatCost }: StepDisplay) {
  const { step, state, elapsed, delta } = row;
  const details = [step.title, `计划耗时 ${formatTime(step.plan)}`];
  if (state === "waiting") details.push(`等待中，预计 ${formatTime(row.start)} 开始`);
  else details.push(`${state === "done" ? "已完成" : "运行中"}，已用 ${formatTime(elapsed)}`);
  if (delta !== 0) {
    details.push(`${delta > 0 ? "超时" : "提前"} ${planDifference(delta, formatTime)}`);
  }
  if (step.cost !== undefined) details.push(`费用 ${formatCost(step.cost)}`);
  if (step.planCost !== undefined) details.push(`预算 ${formatCost(step.planCost)}`);
  return details.join("，");
}

function stepDependencies({ before, after }: PlanRow) {
  const details = [];
  if (before.length) details.push(`依赖 ${before.map((item) => item.step.title).join("、")}`);
  if (after.length) details.push(`后续 ${after.map((item) => item.step.title).join("、")}`);
  return details.join("，");
}

function StepName({ row: { step, state } }: { row: PlanRow }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex min-w-0 items-center gap-1 pr-1 pl-(--plan-edge) @max-[24rem]:-translate-y-2.5 @max-[24rem]:text-xs @[24rem]:gap-2 @[24rem]:pr-2",
        state === "waiting" && "text-muted-foreground",
      )}
    >
      {state === "running" ? (
        <LoaderCircle className="size-3.5 shrink-0 animate-spin text-trail-strong motion-reduce:animate-none" />
      ) : state === "done" ? (
        <Check className="size-3.5 shrink-0 text-muted-foreground" />
      ) : (
        <CircleDashed className="size-3.5 shrink-0 text-muted-foreground" />
      )}
      {step.icon != null && (
        <span className="hidden size-3.5 shrink-0 items-center justify-center @[35rem]:inline-flex [&_svg]:size-full">
          {step.icon}
        </span>
      )}
      <span className="truncate" title={step.title}>
        {step.title}
      </span>
    </span>
  );
}

function StepBars({ row, schedule: { percent }, active }: StepDisplay) {
  const { step, planStart, start, finish, elapsed, delta, state } = row;
  const remaining = finish - start - elapsed;
  const highlight = active && "ring-context-file/65";
  return (
    <span className="absolute inset-x-0 top-1/2 h-3.5 -translate-y-1/2 [&>span]:absolute [&>span]:h-full">
      {remaining > 0 && (
        <span
          className={cn(planBarStyle.forecast, active && "ring-input")}
          style={{ left: percent(start + elapsed), width: percent(remaining) }}
        />
      )}
      {elapsed > 0 && (
        <span
          className={cn(
            planBarStyle.actual,
            delta > 0 && "rounded-r-none",
            state === "running" && "bg-linear-to-r from-context-file/10 to-context-file/30",
            highlight,
          )}
          style={{ left: percent(start), width: percent(Math.min(elapsed, step.plan)) }}
        />
      )}
      {delta > 0 && (
        <span
          className={cn(planBarStyle.over, active && "ring-conflict/60")}
          style={{ left: percent(start + step.plan), width: percent(delta) }}
        />
      )}
      <span
        className={planBarStyle.plan}
        style={{ left: percent(planStart), width: percent(step.plan) }}
      />
    </span>
  );
}

function StepValues({ row, formatCost, formatTime, active, schedule }: StepDisplay) {
  const { step, finish, elapsed, delta, state } = row;
  const cost = step.cost ?? step.planCost;
  const showCost = active && cost !== undefined;
  return (
    <span className="absolute top-0 right-full flex w-(--plan-name) translate-y-0.5 items-center pl-(--plan-edge) text-xs whitespace-nowrap @[24rem]:relative @[24rem]:right-auto @[24rem]:w-auto @[24rem]:translate-y-0 @[24rem]:pl-0">
      <span className="hidden @[24rem]:block" style={{ width: schedule.percent(finish) }} />
      <span className="flex max-w-full shrink-0 items-center gap-1 rounded-sm bg-card/95 @[24rem]:ml-1 @[24rem]:px-0.5 [&>span]:truncate">
        <span className={state === "waiting" ? "text-muted-foreground" : undefined}>
          {formatTime(state === "waiting" ? step.plan : elapsed)}
        </span>
        {delta !== 0 && (
          <span
            className={cn(
              "rounded-sm px-1 font-medium",
              differenceTone(delta),
              showCost && "@max-[24rem]:hidden",
            )}
          >
            {delta > 0 ? "+" : "−"}
            {planDifference(delta, formatTime)}
          </span>
        )}
        {showCost && (
          <span className="ml-1 text-muted-foreground">
            {step.cost === undefined && "预算 "}
            {formatCost(cost)}
          </span>
        )}
      </span>
    </span>
  );
}

interface PlanItemProps extends StepDisplay {
  onHover: (id: string | null) => void;
  onFocus: (id: string | null) => void;
}

const PlanItem = memo(function PlanItem({ onHover, onFocus, ...display }: PlanItemProps) {
  const { row, active } = display;
  const descriptionId = useId();
  const dependencies = stepDependencies(row);
  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- 聚焦与悬停均展示依赖关系，保留列表项语义
    <li
      className={planRowStyle}
      data-active={active}
      aria-label={stepDescription(display)}
      aria-describedby={dependencies ? descriptionId : undefined}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Tab 逐步查看依赖与费用
      tabIndex={0}
      onMouseEnter={() => onHover(row.step.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onFocus(row.step.id)}
      onBlur={() => onFocus(null)}
    >
      <StepName row={row} />
      <span aria-hidden="true" className="relative min-w-0">
        <StepBars {...display} />
        <StepValues {...display} />
      </span>
      {dependencies && (
        <span hidden id={descriptionId}>
          {dependencies}
        </span>
      )}
    </li>
  );
});
function PlanCost({ schedule: { cost, planCost }, formatCost }: PlanDisplay) {
  if (cost === undefined) {
    return planCost === undefined ? null : <span>预算 {formatCost(planCost)}</span>;
  }
  const actual = formatCost(cost);
  const budget = planCost === undefined ? undefined : formatCost(planCost);
  const over = planCost !== undefined && cost > planCost && actual !== budget;
  return (
    <span>
      费用 <span className={over ? "text-warning" : "text-card-foreground"}>{actual}</span>
      {budget !== undefined && ` / ${budget}`}
    </span>
  );
}

function PlanSummary(display: PlanDisplay) {
  const { schedule, formatTime } = display;
  const { delta } = schedule;
  const difference = planDifference(delta, formatTime);
  return (
    <>
      <div className="col-span-2 row-start-2 flex flex-wrap gap-x-4 text-xs wrap-anywhere text-muted-foreground @[35rem]:col-span-1 @[35rem]:col-start-2 @[35rem]:row-start-1">
        <span>
          时间 <span className="text-card-foreground">{formatTime(schedule.time)}</span>
          {` / ${formatTime(schedule.plan)}`}
        </span>
        <PlanCost {...display} />
      </div>
      <span
        className={cn(
          "col-start-2 row-start-1 justify-self-end rounded-md px-2 py-0.5 text-xs font-medium wrap-anywhere group-data-[surface=classic]/plan:rounded-full @[35rem]:col-start-3",
          differenceTone(delta),
        )}
      >
        {delta === 0 ? "按计划" : delta > 0 ? `+${difference} 落后` : `−${difference} 提前`}
      </span>
    </>
  );
}

function PlanHeading({
  title,
  task,
  headingId,
}: Pick<PlanVsActualProps, "title" | "task"> & { headingId: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0 fill-trail-strong">
        <rect x="1" y="2" width="7" height="3" rx="1.5" />
        <rect x="4" y="6" width="9" height="3" rx="1.5" opacity="0.6" />
        <rect x="8" y="10" width="7" height="3" rx="1.5" opacity="0.3" />
      </svg>
      <h2
        id={headingId}
        className="m-0 max-w-full shrink-0 truncate text-[13px] leading-5 font-medium"
      >
        {title}
      </h2>
      {task && (
        <span className="hidden min-w-0 shrink-[3] truncate text-muted-foreground @[35rem]:block">
          {task}
        </span>
      )}
    </div>
  );
}

export function PlanVsActual({
  steps,
  now,
  task,
  title = "计划与实际",
  surface = "clean",
  formatTime = planClock,
  formatCost = planDollars,
  className,
  ...props
}: PlanVsActualProps) {
  const headingId = useId();
  const schedule = useMemo(() => buildSchedule(steps, now), [steps, now]);
  const display = { schedule, formatTime, formatCost };
  return (
    <section
      aria-labelledby={props["aria-label"] ? undefined : headingId}
      {...props}
      data-slot="plan-vs-actual"
      data-surface={surface}
      className={cn(planVsActualVariants({ surface }), className)}
    >
      <header className="grid min-h-[2.875rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-x-0 border-t-0 border-b border-solid border-border px-3 py-2.5 @[35rem]:grid-cols-[minmax(0,1fr)_auto_auto] @[35rem]:px-4">
        <PlanHeading headingId={headingId} title={title} task={task} />
        {steps.length > 0 && <PlanSummary {...display} />}
      </header>
      {steps.length > 0 ? (
        <PlanTimeline {...display} />
      ) : (
        <p className="m-0 p-4 text-center text-muted-foreground">暂无步骤</p>
      )}
    </section>
  );
}
