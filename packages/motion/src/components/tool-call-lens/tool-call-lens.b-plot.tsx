import { type KeyboardEvent, type PointerEvent, useEffect, useRef } from "react";
import {
  clamp,
  formatBoundaryTime,
  latencyToYRatio,
  MIN_WINDOW_RATIO,
  ratioToTime,
  SLIDER_MAX,
  stepSliderRatio,
  timeToRatio,
  Y_TICKS,
} from "./tool-call-lens.a-model.js";
import { LensXAxis, LensYAxis } from "./tool-call-lens.b-axes.js";
import {
  type DragMode,
  drawLensCanvas,
  useBrushDrag,
  usePlotWidth,
} from "./tool-call-lens.b-canvas.js";
import type {
  ToolCallLensDerived,
  ToolCallLensOutcome,
  ToolCallLensRange,
  ToolCallLensViewContext,
  ToolCallLensWindow,
} from "./tool-call-lens.types.js";
import { TLN_CLS } from "./tool-call-lens.variants.js";

interface EdgeSliderProps {
  slot: string;
  label: string;
  valueText: string;
  ratio: number;
  alignClass: string;
  onChangeRatio: (next: number) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}

function EdgeSlider({
  slot,
  label,
  valueText,
  ratio,
  alignClass,
  onChangeRatio,
  onKeyDown,
}: EdgeSliderProps) {
  return (
    <input
      data-slot={slot}
      type="range"
      min={0}
      max={SLIDER_MAX}
      step={10}
      value={Math.round(ratio * SLIDER_MAX)}
      aria-label={label}
      aria-valuetext={valueText}
      onChange={(e) => onChangeRatio(Number(e.target.value) / SLIDER_MAX)}
      onKeyDown={onKeyDown}
      className={`${TLN_CLS.rangeSlider} ${alignClass}`}
    />
  );
}

const handleEdgeKeyDown = (
  event: KeyboardEvent<HTMLInputElement>,
  currentRatio: number,
  onApply: (nextRatio: number) => void,
  onClear: () => void,
) => {
  if (event.key === "Escape") {
    event.preventDefault();
    onClear();
    return;
  }
  const stepped = stepSliderRatio(event.key, currentRatio);
  if (stepped === undefined) return;
  event.preventDefault();
  onApply(stepped);
};

interface LensBoundarySlidersProps {
  derived: ToolCallLensDerived;
  range: ToolCallLensRange;
  ctx: ToolCallLensViewContext;
  onWindowChange: (next: ToolCallLensWindow | null) => void;
}

function LensBoundarySliders({ derived, range, ctx, onWindowChange }: LensBoundarySlidersProps) {
  const { domain, window: win } = derived;
  const startRatio = win ? timeToRatio(win.start, domain) : 0;
  const endRatio = win ? timeToRatio(win.end, domain) : 1;

  const updateEdge = (edge: "start" | "end", nextRatio: number) => {
    const s = edge === "start" ? clamp(nextRatio, 0, endRatio - MIN_WINDOW_RATIO) : startRatio;
    const e = edge === "end" ? clamp(nextRatio, startRatio + MIN_WINDOW_RATIO, 1) : endRatio;
    onWindowChange({ start: ratioToTime(s, domain), end: ratioToTime(e, domain) });
  };

  return (
    <>
      <EdgeSlider
        slot="tln-slider-start"
        label={ctx.labels.windowStartLabel}
        valueText={formatBoundaryTime(ratioToTime(startRatio, domain), range)}
        ratio={startRatio}
        alignClass="focus-visible:left-1"
        onChangeRatio={(r) => updateEdge("start", r)}
        onKeyDown={(e) =>
          handleEdgeKeyDown(
            e,
            startRatio,
            (r) => updateEdge("start", r),
            () => onWindowChange(null),
          )
        }
      />
      <EdgeSlider
        slot="tln-slider-end"
        label={ctx.labels.windowEndLabel}
        valueText={formatBoundaryTime(ratioToTime(endRatio, domain), range)}
        ratio={endRatio}
        alignClass="focus-visible:right-1"
        onChangeRatio={(r) => updateEdge("end", r)}
        onKeyDown={(e) =>
          handleEdgeKeyDown(
            e,
            endRatio,
            (r) => updateEdge("end", r),
            () => onWindowChange(null),
          )
        }
      />
    </>
  );
}

