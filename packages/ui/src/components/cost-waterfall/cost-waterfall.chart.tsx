import {
  ChevronRight,
  ChevronDown,
  Bot,
  BrainCircuit,
  Wrench,
  LoaderCircle,
  TriangleAlert,
} from "lucide-react";
import { cn } from "@matt-ui/utils";
import type { CostMode } from "./cost-waterfall.types.js";
import {
  barStyles,
  waterfallGrid,
  waterfallRule,
  waterfallLabel,
} from "./cost-waterfall.variants.js";
import {
  dollars,
  elapsedTime,
  tokenCount,
  type WaterfallRow,
  type costModel,
} from "./cost-waterfall.model.js";

interface ScaleProps {
  mode: CostMode;
  formatCost: (value: number) => string;
  model: ReturnType<typeof costModel>;
}
export function CostAxis({ mode, formatCost, model: { min, span, ticks } }: ScaleProps) {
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
export function ChartRow(props: ChartRowProps) {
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
