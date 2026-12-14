import { cn } from "@matt-ui/utils";
import { Check, Code2, ChevronUp, ChevronDown, Minus, X } from "lucide-react";
import type { LoopRule } from "./decision-loop.types.js";
import type { Outcome } from "./decision-loop.model.js";
import { loopPanel, loopButton } from "./decision-loop.variants.js";
interface GuardProps {
  threshold: number;
  change: (delta: number) => void;
  rules: readonly LoopRule[];
  result: Outcome;
}
export function LoopGuards({ threshold, change, rules, result }: GuardProps) {
  const checks = [
    { id: "score", code: "score ≥", why: "Below the threshold, ask a person." },
    ...rules,
  ];
  return (
    <section className={loopPanel}>
      <div className="absolute bottom-full left-1/2 hidden h-7 w-px bg-trail/40 @min-[760px]/loop:block" />
      <div className="flex items-center gap-2 px-1 py-1.5">
        <Code2 size={15} aria-hidden />
        <div>
          <b className="block font-medium">Rules</b>
          <span className="text-muted-foreground">Code, before anything happens</span>
        </div>
      </div>
      {checks.map((rule, i) => {
        const value = result.results[i];

        return (
          <div key={rule.id} title={rule.why} className="bg-muted/40 px-2 py-0.5">
            <div className="flex min-h-7 items-center gap-1.5">
              <span
                className={cn(
                  "rounded-sm px-1 font-mono text-[10px]",
                  i === 0 ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning",
                )}
              >
                {i === 0 ? "IF" : "AND"}
              </span>
              <RuleResult value={value} />
              <code className="truncate" title={rule.code}>
                {rule.code}
              </code>
              {i === 0 && <Threshold threshold={threshold} change={change} />}
            </div>
          </div>
        );
      })}
      <div className="flex flex-wrap gap-2 rounded-b-md bg-muted/40 p-2 text-[11px]">
        <span className="text-success">THEN</span> Act alone{" "}
        <span className="text-muted-foreground">ELSE</span> Ask a person
      </div>
    </section>
  );
}

function RuleResult({ value }: { value: boolean | null | undefined }) {
  const Icon = value === null ? Minus : value ? Check : X;
  return (
    <>
      {" "}
      <Icon
        aria-hidden
        size={14}
        className={cn(
          "order-last ml-auto shrink-0",
          value === null ? "text-muted-foreground" : value ? "text-success" : "text-destructive",
        )}
      />
      <span className="sr-only">
        {value === null ? "Not checked" : value ? "Passed" : "Failed"}
      </span>
    </>
  );
}
function Threshold({ threshold, change }: Pick<GuardProps, "threshold" | "change">) {
  return (
    <div className="ml-auto flex shrink-0 items-center rounded-md bg-muted tabular-nums">
      <button
        type="button"
        className={loopButton}
        aria-label="Lower"
        aria-disabled={threshold <= 0.5}
        onClick={() => change(-0.05)}
      >
        <ChevronDown size={12} />
      </button>
      {threshold.toFixed(2)}
      <button
        type="button"
        className={loopButton}
        aria-label="Raise"
        aria-disabled={threshold >= 0.95}
        onClick={() => change(0.05)}
      >
        <ChevronUp size={12} />
      </button>
    </div>
  );
}
