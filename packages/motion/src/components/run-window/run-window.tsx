"use client";

import { cn } from "@matt-ui/utils";
import { ArrowRight, Calendar } from "lucide-react";
import { useRef, useSyncExternalStore } from "react";
import { WindowBlock } from "./run-window.block.js";
import {
  buildRulerTicks,
  clampWindow,
  formatMinutes,
  formatSpan,
  resolvePhase,
  type WindowPhase,
} from "./run-window.model.js";
import type { RunWindowProps } from "./run-window.types.js";
import {
  rwActionBtn,
  rwBody,
  rwFrame,
  rwHeader,
  rwIconBadge,
  rwRoot,
} from "./run-window.variants.js";

function subscribeMotion(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", listener);
  return () => mq.removeEventListener("change", listener);
}

function getMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function useReducedMotionPref() {
  return useSyncExternalStore(subscribeMotion, getMotionSnapshot, () => false);
}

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

function RulerLabels({
  range,
  start,
  end,
  startPct,
  endPct,
}: {
  range: readonly [number, number];
  start: number;
  end: number;
  startPct: number;
  endPct: number;
}) {
  const merged = endPct - startPct < 18;
  return (
    <div aria-hidden="true" className="relative h-6 text-[11px] leading-4 tabular-nums">
      {startPct >= 14 && (
        <span className="absolute left-0 flex flex-col items-start gap-0.5 text-muted-foreground">
          <span>{formatMinutes(range[0])}</span>
          <span className="ml-0.5 h-1.5 w-px bg-border" />
        </span>
      )}
      {endPct <= 86 && (
        <span className="absolute right-0 flex flex-col items-end gap-0.5 text-muted-foreground">
          <span>{formatMinutes(range[1])}</span>
          <span className="mr-0.5 h-1.5 w-px bg-border" />
        </span>
      )}
      {merged ? (
        <ActiveWindowTick
          label={`${formatMinutes(start)}–${formatMinutes(end)}`}
          leftPct={Math.min(84, Math.max(16, (startPct + endPct) / 2))}
        />
      ) : (
        <>
          <ActiveWindowTick label={formatMinutes(start)} leftPct={Math.max(5, startPct)} />
          <ActiveWindowTick label={formatMinutes(end)} leftPct={Math.min(95, endPct)} />
        </>
      )}
    </div>
  );
}

function WindowFooter({
  label,
  start,
  end,
  now,
  phase,
}: {
  label: string;
  start: number;
  end: number;
  now: number;
  phase: WindowPhase;
}) {
  const rightText =
    phase === "upcoming"
      ? `距开始 ${formatSpan(start - now)}`
      : phase === "active"
        ? `运行中 · 剩余 ${formatSpan(end - now)}`
        : "已完成";
  return (
    <div className="flex items-center justify-between gap-2 text-xs leading-4">
      <span className="truncate">
        <span className="font-medium text-card-foreground">{label}</span>
        <span className="text-muted-foreground"> · {formatSpan(end - start)}</span>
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

function stripWindowProps(raw: RunWindowProps) {
  const {
    range: _r,
    start: _s,
    end: _e,
    now: _n,
    onChange: _oc,
    step: _st,
    agent: _a,
    label: _l,
    title: _t,
    icon: _i,
    actionLabel: _al,
    onAction: _oa,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function RulerTicks({ range, span }: { range: readonly [number, number]; span: number }) {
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

function NowMarker({ nowPct, phase }: { nowPct: number; phase: WindowPhase }) {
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

interface WindowRulerProps {
  raw: RunWindowProps;
  start: number;
  end: number;
  step: number;
  phase: WindowPhase;
  reduced: boolean;
}

function WindowRuler({ raw, start, end, step, phase, reduced }: WindowRulerProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const span = Math.max(1, raw.range[1] - raw.range[0]);
  const startPct = ((start - raw.range[0]) / span) * 100;
  const endPct = ((end - raw.range[0]) / span) * 100;
  const nowPct = ((raw.now - raw.range[0]) / span) * 100;

  return (
    <div className={rwBody}>
      <RulerLabels range={raw.range} start={start} end={end} startPct={startPct} endPct={endPct} />
      <div
        ref={trackRef}
        className="relative h-[42px] overflow-hidden rounded-lg bg-muted/55 dark:bg-background/60"
      >
        <RulerTicks range={raw.range} span={span} />
        <WindowBlock
          trackRef={trackRef}
          range={raw.range}
          start={start}
          end={end}
          now={raw.now}
          step={step}
          phase={phase}
          agent={raw.agent}
          reduced={reduced}
          onChange={raw.onChange}
        />
        <NowMarker nowPct={nowPct} phase={phase} />
      </div>
      <WindowFooter
        label={raw.label ?? "任务窗口"}
        start={start}
        end={end}
        now={raw.now}
        phase={phase}
      />
    </div>
  );
}

export function RunWindow(raw: RunWindowProps) {
  const reduced = useReducedMotionPref();
  const step = raw.step ?? 5;
  const [start, end] = clampWindow(raw.range, raw.start, raw.end, step);
  const phase = resolvePhase(raw.now, start, end);

  return (
    <div
      {...stripWindowProps(raw)}
      data-slot="run-window"
      data-surface={raw.surface ?? "clean"}
      className={cn(rwRoot, raw.className)}
    >
      <div className={rwFrame}>
        <div className={rwHeader}>
          <div className="flex min-w-0 items-center gap-2.5">
            <span aria-hidden="true" className={rwIconBadge}>
              {raw.icon ?? <Calendar size={13} />}
            </span>
            <span className="truncate text-[0.875rem] leading-5 font-semibold text-card-foreground">
              {raw.title ?? "运行窗口"}
            </span>
          </div>
          {raw.onAction && (
            <button type="button" onClick={raw.onAction} className={rwActionBtn}>
              <span>{raw.actionLabel ?? "查看"}</span>
              <ArrowRight size={12} aria-hidden="true" />
            </button>
          )}
        </div>
        <WindowRuler
          raw={raw}
          start={start}
          end={end}
          step={step}
          phase={phase}
          reduced={reduced}
        />
      </div>
    </div>
  );
}
