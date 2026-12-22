import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { useId, type ReactNode } from "react";
import type { ApprovalGatesLabels } from "./approval-gates.types.js";
import { gatePanel, gatePill } from "./approval-gates.variants.js";

export function GateMark({ seed }: { seed: string }) {
  const mask = Array.from(seed).reduce((n, c) => (n * 33 + c.charCodeAt(0)) & 511, 0) | 341;
  const hue = Array.from(seed).reduce((n, c) => n + c.charCodeAt(0), 0) % 6;
  const colors = [
    "bg-info",
    "bg-success",
    "bg-warning",
    "bg-destructive",
    "bg-primary",
    "bg-muted-foreground",
  ];
  return (
    <span
      aria-hidden
      className="grid size-[18px] shrink-0 place-items-center rounded-[5px] bg-muted"
    >
      <span className={cn("grid grid-cols-3 gap-px", colors[hue])}>
        {Array.from({ length: 9 }, (_, i) => (
          <i
            key={i}
            className="size-[3px] rounded-[.5px]"
            style={{ opacity: mask & (1 << i) ? 1 : 0.22, backgroundColor: "currentColor" }}
          />
        ))}
      </span>
    </span>
  );
}

function Stats({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="min-w-0">
      <div className="text-[10.5px] leading-4 font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </div>
      <div
        className={cn(
          "truncate text-[13px] leading-[19px]",
          muted ? "text-muted-foreground" : "font-medium",
        )}
        title={value}
      >
        {value}
      </div>
    </div>
  );
}

function SummaryStatsRow(p: {
  waiting: number;
  decided: number;
  total: number;
  run: string;
  live: boolean;
  labels: ApprovalGatesLabels;
  formatValue: (value: number) => string;
}) {
  return (
    <div className="mt-2.5 grid grid-cols-[1fr_1fr_2.5fr] gap-3">
      <Stats label={p.labels.statWaiting} value={p.formatValue(p.waiting)} />
      <Stats
        label={p.labels.statDecided}
        value={`${p.formatValue(p.decided)}/${p.formatValue(p.total)}`}
      />
      <Stats label={p.labels.statRun} value={p.run} muted={!p.live && !p.waiting} />
    </div>
  );
}

export interface GateSummaryProps {
  title: ReactNode;
  ariaTitle: string;
  task?: string;
  waiting: number;
  decided: number;
  total: number;
  run: string;
  live: boolean;
  showStats: boolean;
  labels: ApprovalGatesLabels;
  formatValue: (value: number) => string;
}

export function GateSummary(p: GateSummaryProps) {
  const instance = useId();
  return (
    <section
      data-slot="gate-summary"
      className={cn(gatePanel, "px-4 pt-3 pb-3.5")}
      aria-label={`${p.ariaTitle} ${instance}`}
    >
      <div className="flex items-center gap-2">
        <span
          aria-hidden
          className="grid size-[18px] place-items-center rounded-[5px] bg-muted-foreground/15 text-muted-foreground"
        >
          <Lock size={11} />
        </span>
        <h2 className="m-0 shrink-0 text-[13px] leading-5 font-semibold">{p.title}</h2>
        {p.task && (
          <span
            className="min-w-0 flex-1 truncate text-[12.5px] text-muted-foreground"
            title={p.task}
          >
            {p.task}
          </span>
        )}
        {p.showStats && (
          <span data-slot="gate-pill" className={gatePill}>
            <span aria-hidden className="size-1.5 rounded-full bg-current" />
            {p.waiting || p.live ? p.labels.pillWaiting : p.labels.pillEnded}
          </span>
        )}
      </div>
      {p.showStats && (
        <SummaryStatsRow
          waiting={p.waiting}
          decided={p.decided}
          total={p.total}
          run={p.run}
          live={p.live}
          labels={p.labels}
          formatValue={p.formatValue}
        />
      )}
    </section>
  );
}

export function GateHolds({
  holds,
  labels,
  formatValue,
}: {
  holds?: readonly string[];
  labels: ApprovalGatesLabels;
  formatValue: (value: number) => string;
}) {
  if (!holds?.length) return null;
  return (
    <div
      data-slot="gate-holds"
      className="flex min-w-0 items-center gap-1.5 px-1 text-[12px] text-warning"
    >
      <Lock aria-hidden size={12} />
      <span className="min-w-0 wrap-anywhere">
        {holds.length === 1
          ? labels.holdsSingle(holds[0]!)
          : labels.holdsMultiple(formatValue(holds.length), holds)}
      </span>
    </div>
  );
}

export function GatePager({
  index,
  count,
  labels,
  formatValue,
  onMove,
}: {
  index: number;
  count: number;
  labels: ApprovalGatesLabels;
  formatValue: (value: number) => string;
  onMove: (delta: number) => void;
}) {
  if (count < 2) return null;
  const button =
    "grid size-6 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-muted-foreground outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-40";
  return (
    <div
      data-slot="gate-pager"
      className="flex shrink-0 items-center gap-0.5 text-[12px] text-muted-foreground"
    >
      <button
        type="button"
        aria-label={labels.prevRequest}
        onClick={() => onMove(-1)}
        disabled={index === 0}
        className={button}
      >
        <ChevronLeft size={13} />
      </button>
      <span className="tabular-nums">
        {formatValue(index + 1)} / {formatValue(count)}
      </span>
      <button
        type="button"
        aria-label={labels.nextRequest}
        onClick={() => onMove(1)}
        disabled={index === count - 1}
        className={button}
      >
        <ChevronRight size={13} />
      </button>
    </div>
  );
}
