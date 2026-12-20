import { cn } from "@matt-ui/utils";
import {
  Bot,
  BrainCircuit,
  ChevronDown,
  ChevronRight,
  LoaderCircle,
  TriangleAlert,
  Wrench,
} from "lucide-react";
import type { costModel, WaterfallRow } from "./cost-waterfall.model.js";
import type { CostTreeFormatters } from "./cost-waterfall.state.js";
import type { CostMode } from "./cost-waterfall.types.js";
import {
  barStyles,
  waterfallGrid,
  waterfallLabel,
  waterfallRule,
} from "./cost-waterfall.variants.js";

interface ScaleProps extends CostTreeFormatters {
  mode: CostMode;
  model: ReturnType<typeof costModel>;
}

export function CostAxis({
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

export function ChartRow(props: ChartRowProps) {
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
