// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * CostWaterfall：智能体运行费用与 Token 瀑布分析面板。
 * 数据由使用者通过 data 提供（可经 adapter 转换），支持 loading / empty / error / success 状态。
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
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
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
export type CostStepKind = "llm" | "tool" | "agent";
export type CostWaterfallRunStatus = "running" | "done" | "failed";

export interface CostStep {
  id: string;
  name: string;
  kind: CostStepKind;
  status: CostWaterfallRunStatus;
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

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口转换 */
export interface CostWaterfallData {
  /** 按运行顺序排列的步骤树 */
  steps: CostStep[];
  /** 可选任务说明 */
  task?: string;
  /** 覆盖整次运行状态；省略时按步骤状态推导 */
  runStatus?: CostWaterfallRunStatus;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface CostWaterfallLabels extends DataStateLabels {
  /** 默认面板标题 */
  title: string;
  /** 计量切换分组的无障碍名称 */
  measureAria: string;
  /** 费用模式按钮文案 */
  modeCost: string;
  /** Token 模式按钮文案 */
  modeTokens: string;
  /** 运行中状态徽章文案 */
  runRunning: string;
  /** 已完成状态徽章文案 */
  runDone: string;
  /** 失败状态徽章文案 */
  runFailed: string;
  /** 总费用指标标题 */
  totalCost: string;
  /** 总 Token 指标标题 */
  totalTokens: string;
  /** 输入输出 Token 拆解文案 */
  tokensBreakdown: (input: string, output: string) => string;
  /** 最高开销指标标题 */
  mostExpensive: string;
  /** 列表头：步骤 */
  colStep: string;
  /** 列表头：输入 Token */
  colIn: string;
  /** 列表头：输出 Token */
  colOut: string;
  /** 列表头：费用 */
  colCost: string;
  /** 列表头：Tokens */
  colTokens: string;
  /** 列表头：耗时 */
  colTime: string;
  /** 最贵步骤角标 */
  topBadge: string;
  /** 步骤类型读屏名称 */
  kindLlm: string;
  kindTool: string;
  kindAgent: string;
  /** 详情区标题（按步骤类型） */
  detailLlmInput: string;
  detailLlmOutput: string;
  detailToolInput: string;
  detailToolOutput: string;
  detailAgentInput: string;
  detailAgentOutput: string;
  /** 单行读屏摘要 */
  rowSummary: (kind: string, status: string, cost: string, tokens: string) => string;
  /** 缺失值占位符 */
  emptyValue: string;
}

export interface CostWaterfallBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 面板标题，省略时取 labels.title */
  title?: ReactNode;
  /** 覆盖任务说明（缺省时取 data.task） */
  task?: ReactNode;
  /** 覆盖整次运行状态（缺省时取 data.runStatus 或按步骤推导） */
  runStatus?: CostWaterfallRunStatus;
  /** 受控计量维度 */
  mode?: CostMode;
  /** 非受控初始计量维度，默认 "cost" */
  defaultMode?: CostMode;
  /** 计量维度切换回调 */
  onModeChange?: (mode: CostMode) => void;
  /** 受控折叠步骤 ID 列表 */
  collapsed?: string[];
  /** 非受控初始折叠步骤 ID 列表 */
  defaultCollapsed?: string[];
  /** 折叠列表变化回调 */
  onCollapsedChange?: (ids: string[]) => void;
  /** 受控展开详情的步骤 ID */
  openId?: string | null;
  /** 非受控初始展开详情的步骤 ID */
  defaultOpenId?: string | null;
  /** 详情展开/收起回调 */
  onOpenChange?: (id: string | null, step?: CostStep) => void;
  /** 步骤滚动区最大高度（px） */
  maxHeight?: number;
  /** 覆盖费用数值格式化 */
  formatValue?: (amount: number) => string;
  /** 覆盖 Token 数值格式化 */
  formatTokens?: (tokens: number) => string;
  /** 覆盖耗时格式化（入参毫秒） */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<CostWaterfallLabels>;
}

export type CostWaterfallProps<TSource = CostWaterfallData> = CostWaterfallBaseProps &
  DataSourceProps<CostWaterfallData, TSource>;
interface ScaleProps extends CostTreeFormatters {
  mode: CostMode;
  model: ReturnType<typeof costModel>;
}

function CostAxis({
  mode,
  formatValue,
  formatTokens,
  labels,
  model: { min, span, ticks },
}: ScaleProps) {
  return (
    <div
      data-slot="cost-waterfall-axis"
      aria-hidden="true"
      className={cn(
        waterfallGrid,
        waterfallRule,
        waterfallLabel,
        "h-[30px] text-right @max-[520px]:block",
      )}
    >
      <span className="text-left @max-[520px]:hidden">{labels.colStep}</span>
      <div className="relative h-full text-left text-[12px] font-normal tracking-normal normal-case">
        {ticks.map((tick) => (
          <span
            key={tick}
            className="absolute top-1/2 -translate-y-1/2 pl-1.5 whitespace-nowrap @max-[520px]:last:-translate-x-1/2"
            style={{ left: `${((tick - min) / span) * 100}%` }}
          >
            {mode === "tokens" ? formatTokens(tick) : formatValue(tick)}
          </span>
        ))}
      </div>
      <span className="@max-[720px]:hidden">{labels.colIn}</span>
      <span className="@max-[720px]:hidden">{labels.colOut}</span>
      <span className="@max-[520px]:hidden">
        {mode === "tokens" ? (
          <>
            <span className="@min-[720px]:hidden">{labels.colTokens}</span>
            <span className="@max-[720px]:hidden">{labels.colCost}</span>
          </>
        ) : (
          labels.colCost
        )}
      </span>
      <span className="@max-[520px]:hidden">{labels.colTime}</span>
    </div>
  );
}

const kinds = { llm: BrainCircuit, tool: Wrench, agent: Bot };

interface ChartRowProps extends ScaleProps {
  row: WaterfallRow;
  fold: () => void;
}

function StepIcon({ row, fold }: Pick<ChartRowProps, "row" | "fold">) {
  const { step, folded, descendants } = row;
  const DefaultIcon = kinds[step.kind];
  const Caret = folded ? ChevronRight : ChevronDown;
  return (
    <>
      {descendants > 0 && (
        <button
          type="button"
          tabIndex={-1}
          data-slot="cost-waterfall-disclosure"
          className="absolute -ml-[26px] grid size-6 cursor-pointer place-items-center border-0 bg-transparent p-0 text-muted-foreground hover:text-foreground pointer-coarse:h-11 pointer-coarse:w-10"
          onClick={(e) => {
            e.stopPropagation();
            fold();
          }}
          aria-hidden="true"
        >
          <Caret size={12} />
        </button>
      )}
      <span
        className="grid size-5 shrink-0 place-items-center rounded-md bg-card shadow-xs ring-1 ring-border @max-[280px]:hidden"
        aria-hidden="true"
      >
        {step.icon ?? <DefaultIcon size={12} />}
      </span>
    </>
  );
}

function StepName(props: ChartRowProps) {
  const { step, depth, folded, descendants } = props.row;
  const branch = descendants > 0;
  const top = props.model.top === props.row;
  const running = step.status === "running";
  const failed = step.status === "failed";
  return (
    <div
      className="relative flex min-w-0 items-center gap-1.5 text-[13px] text-card-foreground"
      style={{ paddingInlineStart: `${Math.min(depth, 5) * 14}px` }}
    >
      <StepIcon row={props.row} fold={props.fold} />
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
          {props.labels.topBadge}
        </span>
      )}
      {failed ? (
        <TriangleAlert aria-hidden="true" className="ml-auto shrink-0 text-destructive" size={12} />
      ) : running ? (
        <LoaderCircle
          aria-hidden="true"
          size={12}
          className="ml-auto shrink-0 text-trail-strong motion-safe:animate-spin"
        />
      ) : null}
    </div>
  );
}

