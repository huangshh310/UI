"use client";

/**
 * AiTestResults 顶栏汇总、通过比例条与状态微标。
 */
import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, X } from "lucide-react";
import type { AiTestRunSummary } from "./ai-test-results.types.js";
import { TEST_RESULTS_FOCUS_RING } from "./ai-test-results.variants.js";

export function ResultStatusCircle({ failed, lg = false }: { failed: boolean; lg?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full",
        lg ? "size-4.5" : "size-4",
        failed
          ? "bg-destructive/12 text-destructive"
          : "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/18 dark:text-emerald-400",
      )}
    >
      {failed ? (
        <X className={cn("stroke-[2.5]", lg ? "size-3" : "size-2.5")} />
      ) : (
        <Check className={cn("stroke-[2.5]", lg ? "size-3" : "size-2.5")} />
      )}
    </span>
  );
}

function RatioBar({ summary }: { summary: AiTestRunSummary }) {
  const total = Math.max(1, summary.passed + summary.failed + summary.skipped);
  return (
    <div
      aria-hidden="true"
      className="flex h-1 w-full overflow-hidden rounded-full bg-muted dark:bg-white/[0.08]"
    >
      <span style={{ width: `${(summary.passed / total) * 100}%` }} className="bg-emerald-500/85" />
      <span style={{ width: `${(summary.failed / total) * 100}%` }} className="bg-rose-500/90" />
      <span
        style={{ width: `${(summary.skipped / total) * 100}%` }}
        className="bg-muted-foreground/35"
      />
    </div>
  );
}

export function ResultsHeader({
  summary,
  summaryLine,
  open,
  cardMode,
  onToggle,
}: {
  summary: AiTestRunSummary;
  summaryLine: string;
  open: boolean;
  cardMode: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2.5",
        cardMode && open && "border-b border-solid border-border/75 dark:border-white/10",
        cardMode ? "bg-muted/25 px-4 py-3 dark:bg-white/[0.02]" : "pb-3",
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={cn(
          "flex w-full cursor-pointer items-center justify-between gap-3 rounded-md border-0 bg-transparent p-0 text-left",
          TEST_RESULTS_FOCUS_RING,
        )}
      >
        <div className="flex items-center gap-2 text-xs">
          <ResultStatusCircle failed={summary.failed > 0} lg />
          <span className="font-medium text-foreground">{summaryLine}</span>
        </div>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-4 text-muted-foreground transition-transform duration-(--ui-duration-normal)",
            open && "rotate-180",
          )}
        />
      </button>
      <RatioBar summary={summary} />
    </div>
  );
}
