// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import {
  Bot,
  BrainCircuit,
  ChartNoAxesGantt,
  ChevronDown,
  ChevronRight,
  LoaderCircle,
  TriangleAlert,
  Wrench,
} from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const waterfallShell =
  "@container box-border w-full min-w-0 overflow-hidden rounded-xl bg-card font-sans text-[13px] leading-5 text-card-foreground tabular-nums shadow-xs ring-1 ring-border [&_*]:box-border";
export const waterfallGrid =
  "grid grid-cols-[minmax(0,1fr)_42px_42px] items-center gap-x-1.5 px-3 @min-[520px]:gap-x-3 @min-[520px]:px-4 @min-[520px]:grid-cols-[188px_minmax(0,1fr)_52px_50px] @min-[720px]:grid-cols-[222px_minmax(0,1fr)_44px_44px_52px_50px]";
export const waterfallFocus =
  "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";
export const waterfallButton =
  "m-0 cursor-pointer rounded-md border-0 bg-transparent p-0 font-sans text-inherit leading-5 transition-colors duration-(--ui-duration-fast) hover:bg-foreground/5 pointer-coarse:min-h-11";
export const waterfallRule = "border-0 border-b border-solid border-border";
export const waterfallLabel =
  "text-[10px] leading-4 font-medium tracking-[.04em] text-muted-foreground uppercase";
export const barStyles = {
  llm: "border-context-file/45 bg-context-file/10 text-context-file",
  agent: "border-foreground/10 bg-foreground/5 text-muted-foreground",
  tool: "border-trail/40 bg-trail/10 text-trail",
  failed: "border-destructive/50 bg-destructive/10 text-destructive",
  credit: "border-success/50 bg-success/10 text-success",
};
export const waterfallMotion = `
@media (prefers-reduced-motion: no-preference) {
@keyframes matt-cost-sweep { from {transform:translateX(-110%)} to {transform:translateX(310%)} }
@keyframes matt-cost-row { from {transform:translateY(3px);opacity:0} }
}
`;
export type CostMode = "cost" | "tokens";
export interface CostStep {
  id: string;
  name: string;
  kind: "llm" | "tool" | "agent";
  status: "running" | "done" | "failed";
  model?: string;
  detail?: string;
  icon?: ReactNode;
  tokensIn?: number;
  tokensOut?: number;
  cost?: number;
  duration?: number;
  input?: string;
  output?: string;
  error?: string;
  children?: CostStep[];
}
export interface CostWaterfallProps extends Omit<ComponentProps<"div">, "children"> {
  steps: CostStep[];
  task?: string;
  status?: CostStep["status"];
  mode?: CostMode;
  defaultMode?: CostMode;
  onModeChange?: (mode: CostMode) => void;
  collapsed?: string[];
  defaultCollapsed?: string[];
  onCollapsedChange?: (ids: string[]) => void;
  openId?: string | null;
  defaultOpenId?: string | null;
  onOpenChange?: (id: string | null, step?: CostStep) => void;
  maxHeight?: number;
  formatCost?: (amount: number) => string;
}
interface ScaleProps {
  mode: CostMode;
  formatCost: (value: number) => string;
  model: ReturnType<typeof costModel>;
}
function CostAxis({ mode, formatCost, model: { min, span, ticks } }: ScaleProps) {
  return (
    <div
      aria-hidden
      className={cn(
        waterfallGrid,
        waterfallRule,
        waterfallLabel,
        "h-[30px] text-right @max-[520px]:block",
      )}
    >
      <span className="text-left @max-[520px]:hidden">Step</span>
      <div className="relative h-full text-left text-[12px] font-normal tracking-normal normal-case">
        {ticks.map((tick) => (
          <span
            key={tick}
            className="absolute top-1/2 -translate-y-1/2 pl-1.5 whitespace-nowrap @max-[520px]:last:-translate-x-1/2"
            style={{ left: `${((tick - min) / span) * 100}%` }}
          >
            {mode === "tokens"
              ? tokenCount(tick)
              : tick === 0 && formatCost === dollars
                ? "$0"
                : formatCost(tick)}
          </span>
        ))}
      </div>
      <span className="@max-[720px]:hidden">In</span>
      <span className="@max-[720px]:hidden">Out</span>
      <span className="@max-[520px]:hidden">
        {mode === "tokens" ? (
          <>
            <span className="@min-[720px]:hidden">Tokens</span>
            <span className="@max-[720px]:hidden">Cost</span>
          </>
        ) : (
          "Cost"
        )}
      </span>
      <span className="@max-[520px]:hidden">Time</span>
    </div>
  );
}

