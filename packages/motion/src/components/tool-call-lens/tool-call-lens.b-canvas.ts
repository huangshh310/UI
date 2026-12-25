import { type PointerEvent, type RefObject, useCallback, useEffect, useRef, useState } from "react";
import {
  clamp,
  latencyToYRatio,
  MIN_WINDOW_RATIO,
  ratioToTime,
  timeToRatio,
} from "./tool-call-lens.a-model.js";
import type {
  ToolCallLensClassifiedEvent,
  ToolCallLensDerived,
  ToolCallLensOutcome,
  ToolCallLensWindow,
} from "./tool-call-lens.types.js";
import { TLN_BAR_COLORS } from "./tool-call-lens.variants.js";

export const PLOT_HEIGHT = 196;
const BAR_WIDTH = 3;
const BAR_STEP = 4.5;
const BAR_HEIGHT = 8;
const DRAW_ORDER: readonly ToolCallLensOutcome[] = ["denied", "ok", "slow", "error"];

export type DragMode = "create" | "move" | "start" | "end";

interface DragSession {
  mode: DragMode;
  anchorRatio: number;
  initStart: number;
  initEnd: number;
}

interface LayerDrawContext {
  ctx: CanvasRenderingContext2D;
  derived: ToolCallLensDerived;
  selectedOutcome: ToolCallLensOutcome | null;
  cols: number;
  dark: boolean;
}

const isEventActive = (
  ev: ToolCallLensClassifiedEvent,
  win: ToolCallLensWindow | null,
  selectedOutcome: ToolCallLensOutcome | null,
) => {
  const inWin = !win || (ev.at >= win.start && ev.at <= win.end);
  return inWin && (!selectedOutcome || ev.outcome === selectedOutcome);
};

const drawOutcomeLayer = (layer: LayerDrawContext, outcome: ToolCallLensOutcome) => {
  const { ctx, derived, selectedOutcome, cols, dark } = layer;
  const colors = TLN_BAR_COLORS[outcome];
  for (const ev of derived.events) {
    if (ev.outcome !== outcome) continue;
    const active = isEventActive(ev, derived.window, selectedOutcome);
    const col = Math.min(cols - 1, Math.floor(timeToRatio(ev.at, derived.domain) * cols));
    const yCenter = PLOT_HEIGHT * (1 - latencyToYRatio(ev.latencyMs));
    const y = clamp(Math.round(yCenter - BAR_HEIGHT / 2), 1, PLOT_HEIGHT - BAR_HEIGHT - 1);
    ctx.globalAlpha = !active && dark ? 0.28 : 1;
    ctx.fillStyle = active ? colors.active : colors.muted;
    ctx.fillRect(Math.round(col * BAR_STEP), y, BAR_WIDTH, BAR_HEIGHT);
  }
};

export const drawLensCanvas = (
  canvas: HTMLCanvasElement,
  derived: ToolCallLensDerived,
  selectedOutcome: ToolCallLensOutcome | null,
  width: number,
) => {
  const ctx = canvas.getContext("2d");
  if (!ctx || width <= 0) return;

  const dpr = typeof window !== "undefined" ? Math.max(1, window.devicePixelRatio || 1) : 1;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(PLOT_HEIGHT * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, PLOT_HEIGHT);

  const dark =
    typeof window !== "undefined" && window.getComputedStyle(canvas).colorScheme === "dark";
  const layer: LayerDrawContext = {
    ctx,
    derived,
    selectedOutcome,
    cols: Math.max(1, Math.floor(width / BAR_STEP)),
    dark,
  };
  for (const outcome of DRAW_ORDER) drawOutcomeLayer(layer, outcome);
  ctx.globalAlpha = 1;
};

export function usePlotWidth({ plotRef }: { plotRef: RefObject<HTMLDivElement | null> }) {
  const [width, setWidth] = useState(640);
  useEffect(() => {
    const el = plotRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      const next = Math.round(entries[0]?.contentRect.width ?? 0);
      if (next > 0) setWidth(next);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [plotRef]);
  return width;
}

const computeNextRatios = (session: DragSession, ratio: number): [number, number] => {
  if (session.mode === "create") {
    const low = Math.min(session.anchorRatio, ratio);
    const high = Math.max(session.anchorRatio, ratio);
    return high - low < MIN_WINDOW_RATIO ? [low, clamp(low + MIN_WINDOW_RATIO, 0, 1)] : [low, high];
  }
  if (session.mode === "move") {
    const span = session.initEnd - session.initStart;
    const nextStart = clamp(session.initStart + (ratio - session.anchorRatio), 0, 1 - span);
    return [nextStart, nextStart + span];
  }
  if (session.mode === "start") {
    return [clamp(ratio, 0, session.initEnd - MIN_WINDOW_RATIO), session.initEnd];
  }
  return [session.initStart, clamp(ratio, session.initStart + MIN_WINDOW_RATIO, 1)];
};

export function useBrushDrag(
  { plotRef }: { plotRef: RefObject<HTMLDivElement | null> },
  derived: ToolCallLensDerived,
  onWindowChange: (next: ToolCallLensWindow | null) => void,
) {
  const dragRef = useRef<DragSession | null>(null);
  const toRatio = useCallback(
    (clientX: number) => {
      const rect = plotRef.current?.getBoundingClientRect();
      return !rect || rect.width <= 0 ? 0 : clamp((clientX - rect.left) / rect.width, 0, 1);
    },
    [plotRef],
  );
  const startDrag = useCallback(
    (mode: DragMode, event: PointerEvent<HTMLElement>) => {
      event.stopPropagation();
      const ratio = toRatio(event.clientX);
      const win = derived.window;
      dragRef.current = {
        mode,
        anchorRatio: ratio,
        initStart: win ? timeToRatio(win.start, derived.domain) : ratio,
        initEnd: win ? timeToRatio(win.end, derived.domain) : ratio,
      };
      event.currentTarget.setPointerCapture?.(event.pointerId);
    },
    [derived.domain, derived.window, toRatio],
  );
  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const session = dragRef.current;
      if (!session) return;
      const [s, e] = computeNextRatios(session, toRatio(event.clientX));
      onWindowChange({
        start: ratioToTime(s, derived.domain),
        end: ratioToTime(e, derived.domain),
      });
    },
    [derived.domain, onWindowChange, toRatio],
  );
  const endDrag = useCallback(() => {
    dragRef.current = null;
  }, []);
  return { startDrag, onPointerMove, endDrag };
}