function StepBar({ row, model, mode }: Pick<ChartRowProps, "row" | "model" | "mode">) {
  const { step, start, end, input, output, descendants } = row;
  const running = step.status === "running";
  const failed = step.status === "failed";
  const branch = descendants > 0;
  const tokens = input + output;
  const offset = ((Math.min(start, end) - model.min) / model.span) * 100;
  const length = (Math.abs(end - start) / model.span) * 100;

  return (
    <div
      aria-hidden="true"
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
  const branch = descendants > 0;
  const failed = step.status === "failed";
  const { mode, formatValue, formatTokens, formatDuration, labels } = props;
  const value = cost === 0 ? labels.emptyValue : formatValue(cost);
  const tokens = input + output;

  return (
    <div
      className={cn(
        waterfallGrid,
        "min-h-8 text-[12px] text-muted-foreground @max-[520px]:min-h-[46px] @max-[520px]:gap-y-0.5 @max-[520px]:py-1 pointer-coarse:min-h-11",
      )}
    >
      <StepName {...props} />
      <StepBar row={props.row} model={props.model} mode={mode} />
      <span className="text-right @max-[720px]:hidden">
        {input ? formatTokens(input) : labels.emptyValue}
      </span>
      <span className="text-right @max-[720px]:hidden">
        {output ? formatTokens(output) : labels.emptyValue}
      </span>
      <span
        className={cn(
          "text-right whitespace-nowrap",
          cost < 0 ? "text-success" : "text-card-foreground",
          branch && "font-medium",
        )}
      >
        {mode === "tokens" ? (
          <>
            <span className="@min-[720px]:hidden">
              {tokens ? formatTokens(tokens) : labels.emptyValue}
            </span>
            <span className="@max-[720px]:hidden">{value}</span>
          </>
        ) : (
          value
        )}
      </span>
      <span className={cn("text-right whitespace-nowrap", failed && "text-destructive")}>
        {step.duration === undefined ? labels.emptyValue : formatDuration(step.duration)}
      </span>
    </div>
  );
}
function CostText({
  label,
  text,
  emptyValue,
}: {
  label: string;
  text?: string;
  emptyValue: string;
}) {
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
        <div>{text || emptyValue}</div>
      </div>
    </div>
  );
}