function LensBrushOverlay({
  derived,
  startDrag,
}: {
  derived: ToolCallLensDerived;
  startDrag: (mode: DragMode, event: PointerEvent<HTMLElement>) => void;
}) {
  const win = derived.window;
  if (!win) return null;
  const startPct = timeToRatio(win.start, derived.domain) * 100;
  const endPct = timeToRatio(win.end, derived.domain) * 100;
  const handleCls = "absolute inset-y-0 flex w-3 cursor-ew-resize items-center justify-center";
  const thumbCls = "absolute h-[18px] w-2 rounded-full border border-signal bg-card shadow-xs";

  return (
    <div
      data-slot="tln-brush-window"
      style={{ left: `${startPct}%`, width: `${Math.max(0.5, endPct - startPct)}%` }}
      onPointerDown={(e) => startDrag("move", e)}
      className="absolute inset-y-0 cursor-grab bg-palette-blue/10 active:cursor-grabbing"
    >
      <div
        aria-hidden="true"
        onPointerDown={(e) => startDrag("start", e)}
        className={`${handleCls} -left-1.5`}
      >
        <span className="h-full w-px bg-signal" />
        <span className={thumbCls} />
      </div>
      <div
        aria-hidden="true"
        onPointerDown={(e) => startDrag("end", e)}
        className={`${handleCls} -right-1.5`}
      >
        <span className="h-full w-px bg-signal" />
        <span className={thumbCls} />
      </div>
    </div>
  );
}

export interface ToolCallLensPlotProps {
  derived: ToolCallLensDerived;
  range: ToolCallLensRange;
  selectedOutcome: ToolCallLensOutcome | null;
  ctx: ToolCallLensViewContext;
  onWindowChange: (next: ToolCallLensWindow | null) => void;
}

export function ToolCallLensPlot({
  derived,
  range,
  selectedOutcome,
  ctx,
  onWindowChange,
}: ToolCallLensPlotProps) {
  const plotRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const width = usePlotWidth({ plotRef });
  const drag = useBrushDrag({ plotRef }, derived, onWindowChange);

  useEffect(() => {
    if (canvasRef.current) drawLensCanvas(canvasRef.current, derived, selectedOutcome, width);
  }, [derived, selectedOutcome, width]);

  return (
    <div data-slot="tln-chart" className="h-[230px] w-full select-none">
      <div className="flex h-[196px] w-full">
        <LensYAxis />
        <div
          ref={plotRef}
          data-slot="tln-plot-area"
          onPointerDown={(e) => drag.startDrag("create", e)}
          onPointerMove={drag.onPointerMove}
          onPointerUp={drag.endDrag}
          onPointerCancel={drag.endDrag}
          className="relative h-full flex-1 cursor-crosshair touch-none"
        >
          {Y_TICKS.map((tick) => (
            <div
              key={tick.ms}
              aria-hidden="true"
              style={{ top: `${(1 - latencyToYRatio(tick.ms)) * 100}%` }}
              className="pointer-events-none absolute inset-x-0 border-t border-border/70"
            />
          ))}
          <canvas ref={canvasRef} data-slot="tln-canvas" className="block h-full w-full" />
          <LensBrushOverlay derived={derived} startDrag={drag.startDrag} />
          <LensBoundarySliders
            derived={derived}
            range={range}
            ctx={ctx}
            onWindowChange={onWindowChange}
          />
        </div>
      </div>
      <LensXAxis derived={derived} ctx={ctx} onClearWindow={() => onWindowChange(null)} />
    </div>
  );
}
