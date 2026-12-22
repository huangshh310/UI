// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * PlanVsActual：在同一条时间轴上对照步骤的计划工期与实际耗时。
 * 步骤数据由使用者提供（data，可经 adapter 从自有结构转换），组件负责排期推导、
 * 时间轴渲染与加载 / 空 / 错误状态；标题栏在各状态下保持可见。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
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
  "relative grid h-12 grid-cols-[var(--plan-name)_minmax(0,1fr)] items-center pr-(--plan-edge) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring data-[active=true]:bg-muted/30 @[24rem]:h-8";
/** 单个步骤：计划耗时与实际起止时间，时间均以毫秒计 */
export interface PlanVsActualItem {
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
  /** 截至当前的实际费用。 */
  cost?: number;
  /** 计划费用。 */
  planCost?: number;
}

/** 组件数据模型：按依赖顺序排列的步骤列表 */
export type PlanVsActualData = readonly PlanVsActualItem[];

/** 组件内部生成的全部文案；含变量的文案为函数，入参均为已格式化的字符串 */
export interface PlanVsActualLabels extends DataStateLabels {
  /** 未提供 title 时的默认标题 */
  title: string;
  /** 时间轴左上角的列名 */
  steps: string;
  /** 步骤列表的可访问名称 */
  stepList: string;
  /** 汇总区的时间前缀 */
  time: string;
  /** 汇总区的费用前缀 */
  cost: string;
  /** 预算金额 */
  budget: (cost: string) => string;
  onSchedule: string;
  behind: (difference: string) => string;
  ahead: (difference: string) => string;
  planned: (time: string) => string;
  expected: (time: string) => string;
  actual: (time: string) => string;
  legendPlan: string;
  legendActual: string;
  legendOver: string;
  /** 以下为步骤行的读屏描述片段 */
  stepPlan: (time: string) => string;
  stepWaiting: (time: string) => string;
  stepRunning: (elapsed: string) => string;
  stepDone: (elapsed: string) => string;
  stepOver: (difference: string) => string;
  stepAhead: (difference: string) => string;
  stepCost: (cost: string) => string;
  dependsOn: (titles: readonly string[]) => string;
  followedBy: (titles: readonly string[]) => string;
  /** 读屏描述片段之间的分隔符 */
  separator: string;
}

export interface PlanVsActualBaseProps
  extends Omit<ComponentProps<"section">, "children" | "title">, DataStatusProps {
  /** 从任务起点算起的当前时间（毫秒）。 */
  now: number;
  /** 图表标题；省略时取 labels.title */
  title?: ReactNode;
  /** 标题旁的任务名称，窄屏时隐藏 */
  task?: string;
  surface?: "clean" | "classic";
  /** 覆盖时间格式（刻度、耗时、完成时刻） */
  formatTime?: (ms: number) => string;
  /** 覆盖费用格式（汇总与步骤） */
  formatCost?: (cost: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<PlanVsActualLabels>;
}

export type PlanVsActualProps<TSource = PlanVsActualData> = PlanVsActualBaseProps &
  DataSourceProps<PlanVsActualData, TSource>;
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
export const DEFAULT_PLAN_VS_ACTUAL_LABELS: PlanVsActualLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无步骤",
  title: "计划与实际",
  steps: "步骤",
  stepList: "执行步骤",
  time: "时间",
  cost: "费用",
  budget: (cost) => `预算 ${cost}`,
  onSchedule: "按计划",
  behind: (difference) => `+${difference} 落后`,
  ahead: (difference) => `−${difference} 提前`,
  planned: (time) => `计划 ${time}`,
  expected: (time) => `预计 ${time}`,
  actual: (time) => `实际 ${time}`,
  legendPlan: "计划",
  legendActual: "实际",
  legendOver: "超时",
  stepPlan: (time) => `计划耗时 ${time}`,
  stepWaiting: (time) => `等待中，预计 ${time} 开始`,
  stepRunning: (elapsed) => `运行中，已用 ${elapsed}`,
  stepDone: (elapsed) => `已完成，已用 ${elapsed}`,
  stepOver: (difference) => `超时 ${difference}`,
  stepAhead: (difference) => `提前 ${difference}`,
  stepCost: (cost) => `费用 ${cost}`,
  dependsOn: (titles) => `依赖 ${titles.join("、")}`,
  followedBy: (titles) => `后续 ${titles.join("、")}`,
  separator: "，",
};