const kinds = { llm: BrainCircuit, tool: Wrench, agent: Bot };
interface ChartRowProps extends ScaleProps {
  row: WaterfallRow;
  fold: () => void;
}

function StepIcon({ row, fold }: ChartRowProps) {
  const { step, folded, descendants } = row;
  const DefaultIcon = kinds[step.kind];
  const Caret = folded ? ChevronRight : ChevronDown;
  return (
    <>
      {" "}
      {descendants > 0 && (
        <span
          data-slot="cost-waterfall-disclosure"
          className="absolute -ml-[26px] grid size-6 place-items-center text-muted-foreground hover:text-foreground pointer-coarse:h-11 pointer-coarse:w-10"
          onClick={(e) => {
            e.stopPropagation();
            fold();
          }}
          aria-hidden
        >
          <Caret size={12} />
        </span>
      )}
      <span
        className="grid size-5 shrink-0 place-items-center rounded-md bg-card shadow-xs ring-1 ring-border @max-[280px]:hidden"
        aria-hidden
      >
        {step.icon ?? <DefaultIcon size={12} />}
      </span>
    </>
  );
}
function StepName(props: ChartRowProps) {
  const { step, depth, folded, descendants } = props.row;
  const branch = descendants > 0,
    top = props.model.top === props.row;
  const running = step.status === "running",
    failed = step.status === "failed";
  return (
    <div
      className="relative flex min-w-0 items-center gap-1.5 text-[13px] text-card-foreground"
      style={{ paddingInlineStart: `${Math.min(depth, 5) * 14}px` }}
    >
      <StepIcon {...props} />
      <span
        className={cn(
          "min-w-0 truncate @min-[520px]:max-w-[75%] @min-[520px]:shrink-0",
          branch && "font-medium",
        )}
        title={step.name}
      >
        {step.name}
      </span>
      {(step.model || step.detail) && (
        <span className="min-w-0 shrink truncate text-[12px] text-muted-foreground @max-[520px]:hidden">
          {step.model ?? step.detail}
        </span>
      )}
      {branch && folded && (
        <span className="shrink-0 rounded-sm bg-foreground/6 px-1 text-[10px] leading-4 font-medium text-muted-foreground">
          +{descendants}
        </span>
      )}
      {top && (
        <span className="shrink-0 rounded-sm bg-warning/10 px-1 text-[10px] leading-4 font-medium text-warning @max-[280px]:hidden">
          TOP
        </span>
      )}
      {failed ? (
        <TriangleAlert aria-hidden className="ml-auto shrink-0 text-destructive" size={12} />
      ) : running ? (
        <LoaderCircle
          aria-hidden
          size={12}
          className="ml-auto shrink-0 text-trail-strong motion-safe:animate-spin"
        />
      ) : null}
    </div>
  );
}
function StepBar({ row, model, mode }: ChartRowProps) {
  const { step, start, end, input, output, descendants } = row;
  const running = step.status === "running",
    failed = step.status === "failed",
    branch = descendants > 0;
  const tokens = input + output;
  const offset = ((Math.min(start, end) - model.min) / model.span) * 100;
  const length = (Math.abs(end - start) / model.span) * 100;

  return (
    <div
      aria-hidden
      className="@container/bar relative h-3.5 @max-[520px]:col-span-full @max-[520px]:row-start-2 @max-[520px]:h-2.5"
    >
      <span
        data-slot="cost-waterfall-bar"
        className={cn(
          "absolute inset-y-0 min-w-[2px] overflow-hidden rounded-sm border border-solid motion-safe:transition-transform motion-safe:duration-(--ui-duration-normal)",
          barStyles[failed ? "failed" : end < start ? "credit" : step.kind],
        )}
        style={{
          transform: `translateX(min(${offset}cqw, calc(100cqw - 2px)))`,
          width: `${length}%`,
        }}
      >
        {mode === "tokens" && output > 0 && !branch && (
          <span
            className="absolute inset-y-0 right-0 bg-current opacity-20"
            style={{ width: `${(output / tokens) * 100}%` }}
          />
        )}
        {running && (
          <span className="absolute inset-y-0 left-0 w-1/2 bg-linear-to-r from-transparent via-current to-transparent opacity-25 motion-safe:animate-[matt-cost-sweep_calc(var(--ui-duration-slow)*3)_linear_infinite] motion-reduce:hidden" />
        )}
      </span>
    </div>
  );
}
function ChartRow(props: ChartRowProps) {
  const { step, input, output, cost, descendants } = props.row;
  const branch = descendants > 0,
    failed = step.status === "failed";
  const { mode, formatCost } = props;
  const value = cost === 0 ? "–" : formatCost(cost);
  const tokens = input + output;

  return (
    <div
      className={cn(
        waterfallGrid,
        "min-h-8 text-[12px] text-muted-foreground @max-[520px]:min-h-[46px] @max-[520px]:gap-y-0.5 @max-[520px]:py-1 pointer-coarse:min-h-11",
      )}
    >
      <StepName {...props} />
      <StepBar {...props} />
      <span className="text-right @max-[720px]:hidden">{input ? tokenCount(input) : "–"}</span>
      <span className="text-right @max-[720px]:hidden">{output ? tokenCount(output) : "–"}</span>
      <span
        className={cn(
          "text-right whitespace-nowrap",
          cost < 0 ? "text-success" : "text-card-foreground",
          branch && "font-medium",
        )}
      >
        {mode === "tokens" ? (
          <>
            <span className="@min-[720px]:hidden">{tokens ? tokenCount(tokens) : "–"}</span>
            <span className="@max-[720px]:hidden">{value}</span>
          </>
        ) : (
          value
        )}
      </span>
      <span className={cn("text-right whitespace-nowrap", failed && "text-destructive")}>
        {elapsedTime(step.duration)}
      </span>
    </div>
  );
}
const detailNames = {
  llm: ["Prompt", "Response"],
  tool: ["Input", "Output"],
  agent: ["Task", "Result"],
} as const;
function CostText({ label, text }: { label: string; text?: string }) {
  const container = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  useEffect(() => {
    const element = container.current!;
    const measure = () => setOverflow(element.scrollHeight > element.clientHeight);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    observer.observe(element.firstElementChild!);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="min-w-0 rounded-lg bg-card px-2.5 py-2 shadow-xs ring-1 ring-border">
      <div className={waterfallLabel}>{label}</div>
      <div
        ref={container}
        {...(overflow ? { tabIndex: 0, role: "region", "aria-label": label } : {})}
        className={cn(
          waterfallFocus,
          "mt-0.5 max-h-40 overflow-auto text-[12px] leading-[18px] whitespace-pre-wrap [overflow-wrap:anywhere]",
        )}
      >
        <div>{text || "–"}</div>
      </div>
    </div>
  );
}
function CostDetails({ step }: { step: CostStep }) {
  const [input, output] = detailNames[step.kind];
  return (
    <div className="grid min-w-0 gap-2 px-4 pt-1 pb-2.5 motion-safe:animate-[matt-cost-row_var(--ui-duration-normal)_ease-out] @min-[520px]:grid-cols-2 @min-[520px]:pl-[58px]">
      {step.error && (
        <div className="col-span-full flex items-start gap-1.5 text-[12px] text-destructive [overflow-wrap:anywhere]">
          <TriangleAlert size={13} aria-hidden className="mt-1 shrink-0" />
          {step.error}
        </div>
      )}
      <CostText text={step.input} label={input} />
      <CostText text={step.output} label={output} />
    </div>
  );
}
const dollars = (amount: number) =>
  `${amount < 0 ? "-" : ""}$${Math.abs(amount).toFixed(amount !== 0 && Math.abs(amount) < 0.01 ? 3 : 2)}`;
function tokenCount(value: number) {
  if (value < 1000) return String(value);
  const divisor = value >= 1_000_000 ? 1_000_000 : 1000;
  return `${(value / divisor).toFixed(value >= 100 * divisor ? 0 : 1)}${divisor === 1000 ? "k" : "M"}`;
}
const elapsedTime = (ms?: number) =>
  ms === undefined
    ? "–"
    : ms < 1000
      ? `${Math.round(ms)}ms`
      : ms < 60000
        ? `${(ms / 1000).toFixed(1)}s`
        : `${Math.floor(ms / 60000)}m ${Math.floor(ms / 1000) % 60}s`;
const runLabels = { running: "Live", done: "Done", failed: "Failed" };
interface WaterfallRow {
  step: CostStep;
  parent?: WaterfallRow;
  depth: number;
  cost: number;
  input: number;
  output: number;
  start: number;
  end: number;
  folded: boolean;
  descendants: number;
}

function costScale(min: number, max: number) {
  const span = max - min || 1;
  const power = 10 ** Math.floor(Math.log10(span / 3));
  const interval = ([1, 2, 5, 10].find((n) => n * power >= span / 3) ?? 10) * power;
  const ticks: number[] = [];
  for (
    let i = Math.ceil(min / interval);
    i * interval <= max && i * interval < min + span * 0.92;
    i++
  )
    ticks.push(i * interval);
  return { min, span, ticks };
}
function startRow(
  step: CostStep,
  parent: WaterfallRow | undefined,
  start: number,
  folded: boolean,
): WaterfallRow {
  return {
    step,
    parent,
    depth: parent ? parent.depth + 1 : 1,
    cost: 0,
    input: 0,
    output: 0,
    start,
    end: start,
    folded,
    descendants: 0,
  };
}
function costModel(steps: CostStep[], mode: CostMode, collapsed: string[]) {
  const hidden = new Set(collapsed);
  const rows: WaterfallRow[] = [];
  let cost = 0,
    input = 0,
    output = 0,
    min = 0,
    max = 0,
    count = 0;
  let top: WaterfallRow | undefined;
  let running = false,
    failed = false;
  const position = () => (mode === "cost" ? cost : input + output);

  function add(row: WaterfallRow) {
    const { step } = row;
    if ((step.cost ?? 0) > (top?.step.cost ?? 0)) top = row;
    running ||= step.status === "running";
    failed ||= step.status === "failed";

    cost += step.cost ?? 0;
    input += step.tokensIn ?? 0;
    output += step.tokensOut ?? 0;
    min = Math.min(min, position());
    max = Math.max(max, position());
  }
  // 以深度优先遍历的起止差累计子树，折叠只影响可见行，不改变横轴。
  function walk(list: CostStep[], parent?: WaterfallRow, visible = true) {
    for (const step of list) {
      const row = startRow(step, parent, position(), hidden.has(step.id));
      if (visible) rows.push(row);
      const before = ++count,
        initialCost = cost,
        initialInput = input,
        initialOutput = output;

      add(row);
      if (step.children?.length) walk(step.children, row, visible && !row.folded);
      row.end = position();
      row.cost = cost - initialCost;
      row.input = input - initialInput;
      row.output = output - initialOutput;
      row.descendants = count - before;
    }
  }
  walk(steps);

  const status: CostStep["status"] = running ? "running" : failed ? "failed" : "done";
  return { rows, top, cost, input, output, status, ...costScale(min, max) };
}
function useCostValue<T>(value: T | undefined, initial: T, onChange?: (value: T) => void) {
  const [local, setLocal] = useState(initial);
  return [
    value === undefined ? local : value,
    (next: T) => {
      if (value === undefined) setLocal(next);
      onChange?.(next);
    },
  ] as const;
}

function useRowFocus(rows: WaterfallRow[]) {
  const [active, setActive] = useState<string>();
  const activeId = rows.some((row) => row.step.id === active) ? active : rows[0]?.step.id;
  const tree = useRef<HTMLDivElement>(null);
  const requested = useRef<string | null>(null);

  function focusRow(id: string) {
    let item: HTMLElement | undefined;
    for (const node of tree.current?.children ?? []) {
      if (node instanceof HTMLElement && node.dataset.step === id) {
        item = node;
        break;
      }
    }
    if (!item) {
      requested.current = id;
      return;
    }
    requested.current = null;
    item.focus({ preventScroll: true });
    item.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }
  useLayoutEffect(() => {
    if (requested.current) focusRow(requested.current);
  });
  return { tree, activeId, setActive, focusRow };
}
function useCostSettings(options: CostWaterfallProps) {
  const {
    steps,
    status,
    mode: controlledMode,
    defaultMode = "cost",
    onModeChange,
    collapsed: controlledCollapsed,
    defaultCollapsed = [],
    onCollapsedChange,
    openId: controlledOpen,
    defaultOpenId = null,
    onOpenChange,
    formatCost = dollars,
  } = options;
  const [mode, setMode] = useCostValue<CostMode>(controlledMode, defaultMode, onModeChange);
  const [collapsed, setCollapsed] = useCostValue(
    controlledCollapsed,
    defaultCollapsed,
    onCollapsedChange,
  );
  const [openId, setOpen] = useCostValue(controlledOpen, defaultOpenId);
  const model = useMemo(() => costModel(steps, mode, collapsed), [steps, mode, collapsed]);
  return {
    mode,
    setMode,
    model,
    openId,
    setOpen,
    collapsed,
    setCollapsed,
    status,
    onOpenChange,
    formatCost,
  };
}
function useCostTree(options: CostWaterfallProps) {
  const {
    mode,
    setMode,
    model,
    openId,
    setOpen,
    collapsed,
    setCollapsed,
    status,
    onOpenChange,
    formatCost,
  } = useCostSettings(options);
  const { rows, top } = model;
  const state = status ?? model.status;
  const focus = useRowFocus(rows);
  function show(step: CostStep | null) {
    const id = step?.id ?? null;
    if (id === openId) return;
    setOpen(id);
    if (step) onOpenChange?.(id, step);
    else onOpenChange?.(null);
  }
  function locate() {
    if (!top) return;
    const path = new Set<string>();
    for (let parent = top.parent; parent; parent = parent.parent) path.add(parent.step.id);
    if (collapsed.some((id) => path.has(id))) setCollapsed(collapsed.filter((id) => !path.has(id)));
    show(top.step);
    focus.focusRow(top.step.id);
  }
  function fold(row: WaterfallRow) {
    const id = row.step.id;
    focus.focusRow(id);
    setCollapsed(row.folded ? collapsed.filter((key) => key !== id) : [...collapsed, id]);
  }

  return {
    mode,
    setMode,
    model,
    state,
    ...focus,
    show,
    locate,
    fold,
    openId,
    formatCost,
  };
}

type CostTreeState = ReturnType<typeof useCostTree>;
function treeTarget(
  key: string,
  row: WaterfallRow,
  index: number,
  { model: { rows }, fold }: CostTreeState,
) {
  switch (key) {
    case "ArrowDown":
      return rows[index + 1];
    case "ArrowUp":
      return rows[index - 1];
    case "ArrowRight":
      if (!row.descendants) return;
      if (row.folded) return fold(row);
      return rows[index + 1];
    case "ArrowLeft":
      if (row.descendants && !row.folded) return fold(row);
      return row.parent;
    default:
      return false;
  }
}
function navigate(
  event: KeyboardEvent<HTMLDivElement>,
  row: WaterfallRow,
  index: number,
  view: CostTreeState,
) {
  const { openId, show, focusRow } = view;
  if (event.key === "Escape" && openId !== null) {
    event.preventDefault();
    show(null);
    focusRow(row.step.id);
    return;
  }
  if (event.target !== event.currentTarget) return;

  if (["Enter", " "].includes(event.key)) {
    event.preventDefault();
    show(openId === row.step.id ? null : row.step);
    return;
  }
  const target =
    event.key === "Home"
      ? view.model.rows[0]
      : event.key === "End"
        ? view.model.rows.at(-1)
        : treeTarget(event.key, row, index, view);
  if (target === false) return;
  event.preventDefault();
  if (target) focusRow(target.step.id);
}
function CostSwitch({ view: { mode, setMode } }: { view: CostTreeState }) {
  return (
    <fieldset
      aria-label="Measure"
      className="m-0 flex shrink-0 border-0 rounded-md bg-foreground/5 p-0.5"
    >
      {(["cost", "tokens"] as const).map((key) => (
        <button
          key={key}
          type="button"
          className={cn(
            waterfallButton,
            waterfallFocus,
            "h-6 min-w-[61px] px-2 text-[12px] font-medium",
            mode === key
              ? "bg-card shadow-xs ring-1 ring-border hover:bg-card"
              : "text-muted-foreground",
          )}
          aria-pressed={mode === key}
          onClick={() => {
            if (key !== mode) setMode(key);
          }}
        >
          {key === "cost" ? "Cost" : "Tokens"}
        </button>
      ))}
    </fieldset>
  );
}
function CostHead({ title, task, view }: { title: string; task?: string; view: CostTreeState }) {
  const { state } = view;
  return (
    <div
      className={cn(
        waterfallRule,
        "flex min-h-[49px] flex-wrap items-center gap-2 px-3 py-2 pl-4 @max-[520px]:min-h-[77px]",
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2 @max-[520px]:basis-full">
        <ChartNoAxesGantt aria-hidden size={15} className="shrink-0 text-trail" />
        <span className="shrink-0 font-medium">{title}</span>
        {task && (
          <span className="truncate text-muted-foreground" title={task}>
            {task}
          </span>
        )}
      </div>

      <CostSwitch view={view} />
      <output
        className={cn(
          "inline-flex shrink-0 items-center gap-1.5 rounded-md px-1.5 text-[12px] font-medium @max-[520px]:ml-auto",
          state === "running"
            ? "bg-trail/10 text-trail-strong"
            : state === "failed"
              ? "bg-destructive/10 text-destructive"
              : "bg-success/10 text-success",
        )}
      >
        {state === "running" && <span className="size-1.5 rounded-full bg-current " />}
        {runLabels[state]}
      </output>
    </div>
  );
}
function CostTotals({ view }: { view: CostTreeState }) {
  const {
    model: { top, cost, input, output },
    formatCost,
    locate,
  } = view;
  return (
    <div
      className={cn(
        waterfallRule,
        "grid grid-cols-2 items-center gap-y-1.5 px-2 py-3 text-[15px] font-medium @min-[520px]:grid-cols-[1fr_1fr_1.4fr]",
      )}
    >
      <div className="flex min-w-0 flex-col gap-1 px-3.5">
        <span className={waterfallLabel}>Total cost</span>
        <span className="truncate">{formatCost(cost)}</span>
      </div>
      <div className="flex min-w-0 flex-col gap-1 border-0 border-l border-solid border-border px-4">
        <span className={waterfallLabel}>Total tokens</span>
        <span className="flex items-baseline gap-2">
          {tokenCount(input + output)}
          <span className="truncate text-[12px] font-normal text-muted-foreground @max-[600px]:hidden">
            {tokenCount(input)} in · {tokenCount(output)} out
          </span>
        </span>
      </div>
      <button
        type="button"
        disabled={!top}
        onClick={locate}
        className={cn(
          waterfallButton,
          waterfallFocus,
          "col-span-full flex min-w-0 flex-col gap-1 px-3.5 text-left disabled:cursor-default disabled:hover:bg-transparent @min-[520px]:col-span-1 @min-[520px]:rounded-none @min-[520px]:border-l @min-[520px]:border-solid @min-[520px]:border-border",
        )}
      >
        <span className={waterfallLabel}>Most expensive</span>
        <span className="flex w-full min-w-0 items-baseline gap-2 font-medium">
          <span className="truncate">{top?.step.name ?? "–"}</span>
          {top && (
            <span className="shrink-0 text-[12px] font-normal text-muted-foreground">
              {formatCost(top.step.cost!)}
            </span>
          )}
        </span>
      </button>
    </div>
  );
}
interface TreeItemProps {
  row: WaterfallRow;
  index: number;
  view: CostTreeState;
}
function CostTreeItem({ row, index, view }: TreeItemProps) {
  const { mode, model, openId, formatCost, activeId, setActive, show, fold } = view;
  const { step, depth, descendants, folded } = row;
  const open = step.id === openId;
  return (
    <div
      data-step={step.id}
      role="treeitem"
      aria-level={depth}
      aria-expanded={descendants ? !folded : undefined}
      tabIndex={activeId === step.id ? 0 : -1}
      onFocus={() => setActive(step.id)}
      onKeyDown={(event) => navigate(event, row, index, view)}
      onClick={(event) => {
        if ((event.target as Element).closest('[data-slot="cost-waterfall-details"]')) return;
        event.currentTarget.focus({ preventScroll: true });
        show(open ? null : step);
      }}
      className={cn(
        waterfallFocus,
        "cursor-pointer transition-colors duration-(--ui-duration-fast) hover:bg-foreground/[0.035] animate-[matt-cost-row_var(--ui-duration-normal)_ease-out] motion-reduce:animate-none",
        open && "bg-foreground/[0.035]",
      )}
    >
      <ChartRow
        row={row}
        mode={mode}
        model={model}
        formatCost={formatCost}
        fold={() => fold(row)}
      />
      <span className="sr-only">
        {step.kind}, {runLabels[step.status]}, {formatCost(row.cost)},{" "}
        {tokenCount(row.input + row.output)} tokens
      </span>
      {open && (
        <div data-slot="cost-waterfall-details" className="cursor-auto">
          <CostDetails step={step} />
        </div>
      )}
    </div>
  );
}
function CostTree({
  title,
  maxHeight,
  view,
}: {
  title: string;
  maxHeight?: number;
  view: CostTreeState;
}) {
  const { model, mode, formatCost, tree } = view;
  const { rows } = model;
  return (
    <div className="relative isolate">
      <div
        aria-hidden
        className={cn(
          waterfallGrid,
          "pointer-events-none absolute inset-0 -z-10 @max-[520px]:block",
        )}
      >
        <div className="relative col-start-2 h-full">
          {model.ticks.map((t) => (
            <span
              key={t}
              className="absolute inset-y-0 w-px bg-border"
              style={{ left: `${((t - model.min) / model.span) * 100}%` }}
            />
          ))}
        </div>
      </div>
      <CostAxis mode={mode} model={model} formatCost={formatCost} />
      {rows.length === 0 ? (
        <div className="p-4 text-center text-muted-foreground">No steps yet</div>
      ) : (
        <div
          ref={tree}
          role="tree"
          aria-label={title}
          style={{ maxHeight }}
          className="overflow-auto"
        >
          {rows.map((row, index) => (
            <CostTreeItem key={row.step.id} row={row} index={index} view={view} />
          ))}
        </div>
      )}
    </div>
  );
}
export function CostWaterfall(options: CostWaterfallProps) {
  const {
    steps,
    title = "Run cost",
    task,
    status,
    mode,
    defaultMode,
    onModeChange,
    collapsed,
    defaultCollapsed,
    onCollapsedChange,
    openId,
    defaultOpenId,
    onOpenChange,
    maxHeight,
    formatCost,
    className,
    ...props
  } = options;
  const view = useCostTree({
    steps,
    status,
    mode,
    defaultMode,
    onModeChange,
    collapsed,
    defaultCollapsed,
    onCollapsedChange,
    openId,
    defaultOpenId,
    onOpenChange,
    formatCost,
  });
  return (
    <div data-slot="cost-waterfall" className={cn(waterfallShell, className)} {...props}>
      <style>{waterfallMotion}</style>
      <CostHead view={view} title={title} task={task} />
      <CostTotals view={view} />
      <CostTree view={view} title={title} maxHeight={maxHeight} />
    </div>
  );
}