function CostDetails({ step, labels }: { step: CostStep; labels: CostWaterfallLabels }) {
  const [inputLabel, outputLabel] = resolveDetailLabels(step.kind, labels);
  return (
    <div className="grid min-w-0 gap-2 px-4 pt-1 pb-2.5 motion-safe:animate-[matt-cost-row_var(--ui-duration-normal)_ease-out] @min-[520px]:grid-cols-2 @min-[520px]:pl-[58px]">
      {step.error && (
        <div
          role="alert"
          className="col-span-full flex items-start gap-1.5 text-[12px] text-destructive [overflow-wrap:anywhere]"
        >
          <TriangleAlert size={13} aria-hidden="true" className="mt-1 shrink-0" />
          {step.error}
        </div>
      )}
      <CostText text={step.input} label={inputLabel} emptyValue={labels.emptyValue} />
      <CostText text={step.output} label={outputLabel} emptyValue={labels.emptyValue} />
    </div>
  );
}
export const DEFAULT_COST_WATERFALL_LABELS: CostWaterfallLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无执行步骤",
  title: "运行开销",
  measureAria: "计量维度",
  modeCost: "费用",
  modeTokens: "Tokens",
  runRunning: "运行中",
  runDone: "已完成",
  runFailed: "失败",
  totalCost: "总费用",
  totalTokens: "总 Tokens",
  tokensBreakdown: (input, output) => `输入 ${input} · 输出 ${output}`,
  mostExpensive: "最高开销",
  colStep: "步骤",
  colIn: "输入",
  colOut: "输出",
  colCost: "费用",
  colTokens: "Tokens",
  colTime: "耗时",
  topBadge: "最高",
  kindLlm: "模型",
  kindTool: "工具",
  kindAgent: "智能体",
  detailLlmInput: "提示词",
  detailLlmOutput: "回复",
  detailToolInput: "输入",
  detailToolOutput: "输出",
  detailAgentInput: "任务",
  detailAgentOutput: "结果",
  rowSummary: (kind, status, cost, tokens) => `${kind}，${status}，${cost}，${tokens} tokens`,
  emptyValue: "–",
};