interface PlanRow {
  step: PlanVsActualItem;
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
function scheduleRow(step: PlanVsActualItem, now: number, byId: Map<string, PlanRow>): PlanRow {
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

function buildSchedule(steps: readonly PlanVsActualItem[], now: number) {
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
  labels: PlanVsActualLabels;
}
interface StepDisplay extends PlanDisplay {
  row: PlanRow;
  active: boolean;
}

function stepDescription({ row, formatTime, formatCost, labels }: StepDisplay) {
  const { step, state, elapsed, delta } = row;
  const details = [step.title, labels.stepPlan(formatTime(step.plan))];
  if (state === "waiting") details.push(labels.stepWaiting(formatTime(row.start)));
  else details.push((state === "done" ? labels.stepDone : labels.stepRunning)(formatTime(elapsed)));
  if (delta !== 0) {
    details.push(
      (delta > 0 ? labels.stepOver : labels.stepAhead)(planDifference(delta, formatTime)),
    );
  }
  if (step.cost !== undefined) details.push(labels.stepCost(formatCost(step.cost)));
  if (step.planCost !== undefined) details.push(labels.budget(formatCost(step.planCost)));
  return details.join(labels.separator);
}

function stepDependencies({ before, after }: PlanRow, labels: StepDisplay["labels"]) {
  const details = [];
  if (before.length) details.push(labels.dependsOn(before.map((item) => item.step.title)));
  if (after.length) details.push(labels.followedBy(after.map((item) => item.step.title)));
  return details.join(labels.separator);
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

function StepValues({ row, formatCost, formatTime, active, schedule, labels }: StepDisplay) {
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
            {step.cost === undefined ? labels.budget(formatCost(cost)) : formatCost(cost)}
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
  const dependencies = stepDependencies(row, display.labels);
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
const NO_STEPS: PlanVsActualData = [];

function PlanCost({ schedule: { cost, planCost }, formatCost, labels }: PlanDisplay) {
  if (cost === undefined) {
    return planCost === undefined ? null : <span>{labels.budget(formatCost(planCost))}</span>;
  }
  const actual = formatCost(cost);
  const budget = planCost === undefined ? undefined : formatCost(planCost);
  const over = planCost !== undefined && cost > planCost && actual !== budget;
  return (
    <span>
      {labels.cost} <span className={over ? "text-warning" : "text-card-foreground"}>{actual}</span>
      {budget !== undefined && ` / ${budget}`}
    </span>
  );
}

function differenceText({ schedule: { delta }, formatTime, labels }: PlanDisplay) {
  if (delta === 0) return labels.onSchedule;
  const difference = planDifference(delta, formatTime);
  return delta > 0 ? labels.behind(difference) : labels.ahead(difference);
}

function PlanSummary(display: PlanDisplay) {
  const { schedule, formatTime, labels } = display;
  return (
    <>
      <div
        data-slot="plan-vs-actual-summary"
        className="col-span-2 row-start-2 flex flex-wrap gap-x-4 text-xs wrap-anywhere text-muted-foreground @[35rem]:col-span-1 @[35rem]:col-start-2 @[35rem]:row-start-1"
      >
        <span>
          {labels.time} <span className="text-card-foreground">{formatTime(schedule.time)}</span>
          {` / ${formatTime(schedule.plan)}`}
        </span>
        <PlanCost {...display} />
      </div>
      <span
        data-slot="plan-vs-actual-difference"
        className={cn(
          "col-start-2 row-start-1 justify-self-end rounded-md px-2 py-0.5 text-xs font-medium wrap-anywhere group-data-[surface=classic]/plan:rounded-full @[35rem]:col-start-3",
          differenceTone(schedule.delta),
        )}
      >
        {differenceText(display)}
      </span>
    </>
  );
}

function PlanHeading({
  title,
  task,
  headingId,
}: Pick<PlanVsActualBaseProps, "title" | "task"> & { headingId: string }) {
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

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: PlanVsActualProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    now: _now,
    title: _title,
    task: _task,
    surface: _surface,
    formatTime: _formatTime,
    formatCost: _formatCost,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function usePlanDisplay(
  steps: PlanVsActualData,
  { now, formatTime, formatCost, labels }: PlanVsActualBaseProps,
): PlanDisplay {
  const schedule = useMemo(() => buildSchedule(steps, now), [steps, now]);
  const merged = useMemo(() => ({ ...DEFAULT_PLAN_VS_ACTUAL_LABELS, ...labels }), [labels]);
  return {
    schedule,
    formatTime: formatTime ?? planClock,
    formatCost: formatCost ?? planDollars,
    labels: merged,
  };
}

interface PlanRegionProps {
  props: PlanVsActualBaseProps;
  status: DataStatus;
  display: PlanDisplay;
}

const PlanDataRegion = ({ props, status, display }: PlanRegionProps) => (
  <DataState
    status={status}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={display.labels}
    skeletonRows={4}
  >
    <PlanTimeline {...display} />
  </DataState>
);

export function PlanVsActual<TSource = PlanVsActualData>(props: PlanVsActualProps<TSource>) {
  const headingId = useId();
  const steps = useAdaptedData(props) ?? NO_STEPS;
  const status = resolveDataStatus(props.status, steps.length === 0);
  const display = usePlanDisplay(steps, props);
  const surface = props.surface ?? "clean";
  return (
    <section
      aria-labelledby={props["aria-label"] ? undefined : headingId}
      aria-busy={status === "loading" || undefined}
      {...nativeSectionProps(props)}
      data-slot="plan-vs-actual"
      data-surface={surface}
      data-status={status}
      className={cn(planVsActualVariants({ surface }), props.className)}
    >
      <header
        data-slot="plan-vs-actual-header"
        className="grid min-h-[2.875rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-x-0 border-t-0 border-b border-solid border-border px-3 py-2.5 @[35rem]:grid-cols-[minmax(0,1fr)_auto_auto] @[35rem]:px-4"
      >
        <PlanHeading
          headingId={headingId}
          title={props.title ?? display.labels.title}
          task={props.task}
        />
        {status === "success" && <PlanSummary {...display} />}
      </header>
      <PlanDataRegion props={props} status={status} display={display} />
    </section>
  );
}
