import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import type { KeyboardEvent, PointerEvent } from "react";
import {
  clampWindow,
  markSeed,
  shiftWindow,
  type WindowPhase,
  type WindowView,
} from "./run-window.model.js";
import type { RunWindowAgent } from "./run-window.types.js";

function WindowPixelMark({
  agentId,
  busy,
  reduced,
}: {
  agentId: string;
  busy: boolean;
  reduced: boolean;
}) {
  const seed = markSeed(agentId);
  const animate = busy && !reduced;
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-3.5 shrink-0 items-center justify-center text-white"
    >
      <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor">
        {Array.from({ length: 9 }, (_, i) => {
          if (((seed >>> i) & 1) === 0 && i !== 4) return null;
          const r = Math.floor(i / 3);
          const c = i % 3;
          return (
            <motion.rect
              key={i}
              x={c * 4.5}
              y={r * 4.5}
              width="3"
              height="3"
              rx="0.6"
              initial={false}
              animate={animate ? { opacity: [0.45, 1, 0.45] } : { opacity: 1 }}
              transition={
                animate
                  ? { duration: 1.0, repeat: Infinity, delay: (r + c) * 0.12 }
                  : { duration: 0.15 }
              }
            />
          );
        })}
      </svg>
    </span>
  );
}

export interface WindowBlockProps {
  trackRef: React.RefObject<HTMLDivElement | null>;
  range: readonly [number, number];
  start: number;
  end: number;
  now: number;
  step: number;
  phase: WindowPhase;
  agent: RunWindowAgent;
  reduced: boolean;
  view: WindowView;
  invalid: boolean;
  /** 未提供时窗口不可调整（禁用或只读） */
  onChange?: (start: number, end: number) => void;
}

function startPointerDrag(
  e: PointerEvent<HTMLButtonElement>,
  mode: "move" | "start" | "end",
  props: WindowBlockProps,
) {
  const track = props.trackRef.current;
  if (!props.onChange || !track) return;
  e.preventDefault();
  e.stopPropagation();
  const rect = track.getBoundingClientRect();
  const span = Math.max(1, props.range[1] - props.range[0]);
  const originX = e.clientX;
  const origStart = props.start;
  const origEnd = props.end;

  const onMove = (ev: globalThis.PointerEvent) => {
    const delta = ((ev.clientX - originX) / Math.max(1, rect.width)) * span;
    const [ns, ne] =
      mode === "move"
        ? shiftWindow(props.range, origStart, origEnd, delta, props.step)
        : mode === "start"
          ? clampWindow(props.range, origStart + delta, origEnd, props.step)
          : clampWindow(props.range, origStart, origEnd + delta, props.step);
    props.onChange?.(ns, ne);
  };
  const onUp = () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
  };
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
}

function handleBlockKey(
  e: KeyboardEvent<HTMLButtonElement>,
  mode: "move" | "start" | "end",
  props: WindowBlockProps,
) {
  if (!props.onChange || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
  e.preventDefault();
  const delta = (e.key === "ArrowRight" ? 1 : -1) * (e.shiftKey ? 30 : props.step);
  const [ns, ne] =
    mode === "move"
      ? shiftWindow(props.range, props.start, props.end, delta, props.step)
      : mode === "start"
        ? clampWindow(props.range, props.start + delta, props.end, props.step)
        : clampWindow(props.range, props.start, props.end + delta, props.step);
  props.onChange(ns, ne);
}

function ResizeGrip({
  edge,
  time,
  props,
}: {
  edge: "start" | "end";
  time: number;
  props: WindowBlockProps;
}) {
  const { labels, formatTime } = props.view;
  const label =
    edge === "start" ? labels.adjustStart(formatTime(time)) : labels.adjustEnd(formatTime(time));
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(e) => startPointerDrag(e, edge, props)}
      onKeyDown={(e) => handleBlockKey(e, edge, props)}
      className="m-0 relative z-[4] inline-flex h-full w-3 shrink-0 cursor-ew-resize appearance-none items-center justify-center border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-white"
    >
      <span aria-hidden="true" className="h-3.5 w-[2px] rounded-full bg-white/80" />
    </button>
  );
}

function BlockOverlays({
  phase,
  elapsedPct,
  reduced,
}: {
  phase: WindowPhase;
  elapsedPct: number;
  reduced: boolean;
}) {
  if (phase !== "active") return null;
  return (
    <>
      {elapsedPct < 100 && (
        <span
          aria-hidden="true"
          style={{ width: `${100 - elapsedPct}%` }}
          className="pointer-events-none absolute inset-y-0 right-0 bg-card/55"
        />
      )}
      {!reduced && (
        <motion.span
          aria-hidden="true"
          initial={{ x: "-100%" }}
          animate={{ x: "200%" }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />
      )}
    </>
  );
}

export function WindowBlock(props: WindowBlockProps) {
  const { range, start, end, now, phase, agent, reduced, view } = props;
  const span = Math.max(1, range[1] - range[0]);
  const leftPct = ((start - range[0]) / span) * 100;
  const widthPct = ((end - start) / span) * 100;
  const elapsedPct = Math.max(0, Math.min(100, ((now - start) / Math.max(1, end - start)) * 100));
  const interactive = Boolean(props.onChange);

  return (
    <div
      data-slot="run-window-block"
      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
      className={cn(
        "absolute top-1 flex h-[34px] items-center rounded-[9px] transition-[left,width] duration-(--ui-duration-fast) motion-reduce:transition-none",
        phase === "done" && "opacity-75",
      )}
    >
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(90deg, var(--ui-commit-release), var(--ui-destructive))",
          boxShadow: "0 4px 12px -2px color-mix(in oklab, var(--ui-destructive) 32%, transparent)",
        }}
        className="pointer-events-none absolute inset-0 z-[1] overflow-hidden rounded-[9px]"
      >
        <BlockOverlays phase={phase} elapsedPct={elapsedPct} reduced={reduced} />
      </div>
      {interactive && <ResizeGrip edge="start" time={start} props={props} />}
      <button
        type="button"
        disabled={!interactive}
        data-invalid={props.invalid || undefined}
        onPointerDown={(e) => startPointerDrag(e, "move", props)}
        onKeyDown={(e) => handleBlockKey(e, "move", props)}
        className={cn(
          "m-0 relative z-[4] flex h-full min-w-0 flex-1 appearance-none items-center gap-1.5 border-0 bg-transparent px-2 text-start font-sans text-xs font-semibold text-white focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-white",
          interactive ? "cursor-grab active:cursor-grabbing" : "cursor-default",
        )}
      >
        <WindowPixelMark agentId={agent.id} busy={phase === "active"} reduced={reduced} />
        <span className="hidden truncate @min-[24rem]/rw:inline">{agent.name}</span>
        <span className="sr-only">
          {view.labels.windowRange(view.formatTime(start), view.formatTime(end))}
        </span>
      </button>
      {interactive && <ResizeGrip edge="end" time={end} props={props} />}
    </div>
  );
}