/** 默认费用格式：不写死地区，小额保留 3 位小数，常规保留 2 位小数 */
export const formatWaterfallAmount = (amount: number): string => {
  const digits = amount !== 0 && Math.abs(amount) < 0.01 ? 3 : 2;
  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount);
};

export function tokenCount(value: number): string {
  if (value < 1000) return String(Math.round(value));
  const divisor = value >= 1_000_000 ? 1_000_000 : 1000;
  return `${(value / divisor).toFixed(value >= 100 * divisor ? 0 : 1)}${divisor === 1000 ? "k" : "M"}`;
}

export const elapsedTime = (ms: number): string => {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.floor(ms / 60000)}m ${Math.floor(ms / 1000) % 60}s`;
};

const resolveRunStatusLabel = (
  status: CostWaterfallRunStatus,
  labels: CostWaterfallLabels,
): string => {
  if (status === "running") return labels.runRunning;
  if (status === "failed") return labels.runFailed;
  return labels.runDone;
};

const resolveKindLabel = (kind: CostStepKind, labels: CostWaterfallLabels): string => {
  if (kind === "llm") return labels.kindLlm;
  if (kind === "tool") return labels.kindTool;
  return labels.kindAgent;
};

const resolveDetailLabels = (
  kind: CostStepKind,
  labels: CostWaterfallLabels,
): readonly [string, string] => {
  if (kind === "llm") return [labels.detailLlmInput, labels.detailLlmOutput];
  if (kind === "tool") return [labels.detailToolInput, labels.detailToolOutput];
  return [labels.detailAgentInput, labels.detailAgentOutput];
};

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
  ) {
    ticks.push(i * interval);
  }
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
  let cost = 0;
  let input = 0;
  let output = 0;
  let min = 0;
  let max = 0;
  let count = 0;
  let top: WaterfallRow | undefined;
  let running = false;
  let failed = false;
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
      const before = ++count;
      const initialCost = cost;
      const initialInput = input;
      const initialOutput = output;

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
  const runStatus: CostWaterfallRunStatus = running ? "running" : failed ? "failed" : "done";
  return { rows, top, cost, input, output, runStatus, ...costScale(min, max) };
}
function CostSwitch({ view: { mode, setMode, labels } }: { view: CostTreeState }) {
  return (
    <fieldset
      aria-label={labels.measureAria}
      className="m-0 flex shrink-0 rounded-md border-0 bg-foreground/5 p-0.5"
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
          {key === "cost" ? labels.modeCost : labels.modeTokens}
        </button>
      ))}
    </fieldset>
  );
}

function CostHead({
  title,
  task,
  settled,
  view,
}: {
  title: ReactNode;
  task?: ReactNode;
  settled: boolean;
  view: CostTreeState;
}) {
  const { runState, labels } = view;
  const taskTitle = typeof task === "string" ? task : undefined;
  return (
    <div
      data-slot="cost-waterfall-header"
      className={cn(
        waterfallRule,
        "flex min-h-[49px] flex-wrap items-center gap-2 px-3 py-2 pl-4 @max-[520px]:min-h-[77px]",
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2 @max-[520px]:basis-full">
        <ChartNoAxesGantt aria-hidden="true" size={15} className="shrink-0 text-trail" />
        <span className="shrink-0 font-medium">{title}</span>
        {task && (
          <span className="truncate text-muted-foreground" title={taskTitle}>
            {task}
          </span>
        )}
      </div>
      <CostSwitch view={view} />
      {settled && (
        <output
          data-slot="cost-waterfall-run-status"
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-md px-1.5 text-[12px] font-medium @max-[520px]:ml-auto",
            runState === "running"
              ? "bg-trail/10 text-trail-strong"
              : runState === "failed"
                ? "bg-destructive/10 text-destructive"
                : "bg-success/10 text-success",
          )}
        >
          {runState === "running" && <span className="size-1.5 rounded-full bg-current" />}
          {resolveRunStatusLabel(runState, labels)}
        </output>
      )}
    </div>
  );
}

const MostExpensiveButton = ({ view }: { view: CostTreeState }) => {
  const {
    model: { top },
    formatValue,
    labels,
    locate,
  } = view;
  return (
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
      <span className={waterfallLabel}>{labels.mostExpensive}</span>
      <span className="flex w-full min-w-0 items-baseline gap-2 font-medium">
        <span className="truncate">{top?.step.name ?? labels.emptyValue}</span>
        {top && (
          <span className="shrink-0 text-[12px] font-normal text-muted-foreground">
            {formatValue(top.step.cost!)}
          </span>
        )}
      </span>
    </button>
  );
};

function CostTotals({ view }: { view: CostTreeState }) {
  const {
    model: { cost, input, output },
    formatValue,
    formatTokens,
    labels,
  } = view;
  return (
    <div
      data-slot="cost-waterfall-totals"
      className={cn(
        waterfallRule,
        "grid grid-cols-2 items-center gap-y-1.5 px-2 py-3 text-[15px] font-medium @min-[520px]:grid-cols-[1fr_1fr_1.4fr]",
      )}
    >
      <div className="flex min-w-0 flex-col gap-1 px-3.5">
        <span className={waterfallLabel}>{labels.totalCost}</span>
        <span className="truncate">{formatValue(cost)}</span>
      </div>
      <div className="flex min-w-0 flex-col gap-1 border-0 border-l border-solid border-border px-4">
        <span className={waterfallLabel}>{labels.totalTokens}</span>
        <span className="flex items-baseline gap-2">
          {formatTokens(input + output)}
          <span className="truncate text-[12px] font-normal text-muted-foreground @max-[600px]:hidden">
            {labels.tokensBreakdown(formatTokens(input), formatTokens(output))}
          </span>
        </span>
      </div>
      <MostExpensiveButton view={view} />
    </div>
  );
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

interface CostTreeOptions extends Pick<
  CostWaterfallBaseProps,
  | "runStatus"
  | "mode"
  | "defaultMode"
  | "onModeChange"
  | "collapsed"
  | "defaultCollapsed"
  | "onCollapsedChange"
  | "openId"
  | "defaultOpenId"
  | "onOpenChange"
  | "formatValue"
  | "formatTokens"
  | "formatDuration"
  | "labels"
> {
  steps: CostStep[];
}

interface CostTreeFormatters {
  formatValue: (amount: number) => string;
  formatTokens: (tokens: number) => string;
  formatDuration: (ms: number) => string;
  labels: CostWaterfallLabels;
}

function useCostSettings(options: CostTreeOptions) {
  const [mode, setMode] = useCostValue<CostMode>(
    options.mode,
    options.defaultMode ?? "cost",
    options.onModeChange,
  );
  const [collapsed, setCollapsed] = useCostValue<string[]>(
    options.collapsed,
    options.defaultCollapsed ?? [],
    options.onCollapsedChange,
  );
  const [openId, setOpen] = useCostValue<string | null>(
    options.openId,
    options.defaultOpenId ?? null,
  );
  const model = useMemo(
    () => costModel(options.steps, mode, collapsed),
    [options.steps, mode, collapsed],
  );
  const labels = useMemo(
    () => ({ ...DEFAULT_COST_WATERFALL_LABELS, ...options.labels }),
    [options.labels],
  );
  return {
    mode,
    setMode,
    model,
    openId,
    setOpen,
    collapsed,
    setCollapsed,
    runStatus: options.runStatus,
    onOpenChange: options.onOpenChange,
    formatValue: options.formatValue ?? formatWaterfallAmount,
    formatTokens: options.formatTokens ?? tokenCount,
    formatDuration: options.formatDuration ?? elapsedTime,
    labels,
  };
}

function useCostTree(options: CostTreeOptions) {
  const settings = useCostSettings(options);
  const { model, openId, setOpen, collapsed, setCollapsed, onOpenChange } = settings;
  const runState: CostWaterfallRunStatus = settings.runStatus ?? model.runStatus;
  const focus = useRowFocus(model.rows);

  function show(step: CostStep | null) {
    const id = step?.id ?? null;
    if (id === openId) return;
    setOpen(id);
    if (step) onOpenChange?.(id, step);
    else onOpenChange?.(null);
  }

  function locate() {
    if (!model.top) return;
    const path = new Set<string>();
    for (let parent = model.top.parent; parent; parent = parent.parent) path.add(parent.step.id);
    if (collapsed.some((id) => path.has(id))) {
      setCollapsed(collapsed.filter((id) => !path.has(id)));
    }
    show(model.top.step);
    focus.focusRow(model.top.step.id);
  }

  function fold(row: WaterfallRow) {
    const id = row.step.id;
    focus.focusRow(id);
    setCollapsed(row.folded ? collapsed.filter((key) => key !== id) : [...collapsed, id]);
  }

  return {
    mode: settings.mode,
    setMode: settings.setMode,
    model,
    runState,
    ...focus,
    show,
    locate,
    fold,
    openId,
    formatValue: settings.formatValue,
    formatTokens: settings.formatTokens,
    formatDuration: settings.formatDuration,
    labels: settings.labels,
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
function nativeDivProps<TSource>(props: CostWaterfallProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    task: _task,
    runStatus: _runStatus,
    mode: _mode,
    defaultMode: _defaultMode,
    onModeChange: _onModeChange,
    collapsed: _collapsed,
    defaultCollapsed: _defaultCollapsed,
    onCollapsedChange: _onCollapsedChange,
    openId: _openId,
    defaultOpenId: _defaultOpenId,
    onOpenChange: _onOpenChange,
    maxHeight: _maxHeight,
    formatValue: _formatValue,
    formatTokens: _formatTokens,
    formatDuration: _formatDuration,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const CostTreeItemBody = ({
  row,
  open,
  view,
}: {
  row: WaterfallRow;
  open: boolean;
  view: CostTreeState;
}) => (
  <>
    <ChartRow
      row={row}
      mode={view.mode}
      model={view.model}
      formatValue={view.formatValue}
      formatTokens={view.formatTokens}
      formatDuration={view.formatDuration}
      labels={view.labels}
      fold={() => view.fold(row)}
    />
    <span className="sr-only">
      {view.labels.rowSummary(
        resolveKindLabel(row.step.kind, view.labels),
        resolveRunStatusLabel(row.step.status, view.labels),
        view.formatValue(row.cost),
        view.formatTokens(row.input + row.output),
      )}
    </span>
    {open && (
      <div data-slot="cost-waterfall-details" className="cursor-auto">
        <CostDetails step={row.step} labels={view.labels} />
      </div>
    )}
  </>
);

function CostTreeItem({
  row,
  index,
  view,
}: {
  row: WaterfallRow;
  index: number;
  view: CostTreeState;
}) {
  const { step, depth, descendants, folded } = row;
  const open = step.id === view.openId;
  return (
    <div
      data-slot="cost-waterfall-row"
      data-step={step.id}
      role="treeitem"
      aria-level={depth}
      aria-expanded={descendants ? !folded : undefined}
      tabIndex={view.activeId === step.id ? 0 : -1}
      onFocus={() => view.setActive(step.id)}
      onKeyDown={(event) => navigate(event, row, index, view)}
      onClick={(event) => {
        if ((event.target as Element).closest('[data-slot="cost-waterfall-details"]')) return;
        event.currentTarget.focus({ preventScroll: true });
        view.show(open ? null : step);
      }}
      className={cn(
        waterfallFocus,
        "cursor-pointer transition-colors duration-(--ui-duration-fast) hover:bg-foreground/[0.035] animate-[matt-cost-row_var(--ui-duration-normal)_ease-out] motion-reduce:animate-none",
        open && "bg-foreground/[0.035]",
      )}
    >
      <CostTreeItemBody row={row} open={open} view={view} />
    </div>
  );
}

const CostTreeGridLines = ({ model }: { model: CostTreeState["model"] }) => (
  <div
    aria-hidden="true"
    className={cn(waterfallGrid, "pointer-events-none absolute inset-0 -z-10 @max-[520px]:block")}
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
);

function CostTree({
  treeLabel,
  maxHeight,
  view,
}: {
  treeLabel: string;
  maxHeight?: number;
  view: CostTreeState;
}) {
  const { model, mode, formatValue, formatTokens, formatDuration, labels, tree } = view;
  return (
    <div className="relative isolate">
      <CostTreeGridLines model={model} />
      <CostAxis
        mode={mode}
        model={model}
        formatValue={formatValue}
        formatTokens={formatTokens}
        formatDuration={formatDuration}
        labels={labels}
      />
      <div
        ref={tree}
        data-slot="cost-waterfall-tree"
        role="tree"
        aria-label={treeLabel}
        style={{ maxHeight }}
        className="overflow-auto"
      >
        {model.rows.map((row, index) => (
          <CostTreeItem key={row.step.id} row={row} index={index} view={view} />
        ))}
      </div>
    </div>
  );
}

function useCostWaterfallView<TSource>(props: CostWaterfallProps<TSource>) {
  const data = useAdaptedData(props);
  const dataStatus: DataStatus = resolveDataStatus(props.status, !data || data.steps.length === 0);
  const view = useCostTree({
    steps: data?.steps ?? [],
    runStatus: props.runStatus ?? data?.runStatus,
    mode: props.mode,
    defaultMode: props.defaultMode,
    onModeChange: props.onModeChange,
    collapsed: props.collapsed,
    defaultCollapsed: props.defaultCollapsed,
    onCollapsedChange: props.onCollapsedChange,
    openId: props.openId,
    defaultOpenId: props.defaultOpenId,
    onOpenChange: props.onOpenChange,
    formatValue: props.formatValue,
    formatTokens: props.formatTokens,
    formatDuration: props.formatDuration,
    labels: props.labels,
  });
  const titleNode = props.title ?? view.labels.title;
  const treeLabel = typeof titleNode === "string" ? titleNode : view.labels.title;
  return { data, dataStatus, view, titleNode, treeLabel };
}

export function CostWaterfall<TSource = CostWaterfallData>(props: CostWaterfallProps<TSource>) {
  const { data, dataStatus, view, titleNode, treeLabel } = useCostWaterfallView(props);

  return (
    <div
      {...nativeDivProps(props)}
      data-slot="cost-waterfall"
      data-status={dataStatus}
      aria-busy={dataStatus === "loading" || undefined}
      className={cn(waterfallShell, props.className)}
    >
      <style>{waterfallMotion}</style>
      <CostHead
        view={view}
        title={titleNode}
        task={props.task ?? data?.task}
        settled={dataStatus === "success"}
      />
      <DataState
        status={dataStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={view.labels}
        skeletonRows={4}
        className="px-4 py-6"
      >
        <CostTotals view={view} />
        <CostTree view={view} treeLabel={treeLabel} maxHeight={props.maxHeight} />
      </DataState>
    </div>
  );
}
