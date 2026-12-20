import { cn } from "@matt-ui/utils";
import type { ReactNode } from "react";
import { buildRulerTicks, type WindowPhase, type WindowView } from "./run-window.model.js";

function ActiveWindowTick({ leftPct, label }: { leftPct: number; label: string }) {
  return (
    <span
      style={{ left: `${leftPct}%` }}
      className="absolute flex -translate-x-1/2 flex-col items-center gap-0.5 font-semibold text-card-foreground"
    >
      <span>{label}</span>
      <span className="h-1.5 w-px bg-foreground/60" />
    </span>
  );
}

export interface RulerLabelsProps {
  range: readonly [number, number];
  start: number;
  end: number;
  startPct: number;
  endPct: number;
  view: WindowView;
}

export function RulerLabels({ range, start, end, startPct, endPct, view }: RulerLabelsProps) {
  const fmt = view.formatTime;
  const merged = endPct - startPct < 18;
  return (
    <div aria-hidden="true" className="relative h-6 text-[11px] leading-4 tabular-nums">
      {startPct >= 14 && (
        <span className="absolute left-0 flex flex-col items-start gap-0.5 text-muted-foreground">
          <span>{fmt(range[0])}</span>
          <span className="ml-0.5 h-1.5 w-px bg-border" />
        </span>
      )}
      {endPct <= 86 && (
        <span className="absolute right-0 flex flex-col items-end gap-0.5 text-muted-foreground">
          <span>{fmt(range[1])}</span>
          <span className="mr-0.5 h-1.5 w-px bg-border" />
        </span>
      )}
      {merged ? (
        <ActiveWindowTick
          label={`${fmt(start)}–${fmt(end)}`}
          leftPct={Math.min(84, Math.max(16, (startPct + endPct) / 2))}
        />
      ) : (
        <>
          <ActiveWindowTick label={fmt(start)} leftPct={Math.max(5, startPct)} />
          <ActiveWindowTick label={fmt(end)} leftPct={Math.min(95, endPct)} />
        </>
      )}
    </div>
  );
}

export interface WindowFooterProps {
  label: ReactNode;
  start: number;
  end: number;
  now: number;
  phase: WindowPhase;
  view: WindowView;
}

export function WindowFooter({ label, start, end, now, phase, view }: WindowFooterProps) {
  const { labels, formatSpan: renderSpan } = view;
  const rightText =
    phase === "upcoming"
      ? labels.startsIn(renderSpan(start - now))
      : phase === "active"
        ? labels.remaining(renderSpan(end - now))
        : labels.done;
  return (
    <div
      data-slot="run-window-footer"
      className="flex items-center justify-between gap-2 text-xs leading-4"
    >
      <span className="truncate">
        <span className="font-medium text-card-foreground">{label}</span>
        <span className="text-muted-foreground"> · {renderSpan(end - start)}</span>
      </span>
      <span
        className={cn(
          "shrink-0 tabular-nums",
          phase === "active" ? "font-medium text-commit-release" : "text-muted-foreground",
        )}
      >
        {rightText}
      </span>
    </div>
  );
}

export function RulerTicks({ range, span }: { range: readonly [number, number]; span: number }) {
  const ticks = buildRulerTicks(range);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {ticks.map((t) => (
        <span
          key={t}
          style={{ left: `${((t - range[0]) / span) * 100}%` }}
          className="absolute top-3 bottom-3 w-px bg-border"
        />
      ))}
    </div>
  );
}

export function NowMarker({ nowPct, phase }: { nowPct: number; phase: WindowPhase }) {
  if (nowPct < 0 || nowPct > 100) return null;
  if (phase !== "active") {
    return (
      <span
        aria-hidden="true"
        style={{ left: `${nowPct}%` }}
        className="pointer-events-none absolute inset-y-0 z-[2] w-[1.5px] bg-foreground"
      />
    );
  }
  return (
    <>
      <span
        aria-hidden="true"
        style={{ left: `${nowPct}%` }}
        className="pointer-events-none absolute top-0 z-[5] h-1.5 w-[2px] -translate-x-1/2 rounded-b-full bg-foreground"
      />
      <span
        aria-hidden="true"
        style={{ left: `${nowPct}%` }}
        className="pointer-events-none absolute bottom-0 z-[5] h-1.5 w-[2px] -translate-x-1/2 rounded-t-full bg-foreground"
      />
    </>
  );
}
