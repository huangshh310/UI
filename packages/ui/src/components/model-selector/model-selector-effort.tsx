"use client";

/**
 * ModelSelector 连续弹簧推理深度滑块：
 * 支持跟手连续拖拽、单帧同步驱动 Canvas 蓝→星尘紫渐变与高光滑块、松手磁吸回弹及完整键盘无障碍。
 */
import { cn } from "@matt-ui/utils";
import { HelpCircle } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  computeEffortMeta,
  startEffortVisualLoop,
  type EffortSpringState,
} from "./model-selector-effort-canvas.js";
import type {
  EffortLevelOption,
  ModelSelectorLabels,
  ReasoningEffort,
} from "./model-selector.types.js";
import { MODEL_SELECTOR_FOCUS_RING } from "./model-selector.variants.js";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

interface SpringVisualArgs {
  trackRef: React.RefObject<HTMLDivElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  thumbRef: React.RefObject<HTMLSpanElement | null>;
  stops: number;
  targetRatio: number;
  targetViolet: number;
  dragging: boolean;
}

const useSpringEffortVisual = ({
  trackRef,
  canvasRef,
  thumbRef,
  stops,
  targetRatio,
  targetViolet,
  dragging,
}: SpringVisualArgs) => {
  const springRef = useRef<EffortSpringState>({
    current: targetRatio,
    velocity: 0,
    violet: targetViolet,
    targetRatio,
    targetViolet,
    dragging,
  });

  useEffect(() => {
    const s = springRef.current;
    s.targetRatio = targetRatio;
    s.targetViolet = targetViolet;
    s.dragging = dragging;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const track = trackRef.current;
    if (!canvas || !ctx || !track) return;
    return startEffortVisualLoop(track, canvas, ctx, thumbRef, springRef, stops);
  }, [trackRef, canvasRef, thumbRef, stops, targetRatio, targetViolet, dragging]);
};

const EffortHelpBadge = ({ helpText, helpAria }: { helpText: string; helpAria: string }) => {
  const [shown, setShown] = useState(false);

  return (
    <div className="relative ms-auto flex items-center">
      <button
        type="button"
        aria-label={helpAria}
        aria-expanded={shown}
        onClick={() => setShown((prev) => !prev)}
        onMouseEnter={() => setShown(true)}
        onMouseLeave={() => setShown(false)}
        onFocus={() => setShown(true)}
        onBlur={() => setShown(false)}
        className={cn(
          `inline-flex size-5 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-muted-foreground transition-colors hover:bg-secondary/80 hover:text-foreground ${MODEL_SELECTOR_FOCUS_RING}`,
        )}
      >
        <HelpCircle aria-hidden="true" className="size-3.5" />
      </button>
      {shown && (
        <div
          role="tooltip"
          className="pointer-events-none absolute right-0 bottom-7 z-(--ui-z-tooltip) w-52 rounded-lg border border-solid border-border bg-popover px-2.5 py-2 text-[11px] leading-relaxed text-popover-foreground shadow-lg dark:border-white/12"
        >
          {helpText}
        </div>
      )}
    </div>
  );
};

const EffortHeader = ({
  label,
  isViolet,
  disabled,
  helpText,
  labels,
}: {
  label: string;
  isViolet: boolean;
  disabled: boolean;
  helpText: string;
  labels: ModelSelectorLabels;
}) => (
  <>
    <div className="flex items-center gap-1.5 text-xs">
      <span className="text-muted-foreground">{labels.effortTitle}</span>
      <span
        className={cn(
          "font-medium transition-colors duration-(--ui-duration-normal)",
          isViolet && !disabled ? "text-violet-600 dark:text-violet-400" : "text-foreground",
        )}
      >
        {disabled ? labels.effortFixed : label}
      </span>
      <EffortHelpBadge helpText={helpText} helpAria={labels.effortHelpAria} />
    </div>
    <div className="-mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
      <span>{labels.effortFaster}</span>
      <span>{labels.effortStronger}</span>
    </div>
  </>
);

interface EffortTrackProps {
  levels: EffortLevelOption[];
  activeIdx: number;
  label: string;
  effortTitle: string;
  ratio: number;
  isViolet: boolean;
  disabled: boolean;
  onChange: (next: ReasoningEffort) => void;
}

const useEffortPointerDrag = (p: EffortTrackProps) => {
  const [dragRatio, setDragRatio] = useState<number | null>(null);
  const updateFromEvent = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (p.disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nextRatio = clamp01((e.clientX - rect.left - 16) / Math.max(1, rect.width - 32));
    setDragRatio(nextRatio);
    const idx = Math.round(nextRatio * Math.max(0, p.levels.length - 1));
    const nextVal = p.levels[idx]?.value;
    if (nextVal && idx !== p.activeIdx) p.onChange(nextVal);
  };
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (p.disabled) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    e.currentTarget
      .querySelector<HTMLInputElement>("input[type='range']")
      ?.focus({ preventScroll: true });
    updateFromEvent(e);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRatio !== null) updateFromEvent(e);
  };
  const stopDrag = () => setDragRatio(null);
  return { dragRatio, onPointerDown, onPointerMove, stopDrag };
};

const EffortHiddenInput = (
  p: Pick<
    EffortTrackProps,
    "levels" | "activeIdx" | "label" | "effortTitle" | "disabled" | "onChange"
  >,
) => (
  <input
    type="range"
    aria-label={p.effortTitle}
    aria-valuetext={p.label}
    min={0}
    max={Math.max(0, p.levels.length - 1)}
    step={1}
    value={p.activeIdx}
    disabled={p.disabled}
    onChange={(event) => {
      const next = p.levels[Number(event.target.value)]?.value;
      if (next) p.onChange(next);
    }}
    className="pointer-events-none absolute inset-0 m-0 size-full appearance-none opacity-0"
  />
);

const trackCursor = (disabled: boolean, dragging: boolean) =>
  disabled ? "cursor-not-allowed" : dragging ? "cursor-grabbing" : "cursor-grab";

const EffortTrack = (p: EffortTrackProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const { dragRatio, onPointerDown, onPointerMove, stopDrag } = useEffortPointerDrag(p);
  const liveRatio = dragRatio ?? p.ratio;
  const liveViolet = p.disabled ? 0 : p.isViolet ? 1 : clamp01((liveRatio - 0.72) / 0.28);
  const isDragging = dragRatio !== null;
  useSpringEffortVisual({
    trackRef,
    canvasRef,
    thumbRef,
    stops: p.levels.length,
    targetRatio: liveRatio,
    targetViolet: liveViolet,
    dragging: isDragging,
  });

  return (
    <div
      ref={trackRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stopDrag}
      onPointerCancel={stopDrag}
      className={cn(
        "relative h-[30px] w-full touch-none overflow-hidden rounded-full bg-foreground/[0.06] select-none focus-within:ring-1 focus-within:ring-ring focus-within:ring-inset dark:bg-white/[0.09]",
        trackCursor(p.disabled, isDragging),
      )}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      />
      <span
        ref={thumbRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0.5 left-0 w-7 rounded-full border border-solid border-white/80 bg-background shadow-[0_2px_6px_rgba(15,23,42,0.2),inset_0_1px_0_rgba(255,255,255,0.9)] will-change-transform dark:border-white/35 dark:bg-neutral-100",
          liveViolet > 0.5 && "shadow-[0_2px_10px_rgba(139,92,246,0.42)]",
        )}
      />
      <EffortHiddenInput {...p} />
    </div>
  );
};

export interface EffortSliderProps {
  levels: EffortLevelOption[];
  value: ReasoningEffort;
  recommended?: ReasoningEffort;
  helpText: string;
  labels: ModelSelectorLabels;
  disabled?: boolean;
  onChange: (next: ReasoningEffort) => void;
}

export const EffortSliderSection = (p: EffortSliderProps) => {
  const disabled = p.disabled ?? false;
  const m = computeEffortMeta(p.levels, p.value, p.recommended ?? "balanced");

  return (
    <div
      data-slot="model-selector-effort"
      className={cn(
        "flex flex-col gap-2 border-t border-solid border-border/80 px-3 pt-2.5 pb-2 dark:border-white/10",
        disabled && "opacity-55",
      )}
    >
      <EffortHeader
        label={m.current.label}
        isViolet={m.isViolet}
        disabled={disabled}
        helpText={p.helpText}
        labels={p.labels}
      />
      <EffortTrack
        levels={p.levels}
        activeIdx={m.activeIdx}
        label={m.current.label}
        effortTitle={p.labels.effortTitle}
        ratio={m.ratio}
        isViolet={m.isViolet}
        disabled={disabled}
        onChange={p.onChange}
      />
      {m.recRatio >= 0 && (
        <div className="relative h-3.5 text-[10.5px] text-muted-foreground/85">
          <span
            style={{ left: `calc((100% - 2rem) * ${m.recRatio} + 1rem)` }}
            className="absolute -translate-x-1/2 whitespace-nowrap"
          >
            {p.labels.effortRecommended}
          </span>
        </div>
      )}
    </div>
  );
};
